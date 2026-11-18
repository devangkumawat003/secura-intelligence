-- S-local-74: the Phase 3 clean-up of existing facts (remediation plan Phase 3, last item; owner-approved with the
-- Phase 3 plan). Rules S-local-67 (rule 9.4 v3), S-local-68 (proof quotes, dock maker) and S-local-12 (stated dates)
-- were fixed for new facts only; these RPCs apply them to facts saved before.
--
-- The plan (which fact, which proofs, which date, which maker) is computed by the TS rules in
-- scripts/dev/phase3-cleanup.mts (claims/rules/fact-join.ts, proof-quote.ts, dock-vendor.ts, extraction
-- rules/grounding.ts › parseStatedDate); each RPC re-checks its own preconditions in the database.
--
-- Every RPC: p_dry default true. The dry run (service role or evidence.write) checks and returns what would change,
-- writing nothing. The write (p_dry = false) needs a signed-in approver/admin (confidence.override), never the
-- Auto-accept user or the service role, and a reason; it is audited. A person always wins: a fact with a confidence
-- set by hand, a locked field the step would touch, or an Added automatically batch waiting for Keep / Undo is
-- refused (hint 'held'); a proof a person added by hand is never archived (hint 'held').
--
-- No hard deletes: a moved proof is re-inserted on its new fact before the old row goes (the merge_claim pattern;
-- claim_evidence is insert/delete only and nothing points at its id); an archived proof is kept whole in
-- claim_evidence_archive; an archived fact keeps its row (status 'archived').

-- ===========================================================================
-- 1. Archive of proofs taken off a fact
-- ===========================================================================
create table if not exists public.claim_evidence_archive (
  id uuid primary key,                      -- the claim_evidence id it had
  claim_id uuid not null references public.claim (id),
  source_item_id uuid not null references public.source_item (id),
  quote text not null,
  quote_prefix text,
  quote_suffix text,
  quote_hash text not null,
  quote_translation text,
  stance text not null,
  captured_by uuid,
  captured_via text not null,
  created_at timestamptz not null,
  created_by uuid,
  accept_batch_id uuid,
  archived_at timestamptz not null default now(),
  archived_by uuid,
  archive_rule text not null check (archive_rule in ('boilerplate_quote')),
  archive_reason text not null
);
comment on table public.claim_evidence_archive is 'S-local-74: proofs taken off a fact by the Phase 3 clean-up, kept whole (no hard deletes). Owned by claims. Written only by cleanup_archive_evidence.';
create index if not exists claim_evidence_archive_claim_idx on public.claim_evidence_archive (claim_id);
create index if not exists claim_evidence_archive_item_idx on public.claim_evidence_archive (source_item_id);
alter table public.claim_evidence_archive enable row level security;
drop policy if exists claim_evidence_archive_read on public.claim_evidence_archive;
create policy claim_evidence_archive_read on public.claim_evidence_archive
  for select to authenticated using ((select public.authorize('evidence.write')));
revoke all on public.claim_evidence_archive from anon;
grant select on public.claim_evidence_archive to authenticated;

-- ===========================================================================
-- 2. Gate and hold checks (internal)
-- ===========================================================================
create or replace function public.cleanup_gate(p_dry boolean, p_reason text)
returns void
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if coalesce(p_dry, true) then
    if not public.is_service_role() then
      perform public.require_permission('evidence.write');
    end if;
    return;
  end if;
  if public.is_service_role() or (select auth.uid()) is null then
    raise exception 'the clean-up writes only as a signed-in approver or admin' using errcode = '42501';
  end if;
  perform public.require_permission('confidence.override');
  if public.is_auto_accept_user() then
    raise exception 'the Auto-accept user cannot run the clean-up' using errcode = '42501';
  end if;
  if nullif(btrim(p_reason), '') is null then
    raise exception 'the clean-up needs a reason' using errcode = '22023';
  end if;
end;
$$;
revoke all on function public.cleanup_gate(boolean, text) from public, anon, authenticated;

-- Why a person's decision holds this fact for this step, or null. p_fields: the locked fields the step would touch
-- (null = any lock).
create or replace function public.cleanup_held(p_claim_id uuid, p_fields text[])
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select case
    when c.id is null then null
    when c.confidence_override is not null then 'evidence label set by hand'
    when p_fields is null and cardinality(c.locked_fields) > 0 then 'fields set by hand: ' || array_to_string(c.locked_fields, ', ')
    when p_fields is not null and c.locked_fields && p_fields then 'fields set by hand: ' || array_to_string(c.locked_fields, ', ')
    when exists (select 1 from public.auto_accept_batch b
                  where b.review_state = 'pending'
                    and (b.id = c.accept_batch_id
                         or b.id in (select e.accept_batch_id from public.claim_evidence e where e.claim_id = c.id)))
      then 'added automatically, waiting for Keep or Undo'
    else null
  end
  from (select 1) one left join public.claim c on c.id = p_claim_id;
$$;
revoke all on function public.cleanup_held(uuid, text[]) from public, anon, authenticated;

create or replace function public.cleanup_refuse_held(p_claim_id uuid, p_fields text[])
returns void
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_why text := public.cleanup_held(p_claim_id, p_fields);
begin
  if v_why is not null then
    raise exception 'a person decided this fact (%); the clean-up leaves it', v_why using errcode = 'P0001', hint = 'held';
  end if;
end;
$$;
revoke all on function public.cleanup_refuse_held(uuid, text[]) from public, anon, authenticated;

create or replace function public.cleanup_live_claim(p_claim_id uuid)
returns public.claim
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_c public.claim%rowtype;
begin
  select * into v_c from public.claim where id = p_claim_id for update;
  if not found then
    raise exception 'fact not found' using errcode = 'P0002';
  end if;
  if v_c.status = 'archived' then
    raise exception 'this fact is set aside' using errcode = 'P0001';
  end if;
  return v_c;
end;
$$;
revoke all on function public.cleanup_live_claim(uuid) from public, anon, authenticated;

-- ===========================================================================
-- 3. Split a wrongly joined fact (rule 9.4 v3)
-- ===========================================================================
-- The proofs p_evidence_ids (whole pages only) move to a new fact of the same kind about the same subject, with
-- p_value / p_stage (null = the fact's own) and, when one of the moved pages states it, a date. Both facts'
-- labels are recomputed (trigger). Suggestions accepted from a moved page follow it (research_answer.claim_id).
create or replace function public.cleanup_split_claim(
  p_claim_id uuid,
  p_evidence_ids uuid[],
  p_value jsonb default null,
  p_stage text default null,
  p_event_date date default null,
  p_date_precision text default null,
  p_date_quote text default null,
  p_date_source_item_id uuid default null,
  p_reason text default null,
  p_dry boolean default true
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_c public.claim%rowtype;
  v_moved_pages uuid[];
  v_n integer;
  v_new uuid;
begin
  perform public.cleanup_gate(p_dry, p_reason);
  v_c := public.cleanup_live_claim(p_claim_id);
  perform public.cleanup_refuse_held(p_claim_id, null);

  select count(*), array_agg(distinct e.source_item_id) into v_n, v_moved_pages
  from public.claim_evidence e where e.claim_id = p_claim_id and e.id = any (p_evidence_ids);
  if coalesce(v_n, 0) = 0 or v_n <> cardinality(array(select distinct unnest(p_evidence_ids))) then
    raise exception 'every proof to move must belong to this fact' using errcode = 'P0001';
  end if;
  if not exists (select 1 from public.claim_evidence e where e.claim_id = p_claim_id and not (e.id = any (p_evidence_ids))) then
    raise exception 'a split must leave proof on the fact' using errcode = 'P0001';
  end if;
  if exists (select 1 from public.claim_evidence e
              where e.claim_id = p_claim_id and e.source_item_id = any (v_moved_pages) and not (e.id = any (p_evidence_ids))) then
    raise exception 'move every proof of a page, or none' using errcode = 'P0001';
  end if;
  if v_c.date_source_item_id = any (v_moved_pages) then
    raise exception 'the page that dates this fact stays with it' using errcode = 'P0001';
  end if;
  if p_stage is not null and v_c.claim_type <> 'stage' then
    raise exception 'only a stage fact has a stage' using errcode = '22023';
  end if;
  if p_value is not null and jsonb_typeof(p_value) <> 'object' then
    raise exception 'the value must be an object' using errcode = '22023';
  end if;
  if p_event_date is not null then
    if p_date_precision not in ('day', 'month', 'year') or nullif(btrim(p_date_quote), '') is null
       or p_date_source_item_id is null or not (p_date_source_item_id = any (v_moved_pages)) then
      raise exception 'a date needs its words and one of the moved pages' using errcode = 'P0001', hint = 'date_needs_words';
    end if;
  end if;

  if coalesce(p_dry, true) then
    return jsonb_build_object('dry', true, 'claim', p_claim_id, 'proofs', v_n, 'pages', cardinality(v_moved_pages));
  end if;

  insert into public.claim (claim_type, program, subject_account_id, subject_person_id, value, stage,
    event_date, date_precision, date_quote, date_source_item_id, status, owner_user_id, created_by)
  values (v_c.claim_type, v_c.program, v_c.subject_account_id, v_c.subject_person_id,
    coalesce(p_value, v_c.value) - 'merged_into', coalesce(p_stage, v_c.stage),
    p_event_date, case when p_event_date is null then null else p_date_precision end,
    case when p_event_date is null then null else btrim(p_date_quote) end,
    case when p_event_date is null then null else p_date_source_item_id end,
    'new', v_c.owner_user_id, (select auth.uid()))
  returning id into v_new;

  insert into public.claim_evidence (claim_id, source_item_id, quote, quote_prefix, quote_suffix,
    quote_translation, stance, captured_by, captured_via)
  select v_new, e.source_item_id, e.quote, e.quote_prefix, e.quote_suffix, e.quote_translation, e.stance,
         e.captured_by, e.captured_via
  from public.claim_evidence e where e.claim_id = p_claim_id and e.id = any (p_evidence_ids);
  delete from public.claim_evidence where claim_id = p_claim_id and id = any (p_evidence_ids);

  update public.research_answer r set claim_id = v_new
   where r.claim_id = p_claim_id and r.source_item_id = any (v_moved_pages);

  perform public.write_audit('claim', p_claim_id, 'split_to', null,
    jsonb_build_object('claim', v_new, 'evidence', to_jsonb(p_evidence_ids), 'pages', to_jsonb(v_moved_pages)), 'job', p_reason, null);
  perform public.write_audit('claim', v_new, 'split_from', null, to_jsonb(p_claim_id), 'job', p_reason, null);
  perform public.recompute_confidence(p_claim_id);
  perform public.recompute_confidence(v_new);
  return jsonb_build_object('dry', false, 'claim', p_claim_id, 'new_claim', v_new, 'proofs', v_n);
end;
$$;
comment on function public.cleanup_split_claim(uuid, uuid[], jsonb, text, date, text, text, uuid, text, boolean) is
  'S-local-74: moves whole pages of proof off a wrongly joined fact onto a new fact (rule 9.4 v3). Dry run by default; the write needs an approver/admin and a reason. Audited.';

-- ===========================================================================
-- 4. Merge a duplicate live fact (same account, person, kind, stage, stated month, dock maker)
-- ===========================================================================
create or replace function public.cleanup_merge_claims(p_loser uuid, p_winner uuid, p_reason text default null, p_dry boolean default true)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_l public.claim%rowtype;
  v_w public.claim%rowtype;
begin
  perform public.cleanup_gate(p_dry, p_reason);
  if p_loser = p_winner then
    raise exception 'cannot merge a fact into itself' using errcode = 'P0001';
  end if;
  perform 1 from public.claim where id in (p_loser, p_winner) order by id for update;
  v_l := public.cleanup_live_claim(p_loser);
  v_w := public.cleanup_live_claim(p_winner);
  perform public.cleanup_refuse_held(p_loser, null);
  perform public.cleanup_refuse_held(p_winner, null);
  if v_l.claim_type <> v_w.claim_type or v_l.program <> v_w.program
     or v_l.subject_account_id is distinct from v_w.subject_account_id
     or v_l.subject_person_id is distinct from v_w.subject_person_id
     or v_l.stage is distinct from v_w.stage
     or v_l.claim_key is null or v_l.claim_key is distinct from v_w.claim_key
     or v_l.date_precision = 'year' or v_w.date_precision = 'year' then
    -- Rule 9.4 v3: a year-only date never combines. The dock maker / model / site check is the TS rule's
    -- (claims/rules/fact-join.ts › datedTwinMatches), run by the planner.
    raise exception 'only the same fact stated in the same month can be merged' using errcode = 'P0001';
  end if;
  if coalesce(p_dry, true) then
    return jsonb_build_object('dry', true, 'loser', p_loser, 'winner', p_winner);
  end if;
  perform public.merge_claim(p_loser, p_winner, p_reason);
  update public.research_answer r set claim_id = p_winner where r.claim_id = p_loser;
  return jsonb_build_object('dry', false, 'loser', p_loser, 'winner', p_winner);
end;
$$;
comment on function public.cleanup_merge_claims(uuid, uuid, text, boolean) is
  'S-local-74: merges a duplicate live fact (same claim key and stage) into the older one through merge_claim. Dry run by default; the write needs an approver/admin and a reason.';

-- ===========================================================================
-- 5. Add a missing event date from a proof's own words (S-local-12)
-- ===========================================================================
create or replace function public.cleanup_set_claim_date(
  p_claim_id uuid,
  p_event_date date,
  p_date_precision text,
  p_date_quote text,
  p_source_item_id uuid,
  p_reason text default null,
  p_dry boolean default true
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_c public.claim%rowtype;
begin
  perform public.cleanup_gate(p_dry, p_reason);
  v_c := public.cleanup_live_claim(p_claim_id);
  perform public.cleanup_refuse_held(p_claim_id, array['event_date']);
  if v_c.event_date is not null then
    raise exception 'this fact already has a date' using errcode = 'P0001';
  end if;
  if p_event_date is null or p_date_precision not in ('day', 'month', 'year') or nullif(btrim(p_date_quote), '') is null then
    raise exception 'a date needs the words on the page that state it' using errcode = 'P0001', hint = 'date_needs_words';
  end if;
  if not exists (select 1 from public.claim_evidence e
                  where e.claim_id = p_claim_id and e.source_item_id = p_source_item_id and e.stance = 'supports'
                    and strpos(e.quote, btrim(p_date_quote)) > 0) then
    raise exception 'the date''s words must be in a proof of this fact' using errcode = 'P0001', hint = 'date_page_not_proof';
  end if;
  if coalesce(p_dry, true) then
    return jsonb_build_object('dry', true, 'claim', p_claim_id, 'date', p_event_date, 'precision', p_date_precision);
  end if;
  perform public.set_claim_date(p_claim_id, p_event_date, p_date_precision, p_date_quote, p_source_item_id, 'import', p_reason);
  return jsonb_build_object('dry', false, 'claim', p_claim_id, 'date', p_event_date, 'precision', p_date_precision);
end;
$$;
comment on function public.cleanup_set_claim_date(uuid, date, text, text, uuid, text, boolean) is
  'S-local-74: dates an undated fact from words in one of its own proofs (set_claim_date, origin import: never locks). Dry run by default; the write needs an approver/admin and a reason.';

-- ===========================================================================
-- 6. Take a form-label proof off a fact (S-local-68), and set aside a fact left with no proof
-- ===========================================================================
create or replace function public.cleanup_archive_evidence(p_evidence_id uuid, p_rule text, p_reason text default null, p_dry boolean default true)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_e public.claim_evidence%rowtype;
  v_left integer;
begin
  perform public.cleanup_gate(p_dry, p_reason);
  if p_rule not in ('boilerplate_quote') then
    raise exception 'unknown clean-up rule %', p_rule using errcode = '22023';
  end if;
  select * into v_e from public.claim_evidence where id = p_evidence_id;
  if not found then
    raise exception 'proof not found' using errcode = 'P0002';
  end if;
  perform public.cleanup_live_claim(v_e.claim_id);
  perform public.cleanup_refuse_held(v_e.claim_id, null);
  if v_e.captured_via = 'manual' then
    raise exception 'a person added this proof by hand; the clean-up leaves it' using errcode = 'P0001', hint = 'held';
  end if;
  select count(*) into v_left from public.claim_evidence e
   where e.claim_id = v_e.claim_id and e.id <> p_evidence_id and e.stance = 'supports' and length(btrim(e.quote)) > 0;
  if coalesce(p_dry, true) then
    return jsonb_build_object('dry', true, 'evidence', p_evidence_id, 'claim', v_e.claim_id, 'supports_left', v_left);
  end if;
  insert into public.claim_evidence_archive (id, claim_id, source_item_id, quote, quote_prefix, quote_suffix, quote_hash,
    quote_translation, stance, captured_by, captured_via, created_at, created_by, accept_batch_id,
    archived_by, archive_rule, archive_reason)
  values (v_e.id, v_e.claim_id, v_e.source_item_id, v_e.quote, v_e.quote_prefix, v_e.quote_suffix, v_e.quote_hash,
    v_e.quote_translation, v_e.stance, v_e.captured_by, v_e.captured_via, v_e.created_at, v_e.created_by, v_e.accept_batch_id,
    (select auth.uid()), p_rule, p_reason);
  delete from public.claim_evidence where id = p_evidence_id;
  perform public.write_audit('claim_evidence', p_evidence_id, 'archived',
    jsonb_build_object('claim', v_e.claim_id, 'quote', v_e.quote, 'stance', v_e.stance),
    jsonb_build_object('archive', 'claim_evidence_archive', 'rule', p_rule), 'job', p_reason, v_e.source_item_id);
  return jsonb_build_object('dry', false, 'evidence', p_evidence_id, 'claim', v_e.claim_id, 'supports_left', v_left);
end;
$$;
comment on function public.cleanup_archive_evidence(uuid, text, text, boolean) is
  'S-local-74: moves a proof that the proof-quote rule refuses (a form label) into claim_evidence_archive; the label is recomputed (trigger). Never a proof a person added by hand. Dry run by default; the write needs an approver/admin and a reason.';

create or replace function public.cleanup_archive_claim(p_claim_id uuid, p_reason text default null, p_dry boolean default true)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_c public.claim%rowtype;
  v_used text;
begin
  perform public.cleanup_gate(p_dry, p_reason);
  v_c := public.cleanup_live_claim(p_claim_id);
  perform public.cleanup_refuse_held(p_claim_id, null);
  if exists (select 1 from public.claim_evidence e where e.claim_id = p_claim_id and e.stance = 'supports' and length(btrim(e.quote)) > 0) then
    raise exception 'this fact still has proof' using errcode = 'P0001';
  end if;
  v_used := case
    when exists (select 1 from public.lead l where l.first_signal_claim_id = p_claim_id and l.status <> 'disqualified') then 'an MQL'
    when exists (select 1 from public.champion ch where ch.evidence_claim_id = p_claim_id) then 'a contact''s status'
    when exists (select 1 from public.brief b where b.trigger_claim_id = p_claim_id) then 'a brief'
    else null end;
  if v_used is not null then
    raise exception 'this fact backs %; a person decides', v_used using errcode = 'P0001', hint = 'held';
  end if;
  if coalesce(p_dry, true) then
    return jsonb_build_object('dry', true, 'claim', p_claim_id);
  end if;
  update public.claim set status = 'archived' where id = p_claim_id;
  perform public.write_audit('claim', p_claim_id, 'status', to_jsonb(v_c.status), to_jsonb('archived'::text), 'job', p_reason, null);
  return jsonb_build_object('dry', false, 'claim', p_claim_id);
end;
$$;
comment on function public.cleanup_archive_claim(uuid, text, boolean) is
  'S-local-74: sets aside a fact left with no proof (status archived, row kept). Refuses a fact that backs an MQL, a contact status or a brief. Dry run by default; the write needs an approver/admin and a reason.';

-- ===========================================================================
-- 7. The maker of a dock (S-local-68): Unknown, or the maker the dock's own sentence names
-- ===========================================================================
create or replace function public.cleanup_set_dock_vendor(p_claim_id uuid, p_vendor text, p_reason text default null, p_dry boolean default true)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_c public.claim%rowtype;
begin
  perform public.cleanup_gate(p_dry, p_reason);
  v_c := public.cleanup_live_claim(p_claim_id);
  perform public.cleanup_refuse_held(p_claim_id, array['value']);
  if v_c.claim_type <> 'dock_deployment' then
    raise exception 'only a dock has a maker' using errcode = '22023';
  end if;
  if nullif(btrim(p_vendor), '') is null then
    raise exception 'say the maker, or Unknown' using errcode = '22023';
  end if;
  if coalesce(p_dry, true) then
    return jsonb_build_object('dry', true, 'claim', p_claim_id, 'from', v_c.value -> 'vendor', 'to', btrim(p_vendor));
  end if;
  -- A job's correction does not lock the field (only a person's edit does: update_claim_fields).
  update public.claim set value = coalesce(value, '{}'::jsonb) || jsonb_build_object('vendor', btrim(p_vendor)) where id = p_claim_id;
  perform public.write_audit('claim', p_claim_id, 'value', jsonb_build_object('vendor', v_c.value -> 'vendor'),
    jsonb_build_object('vendor', btrim(p_vendor)), 'job', p_reason, null);
  return jsonb_build_object('dry', false, 'claim', p_claim_id, 'from', v_c.value -> 'vendor', 'to', btrim(p_vendor));
end;
$$;
comment on function public.cleanup_set_dock_vendor(uuid, text, text, boolean) is
  'S-local-74: sets a dock fact''s maker to Unknown (or the maker its own sentence names) when the proof-quote rule refuses the maker proof. Never a value set by hand. Dry run by default; the write needs an approver/admin and a reason.';

-- ===========================================================================
-- 8. Recompute every label (rules 9.1 / 9.2)
-- ===========================================================================
create or replace function public.cleanup_recompute_labels(p_reason text default null, p_dry boolean default true)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_out jsonb;
  v_id uuid;
  v_n integer := 0;
begin
  perform public.cleanup_gate(p_dry, p_reason);
  with params as (
    select rv.program, coalesce((rv.params ->> 'strongOriginsToConfirm')::integer, 2) as strong_needed
    from public.rule_version rv where rv.rule = 'confidence' and rv.valid_to is null
  ), per_origin as (
    select e.claim_id, e.stance, coalesce(si.origin_item_id, si.id) as origin,
           max(case si.tier when 'primary' then 3 when 'strong' then 2 else 1 end) as rank
    from public.claim_evidence e join public.source_item si on si.id = e.source_item_id
    where length(trim(e.quote)) > 0
    group by 1, 2, 3
  ), agg as (
    select claim_id,
      count(*) filter (where stance = 'supports' and rank = 3)::integer as p,
      count(*) filter (where stance = 'supports' and rank = 2)::integer as s,
      max(rank) filter (where stance = 'supports') as bs,
      max(rank) filter (where stance = 'contradicts') as bc
    from per_origin group by 1
  ), diff as (
    select c.id, c.claim_type, c.confidence as old_label, c.confidence_override,
      public.confidence_label_of(a.p, a.s, a.bs, a.bc, coalesce(pr.strong_needed, 2)) as new_label
    from public.claim c
    left join agg a on a.claim_id = c.id
    left join params pr on pr.program = c.program
    where c.status <> 'archived'
  )
  select jsonb_build_object(
    'live', (select count(*) from diff),
    'changes', (select count(*) from diff where old_label is distinct from new_label),
    'held_by_override', (select count(*) from diff where old_label is distinct from new_label and confidence_override is not null),
    'by_change', coalesce((select jsonb_object_agg(k, n) from (select claim_type || ': ' || old_label || ' -> ' || new_label as k, count(*) as n
        from diff where old_label is distinct from new_label group by 1) x), '{}'::jsonb),
    'claims', coalesce((select jsonb_agg(id) from diff where old_label is distinct from new_label), '[]'::jsonb))
  into v_out;
  if coalesce(p_dry, true) then
    return v_out || jsonb_build_object('dry', true);
  end if;
  for v_id in select id from public.claim where status <> 'archived' loop
    perform public.recompute_confidence(v_id);
    v_n := v_n + 1;
  end loop;
  -- recompute_confidence writes one audit row per fact whose label changes.
  return v_out || jsonb_build_object('dry', false, 'recomputed', v_n);
end;
$$;
comment on function public.cleanup_recompute_labels(text, boolean) is
  'S-local-74: recomputes the evidence label of every live fact (rules 9.1/9.2; same logic as recompute_confidence). Dry run by default returns the changes by type; the write needs an approver/admin and a reason.';

-- ===========================================================================
-- 9. Grants
-- ===========================================================================
do $$
declare
  f text;
begin
  foreach f in array array[
    'public.cleanup_split_claim(uuid, uuid[], jsonb, text, date, text, text, uuid, text, boolean)',
    'public.cleanup_merge_claims(uuid, uuid, text, boolean)',
    'public.cleanup_set_claim_date(uuid, date, text, text, uuid, text, boolean)',
    'public.cleanup_archive_evidence(uuid, text, text, boolean)',
    'public.cleanup_archive_claim(uuid, text, boolean)',
    'public.cleanup_set_dock_vendor(uuid, text, text, boolean)',
    'public.cleanup_recompute_labels(text, boolean)'
  ] loop
    execute format('revoke all on function %s from public, anon', f);
    execute format('grant execute on function %s to authenticated, service_role', f);
  end loop;
end;
$$;
