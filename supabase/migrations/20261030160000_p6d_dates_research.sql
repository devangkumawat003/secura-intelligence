-- P6d (account-first plan, approved 30 Oct 2026).
-- S-local-12: dates true to the sources. A fact has an event date only with the
--   words on a saved page that state it (date_quote) and that page, which must be
--   proof for the fact. Otherwise the app shows when it was SEEN: the earliest
--   supporting page's publish date, else the day we saved it. Never "since".
-- S-local-12: claim.locked_fields (a field edited by a person is never overwritten).
-- S-local-13a: account.research_status / researched_at (the universe).
-- S-local-13b: research_answer (one proposed field per row) for the agency review screen.

-- ---------------------------------------------------------------- S-local-12
alter table public.claim
  add column date_quote text check (date_quote is null or length(trim(date_quote)) > 0),
  add column date_source_item_id uuid references public.source_item (id),
  add column locked_fields text[] not null default '{}';

-- Existing dates were typed without their words: clear them (dev data is re-seeded).
update public.claim set event_date = null, date_precision = null
 where event_date is not null and date_quote is null;

alter table public.claim
  add constraint claim_date_has_words check (
    event_date is null or (date_quote is not null and date_source_item_id is not null and date_precision is not null)),
  add constraint claim_date_words_need_date check (
    (date_quote is null) = (date_source_item_id is null) and (date_quote is null or event_date is not null));

comment on column public.claim.date_quote is
  'Words on the saved page (date_source_item_id) that state event_date. No words, no date (S-local-12).';

-- When / how a fact is dated: stated (with words) or seen (earliest supporting page).
create or replace view public.v_claim_dates
with (security_invoker = true) as
select c.id as claim_id,
       c.event_date,
       c.date_precision,
       c.date_quote,
       c.date_source_item_id,
       c.event_date is not null as date_stated,
       s.seen_date,
       s.seen_from_publish_date,
       coalesce(c.event_date, s.seen_date) as known_date
from public.claim c
left join lateral (
  select coalesce(si.publish_date, si.fetched_at::date) as seen_date,
         si.publish_date is not null as seen_from_publish_date
  from public.claim_evidence e
  join public.source_item si on si.id = e.source_item_id
  where e.claim_id = c.id and e.stance = 'supports'
  order by coalesce(si.publish_date, si.fetched_at::date) asc
  limit 1
) s on true;

-- set_claim_date: attach (or clear, with nulls) a stated date with its words.
-- The page must already be proof for the fact. A date set by a person is locked;
-- automation (origin ai/import) never overwrites a locked date.
create or replace function public.set_claim_date(
  p_claim_id uuid,
  p_event_date date,
  p_date_precision text,
  p_date_quote text,
  p_source_item_id uuid,
  p_origin text default 'manual',
  p_reason text default null
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_c public.claim%rowtype;
begin
  perform public.require_permission('evidence.write');
  if p_origin not in ('manual', 'import', 'ai') then
    raise exception 'unknown origin %', p_origin using errcode = '22023';
  end if;
  select * into v_c from public.claim where id = p_claim_id for update;
  if not found then
    raise exception 'fact not found' using errcode = 'P0002';
  end if;
  if p_origin <> 'manual' and 'event_date' = any (v_c.locked_fields) then
    return false;
  end if;
  if p_event_date is not null then
    if p_date_precision not in ('day', 'month', 'year') then
      raise exception 'say how exact the date is' using errcode = '22023';
    end if;
    if coalesce(trim(p_date_quote), '') = '' or p_source_item_id is null then
      raise exception 'a date needs the words on the page that state it' using errcode = 'P0001', hint = 'date_needs_words';
    end if;
    if not exists (select 1 from public.claim_evidence e where e.claim_id = p_claim_id and e.source_item_id = p_source_item_id) then
      raise exception 'the date''s page must be proof for this fact' using errcode = 'P0001', hint = 'date_page_not_proof';
    end if;
  end if;
  update public.claim
     set event_date = p_event_date,
         date_precision = case when p_event_date is null then null else p_date_precision end,
         date_quote = case when p_event_date is null then null else trim(p_date_quote) end,
         date_source_item_id = case when p_event_date is null then null else p_source_item_id end,
         locked_fields = case when p_origin = 'manual' and not ('event_date' = any (locked_fields))
                              then locked_fields || 'event_date' else locked_fields end
   where id = p_claim_id;
  perform public.write_audit('claim', p_claim_id, 'event_date',
    jsonb_build_object('date', v_c.event_date, 'words', v_c.date_quote),
    jsonb_build_object('date', p_event_date, 'precision', p_date_precision, 'words', p_date_quote),
    case p_origin when 'manual' then 'ui' else 'ai_agent' end, p_reason, p_source_item_id);
  return true;
end;
$$;

-- update_claim_fields: a person edits a fact's value and/or stage. Locks what it changes.
create or replace function public.update_claim_fields(
  p_claim_id uuid,
  p_value jsonb default null,
  p_stage text default null,
  p_reason text default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_c public.claim%rowtype;
  v_locks text[];
begin
  perform public.require_permission('evidence.write');
  if coalesce(trim(p_reason), '') = '' then
    raise exception 'say why you changed it' using errcode = 'P0001';
  end if;
  select * into v_c from public.claim where id = p_claim_id for update;
  if not found then
    raise exception 'fact not found' using errcode = 'P0002';
  end if;
  if v_c.status = 'archived' then
    raise exception 'this fact is set aside' using errcode = 'P0001';
  end if;
  if p_stage is not null and v_c.claim_type <> 'stage' then
    raise exception 'only a stage fact has a stage' using errcode = '22023';
  end if;
  v_locks := v_c.locked_fields;
  if p_value is not null and p_value is distinct from v_c.value and not ('value' = any (v_locks)) then
    v_locks := v_locks || 'value';
  end if;
  if p_stage is not null and p_stage is distinct from v_c.stage and not ('stage' = any (v_locks)) then
    v_locks := v_locks || 'stage';
  end if;
  update public.claim
     set value = coalesce(p_value, value),
         stage = coalesce(p_stage, stage),
         locked_fields = v_locks
   where id = p_claim_id;
  perform public.write_audit('claim', p_claim_id, 'fields',
    jsonb_build_object('value', v_c.value, 'stage', v_c.stage),
    jsonb_build_object('value', coalesce(p_value, v_c.value), 'stage', coalesce(p_stage, v_c.stage)),
    'ui', p_reason, null);
end;
$$;

-- When the proof that carried the date goes, the date goes with it (no orphan dates).
create or replace function public.claim_date_follows_proof()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.claim c
     set event_date = null, date_precision = null, date_quote = null, date_source_item_id = null
   where c.id = old.claim_id
     and c.date_source_item_id = old.source_item_id
     and not exists (select 1 from public.claim_evidence e
                     where e.claim_id = old.claim_id and e.source_item_id = old.source_item_id and e.id <> old.id);
  return old;
end;
$$;
create trigger claim_evidence_date_follows_proof after delete on public.claim_evidence
  for each row execute function public.claim_date_follows_proof();

-- --------------------------------------------------------------- S-local-13a
alter table public.account
  add column research_status text not null default 'not_researched'
    check (research_status in ('not_researched', 'researching', 'researched')),
  add column researched_at timestamptz;
-- Agencies that already have accepted facts count as researched.
update public.account a set research_status = 'researched', researched_at = now()
 where exists (select 1 from public.claim c where c.subject_account_id = a.id and c.status <> 'archived');

create or replace function public.set_research_status(p_account_id uuid, p_status text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_old text;
begin
  perform public.require_permission('evidence.write');
  select research_status into v_old from public.account where id = p_account_id for update;
  if not found then
    raise exception 'agency not found' using errcode = 'P0002';
  end if;
  update public.account
     set research_status = p_status,
         researched_at = case when p_status = 'researched' then now() else researched_at end
   where id = p_account_id;
  perform public.write_audit('account', p_account_id, 'research_status', to_jsonb(v_old), to_jsonb(p_status), 'ui', null, null);
end;
$$;

-- --------------------------------------------------------------- S-local-13b
-- One proposed field for one agency, from a person, an import or AI. Accepting
-- one creates the fact through the SAME write path as a person (create_claim /
-- add_evidence / set_claim_date / create_champion), then marks it decided here.
create table public.research_answer (
  id uuid primary key default gen_random_uuid(),
  account_id uuid not null references public.account (id),
  person_id uuid references public.person (id),
  question text not null check (question in ('dock', 'stage', 'money', 'people', 'date')),
  field text not null check (length(trim(field)) > 0),
  value jsonb not null default '{}'::jsonb,
  words text not null check (length(trim(words)) > 0),
  source_item_id uuid not null references public.source_item (id),
  quote_start integer check (quote_start >= 0),
  quote_end integer check (quote_end > quote_start),
  group_key text,
  origin text not null check (origin in ('manual', 'import', 'ai')),
  ai_run_id uuid,
  verifier_verdict text check (verifier_verdict in ('ok', 'wrong', 'not_supported', 'missed')),
  verifier_note text,
  status text not null default 'proposed' check (status in ('proposed', 'accepted', 'edited', 'rejected')),
  reason text check (reason is null or reason in ('wrong_entity', 'not_in_text', 'overstated', 'outdated', 'irrelevant', 'duplicate')),
  reason_note text,
  claim_id uuid references public.claim (id),
  decided_by uuid references public.app_user (id),
  decided_at timestamptz,
  created_at timestamptz not null default now(),
  created_by uuid default auth.uid(),
  updated_at timestamptz not null default now(),
  check ((status = 'proposed') = (decided_at is null)),
  check (status <> 'rejected' or reason is not null),
  check (status not in ('accepted', 'edited') or claim_id is not null)
);
create index research_answer_open_idx on public.research_answer (account_id, created_at) where status = 'proposed';
create index research_answer_item_idx on public.research_answer (source_item_id);
create trigger research_answer_set_updated_at before update on public.research_answer
  for each row execute function public.set_updated_at();

create or replace function public.propose_answer(
  p_account_id uuid,
  p_question text,
  p_field text,
  p_value jsonb,
  p_words text,
  p_source_item_id uuid,
  p_quote_start integer,
  p_quote_end integer,
  p_origin text,
  p_person_id uuid default null,
  p_group_key text default null,
  p_ai_run_id uuid default null,
  p_verifier_verdict text default null,
  p_verifier_note text default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
begin
  if not public.is_service_role() then
    perform public.require_permission('evidence.write');
  end if;
  -- A rejected answer is never proposed again (same agency, field, value, page).
  if exists (select 1 from public.research_answer r
             where r.account_id = p_account_id and r.field = p_field and r.value = coalesce(p_value, '{}'::jsonb)
               and r.source_item_id = p_source_item_id and r.status = 'rejected') then
    return null;
  end if;
  -- The same open proposal twice is one row.
  select r.id into v_id from public.research_answer r
   where r.account_id = p_account_id and r.field = p_field and r.value = coalesce(p_value, '{}'::jsonb)
     and r.source_item_id = p_source_item_id and r.status = 'proposed'
     and r.person_id is not distinct from p_person_id;
  if v_id is not null then
    return v_id;
  end if;
  insert into public.research_answer (account_id, person_id, question, field, value, words, source_item_id,
    quote_start, quote_end, group_key, origin, ai_run_id, verifier_verdict, verifier_note)
  values (p_account_id, p_person_id, p_question, trim(p_field), coalesce(p_value, '{}'::jsonb), trim(p_words),
    p_source_item_id, p_quote_start, p_quote_end, p_group_key, p_origin, p_ai_run_id, p_verifier_verdict, p_verifier_note)
  returning id into v_id;
  perform public.write_audit('research_answer', v_id, null, null,
    jsonb_build_object('account', p_account_id, 'question', p_question, 'field', p_field, 'origin', p_origin),
    case when p_origin = 'ai' then 'ai_agent' when public.is_service_role() then 'job' else 'ui' end, null, p_source_item_id);
  return v_id;
end;
$$;

create or replace function public.decide_answer(
  p_answer_id uuid,
  p_status text,
  p_claim_id uuid default null,
  p_reason text default null,
  p_reason_note text default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_old text;
begin
  perform public.require_permission('evidence.write');
  if p_status not in ('accepted', 'edited', 'rejected') then
    raise exception 'unknown decision %', p_status using errcode = '22023';
  end if;
  select status into v_old from public.research_answer where id = p_answer_id for update;
  if not found then
    raise exception 'answer not found' using errcode = 'P0002';
  end if;
  if v_old <> 'proposed' then
    raise exception 'this answer was already decided' using errcode = 'P0001';
  end if;
  update public.research_answer
     set status = p_status, claim_id = p_claim_id, reason = p_reason, reason_note = nullif(trim(p_reason_note), ''),
         decided_by = (select auth.uid()), decided_at = now()
   where id = p_answer_id;
  perform public.write_audit('research_answer', p_answer_id, 'status', to_jsonb(v_old), to_jsonb(p_status), 'ui',
    coalesce(p_reason_note, p_reason), null);
end;
$$;

-- Agencies with open answers (the new To do list), most open first.
create or replace view public.v_review_queue
with (security_invoker = true) as
select r.account_id,
       a.canonical_name,
       a.country_code,
       count(*) as open_answers,
       count(*) filter (where r.question in ('dock', 'stage')) as lead_answers,
       count(*) filter (where r.verifier_verdict in ('wrong', 'not_supported')) as flagged_answers,
       min(r.created_at) as oldest_at,
       max(r.created_at) as newest_at
from public.research_answer r
join public.account a on a.id = r.account_id
where r.status = 'proposed' and a.merged_into_id is null
group by r.account_id, a.canonical_name, a.country_code;

-- ------------------------------------------------------- profile view refresh
drop view if exists public.v_dfr_account_profile;
create view public.v_dfr_account_profile
with (security_invoker = true) as
with stage_claims as (
  -- 9.3 with dates true to the sources (S-local-12): order by the known date
  -- (stated event date, else the earliest page that shows it).
  select c.id, c.subject_account_id, c.stage, d.known_date as event_date, d.date_stated, d.seen_date,
         to_char(d.known_date, 'YYYY-MM') as ym,
         array_position(array['ended', 'expanded', 'deployed', 'procurement', 'pilot', 'intent'], c.stage) as ladder
  from public.claim c
  join public.v_claim_dates d on d.claim_id = c.id
  where c.claim_type = 'stage'
    and c.program = 'dfr'
    and c.status <> 'archived'
    and d.known_date is not null
    and c.subject_account_id is not null
    and coalesce(c.confidence_override, c.confidence) = 'confirmed'
),
anchor as (
  select distinct on (subject_account_id)
         subject_account_id, id as anchor_claim_id, stage, event_date, date_stated, seen_date
  from stage_claims
  order by subject_account_id, ym desc, ladder asc, event_date desc
),
anchor_evidence as (
  select e.claim_id, max(coalesce(si.publish_date, si.fetched_at::date)) as latest
  from public.claim_evidence e
  join public.source_item si on si.id = e.source_item_id
  group by e.claim_id
),
claims_per_account as (
  select c.subject_account_id, count(*) as claim_count, max(c.created_at) as last_claim_at
  from public.claim c
  where c.subject_account_id is not null and c.status <> 'archived'
  group by c.subject_account_id
),
alias_counts as (
  select al.account_id, count(*) as alias_count from public.account_alias al group by al.account_id
),
champion_counts as (
  select ch.agency_account_id, count(*) as candidate_count
  from public.champion ch
  where ch.status <> 'lost'
  group by ch.agency_account_id
)
select a.id as account_id,
       a.canonical_name,
       a.native_name,
       a.kind,
       a.country_code,
       a.region,
       a.domain,
       a.parent_account_id,
       a.owner_user_id,
       p.agency_type,
       p.size_band,
       coalesce(p.fit_override, p.tier) as tier,
       p.tier as computed_tier,
       p.fit_override,
       p.score,
       an.stage,
       an.anchor_claim_id,
       an.event_date as stage_event_date,
       coalesce(an.date_stated, false) as stage_date_stated,
       an.seen_date as stage_seen_date,
       (an.stage = 'deployed' and (ae.latest is null or ae.latest < (current_date - interval '12 months')::date))
         as stage_stale,
       coalesce(cpa.claim_count, 0) as claim_count,
       cpa.last_claim_at,
       coalesce(ac.alias_count, 0) as alias_count,
       coalesce(cc.candidate_count, 0)::integer as candidate_count,
       p.score_breakdown,
       p.scuba_manual,
       p.path_in,
       p.next_step,
       p.scored_at,
       (select b.strength from public.block_list b
         where b.undone_at is null and b.target_kind = 'account' and b.account_id = a.id limit 1) as block_strength,
       a.research_status,
       a.researched_at
from public.account a
left join public.account_dfr_profile p on p.account_id = a.id
left join anchor an on an.subject_account_id = a.id
left join anchor_evidence ae on ae.claim_id = an.anchor_claim_id
left join claims_per_account cpa on cpa.subject_account_id = a.id
left join alias_counts ac on ac.account_id = a.id
left join champion_counts cc on cc.agency_account_id = a.id
where a.merged_into_id is null;

create or replace function public.nav_counts()
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select jsonb_build_object(
    'resolve', (select count(*) from public.v_resolve_queue),
    'signals', (select count(*) from public.v_signal_queue),
    'unread', (select count(*) from public.v_unread_pages),
    'came_back', (select count(*) from public.v_came_back),
    'review', (select coalesce(sum(open_answers), 0) from public.v_review_queue)
  );
$$;

-- ------------------------------------------------------------- privileges
alter table public.research_answer enable row level security;
revoke all on public.research_answer from anon;
revoke insert, update, delete, truncate on public.research_answer from authenticated;
grant select on public.research_answer to authenticated;
create policy research_answer_read on public.research_answer for select to authenticated
  using ((select public.authorize('evidence.write')));
revoke all on public.v_claim_dates, public.v_review_queue, public.v_dfr_account_profile from anon;
grant select on public.v_claim_dates, public.v_review_queue, public.v_dfr_account_profile to authenticated;

do $$
declare
  f text;
begin
  foreach f in array array[
    'public.set_claim_date(uuid, date, text, text, uuid, text, text)',
    'public.update_claim_fields(uuid, jsonb, text, text)',
    'public.set_research_status(uuid, text)',
    'public.propose_answer(uuid, text, text, jsonb, text, uuid, integer, integer, text, uuid, text, uuid, text, text)',
    'public.decide_answer(uuid, text, uuid, text, text)'
  ] loop
    execute format('revoke execute on function %s from public, anon', f);
    execute format('grant execute on function %s to authenticated, service_role', f);
  end loop;
end;
$$;
