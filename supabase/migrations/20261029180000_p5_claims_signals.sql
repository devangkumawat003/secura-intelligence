-- P5: claim triage, evidence removal, claim merge, signal queue, menu counts.
-- PRD refs: FR-SIG-1..7, 9.4 (a matching key only suggests a merge; a person
-- decides), 7.2 (Signals page + menu badges), 10.5. Claim value schemas per
-- claim type (S-7/S-12) are validated in the app (claims/rules/claim-types.ts)
-- before create_claim; no DDL needed.

-- ---------------------------------------------------------------------------
-- update_claim_triage (FR-SIG-7, 2.3 principle 4): owner, next action, due
-- date and the confidence decision (status new → reviewed, or archived).
-- ---------------------------------------------------------------------------
create or replace function public.update_claim_triage(
  p_claim_id uuid,
  p_owner_user_id uuid default null,
  p_next_action text default null,
  p_due_date date default null,
  p_status text default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_old jsonb;
begin
  perform public.require_permission('evidence.write');
  if p_status is not null and p_status not in ('new', 'reviewed', 'archived') then
    raise exception 'unknown status %', p_status using errcode = '22023';
  end if;
  select jsonb_build_object('owner', c.owner_user_id, 'next_action', c.next_action, 'due_date', c.due_date, 'status', c.status)
    into v_old from public.claim c where c.id = p_claim_id for update;
  if v_old is null then
    raise exception 'claim not found' using errcode = 'P0002';
  end if;

  update public.claim
     set owner_user_id = p_owner_user_id,
         next_action = nullif(trim(p_next_action), ''),
         due_date = p_due_date,
         status = coalesce(p_status, status)
   where id = p_claim_id;

  perform public.write_audit('claim', p_claim_id, 'triage', v_old,
    jsonb_build_object('owner', p_owner_user_id, 'next_action', p_next_action, 'due_date', p_due_date, 'status', p_status),
    'ui', null, null);
end;
$$;

-- ---------------------------------------------------------------------------
-- remove_evidence: evidence is insert/delete only; removing a wrong quote
-- needs a reason and recomputes confidence (trigger).
-- ---------------------------------------------------------------------------
create or replace function public.remove_evidence(p_evidence_id uuid, p_reason text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_row public.claim_evidence%rowtype;
begin
  perform public.require_permission('evidence.write');
  if coalesce(trim(p_reason), '') = '' then
    raise exception 'removing evidence needs a reason' using errcode = 'P0001';
  end if;
  select * into v_row from public.claim_evidence e where e.id = p_evidence_id;
  if not found then
    raise exception 'evidence not found' using errcode = 'P0002';
  end if;
  delete from public.claim_evidence where id = p_evidence_id;
  perform public.write_audit('claim_evidence', p_evidence_id, null,
    jsonb_build_object('claim', v_row.claim_id, 'quote', v_row.quote, 'stance', v_row.stance), null,
    'ui', p_reason, v_row.source_item_id);
end;
$$;

-- ---------------------------------------------------------------------------
-- merge_claim (9.4, FR-SIG-4): a person merges a duplicate into the winner.
-- Evidence is copied to the winner (duplicates skipped) and removed from the
-- loser, which is archived and keeps a pointer in its value. Same type and
-- subject only. Nothing is merged automatically.
-- ---------------------------------------------------------------------------
create or replace function public.merge_claim(p_loser uuid, p_winner uuid, p_reason text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_l public.claim%rowtype;
  v_w public.claim%rowtype;
begin
  perform public.require_permission('evidence.write');
  if p_loser = p_winner then
    raise exception 'cannot merge a claim into itself' using errcode = 'P0001';
  end if;
  select * into v_l from public.claim where id = p_loser for update;
  select * into v_w from public.claim where id = p_winner for update;
  if v_l.id is null or v_w.id is null then
    raise exception 'claim not found' using errcode = 'P0002';
  end if;
  if v_l.status = 'archived' or v_w.status = 'archived' then
    raise exception 'archived claims cannot be merged' using errcode = 'P0001';
  end if;
  if v_l.claim_type <> v_w.claim_type or v_l.program <> v_w.program
     or v_l.subject_account_id is distinct from v_w.subject_account_id
     or v_l.subject_person_id is distinct from v_w.subject_person_id then
    raise exception 'only claims of the same type about the same subject can be merged' using errcode = 'P0001';
  end if;

  insert into public.claim_evidence (claim_id, source_item_id, quote, quote_prefix, quote_suffix,
    quote_translation, stance, captured_by, captured_via)
  select p_winner, e.source_item_id, e.quote, e.quote_prefix, e.quote_suffix,
         e.quote_translation, e.stance, e.captured_by, e.captured_via
  from public.claim_evidence e where e.claim_id = p_loser
  on conflict (claim_id, source_item_id, quote_hash) do nothing;

  delete from public.claim_evidence where claim_id = p_loser;

  update public.claim
     set status = 'archived',
         value = coalesce(value, '{}'::jsonb) || jsonb_build_object('merged_into', p_winner)
   where id = p_loser;

  perform public.write_audit('claim', p_loser, 'merged_into', null, to_jsonb(p_winner), 'ui', p_reason, null);
end;
$$;

-- ---------------------------------------------------------------------------
-- v_signal_queue (FR-SIG-7, G.2): claims with no owner or no confidence
-- decision (status new), oldest first, with independent-origin counts.
-- ---------------------------------------------------------------------------
create view public.v_signal_queue
with (security_invoker = true) as
with ev as (
  select e.claim_id,
         count(*) as evidence_count,
         count(distinct coalesce(si.origin_item_id, si.id)) filter (where e.stance = 'supports') as supporting_origins,
         count(*) filter (where e.stance = 'contradicts') as contradicting_count,
         bool_or(e.captured_via = 'ai_extract') as has_ai_evidence
  from public.claim_evidence e
  join public.source_item si on si.id = e.source_item_id
  group by e.claim_id
)
select c.id as claim_id,
       c.claim_type,
       c.program,
       c.stage,
       c.event_date,
       c.date_precision,
       c.value,
       coalesce(c.confidence_override, c.confidence) as confidence,
       c.confidence_override is not null as is_manual,
       c.disputed,
       c.status,
       c.owner_user_id,
       c.next_action,
       c.due_date,
       c.created_at,
       (current_date - c.created_at::date) as age_days,
       c.subject_account_id,
       a.canonical_name as account_name,
       c.subject_person_id,
       p.full_name as person_name,
       coalesce(ev.evidence_count, 0) as evidence_count,
       coalesce(ev.supporting_origins, 0) as supporting_origins,
       coalesce(ev.contradicting_count, 0) as contradicting_count,
       coalesce(ev.has_ai_evidence, false) as has_ai_evidence
from public.claim c
left join public.account a on a.id = c.subject_account_id
left join public.person p on p.id = c.subject_person_id
left join ev on ev.claim_id = c.id
where c.status <> 'archived'
  and (c.status = 'new' or c.owner_user_id is null)
order by c.created_at;

revoke all on public.v_signal_queue from anon;
grant select on public.v_signal_queue to authenticated;

-- ---------------------------------------------------------------------------
-- nav_counts (7.2): the menu badges for the queues, in one call.
-- ---------------------------------------------------------------------------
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
    'unread', (select count(*) from public.v_unread_pages)
  );
$$;

do $$
declare
  f text;
begin
  foreach f in array array[
    'public.update_claim_triage(uuid, uuid, text, date, text)',
    'public.remove_evidence(uuid, text)',
    'public.merge_claim(uuid, uuid, text)',
    'public.nav_counts()'
  ] loop
    execute format('revoke execute on function %s from public, anon', f);
    execute format('grant execute on function %s to authenticated, service_role', f);
  end loop;
end;
$$;
