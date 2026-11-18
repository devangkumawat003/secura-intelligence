-- S-local-38 (approved by the owner 10 Nov 2026, docs/schema-changes.md; V7-6 in docs/v7-build-plan.md):
-- Events: participation, meetings, outcome. FR-EVT (owner decision 15), V7.
--
-- 1. event_participation: one row per edition, our Go/No-Go (undecided / go / no_go), how we take
--    part (visit / exhibit / talk / sponsor / not_attending), owner, budget + currency, note,
--    decided_by/at. A person sets it (RPC set_event_participation); nothing automatic.
-- 2. event_meeting: a meeting the team plans at an edition with a contact (person) at an account,
--    when, owner, goal, status planned / held / cancelled. RPCs add_event_meeting,
--    set_event_meeting_status. A meeting is a person's own record: it never needs review.
-- 3. v_event_outcome: Event ROI per edition (board V7_EditionOutcome: Cost, Accounts met,
--    Activity since, Inbound requests). Definitions are in the view comment below.
-- 4. v_account_timeline gains meeting rows (kind 'event_meeting', origin 'meeting', status =
--    the meeting status, never 'pending_review'), so a meeting shows on the account Activity.
--    Every other branch is copied unchanged from the live definition (pg_get_viewdef, 10 Nov 2026).
--
-- Permission 'event.plan' (member, approver, admin): read and write participation and meetings.
-- Known gap: merge_account / merge_person do not re-point event_meeting yet; the views below
-- resolve a merged account to its winner (coalesce(merged_into_id, id)).

insert into public.role_permission (role, permission)
values ('member', 'event.plan'), ('approver', 'event.plan'), ('admin', 'event.plan')
on conflict do nothing;

-- ===========================================================================
-- 1. event_participation
-- ===========================================================================
create table public.event_participation (
  id uuid primary key default gen_random_uuid(),
  edition_id uuid not null unique references public.event_edition (id),
  decision text not null default 'undecided' check (decision in ('undecided', 'go', 'no_go')),
  kind text check (kind in ('visit', 'exhibit', 'talk', 'sponsor', 'not_attending')),
  owner_user_id uuid references public.app_user (id),
  budget numeric(14, 2) check (budget is null or budget >= 0),
  currency text check (currency is null or currency ~ '^[A-Z]{3}$'),
  note text check (note is null or length(note) <= 2000),
  decided_by uuid references public.app_user (id),
  decided_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- Go means we take part; No-Go means we do not.
  check (decision <> 'go' or kind is null or kind <> 'not_attending'),
  check (decision <> 'no_go' or kind is null or kind = 'not_attending'),
  check (budget is null or currency is not null)
);
create trigger event_participation_set_updated_at before update on public.event_participation for each row execute function public.set_updated_at();
comment on table public.event_participation is 'S-local-38: our Go/No-Go for an event edition, how we take part, owner and budget. Set only by a person (set_event_participation).';

-- ===========================================================================
-- 2. event_meeting
-- ===========================================================================
create table public.event_meeting (
  id uuid primary key default gen_random_uuid(),
  edition_id uuid not null references public.event_edition (id),
  person_id uuid not null references public.person (id),
  account_id uuid not null references public.account (id),
  meet_at timestamptz,
  owner_user_id uuid references public.app_user (id),
  goal text check (goal is null or length(goal) <= 1000),
  status text not null default 'planned' check (status in ('planned', 'held', 'cancelled')),
  created_by uuid default auth.uid() references public.app_user (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index event_meeting_edition_idx on public.event_meeting (edition_id);
create index event_meeting_account_idx on public.event_meeting (account_id);
create index event_meeting_person_idx on public.event_meeting (person_id);
create trigger event_meeting_set_updated_at before update on public.event_meeting for each row execute function public.set_updated_at();
comment on table public.event_meeting is 'S-local-38: a meeting the team plans or held at an event edition with a contact at an account. A person''s own record (no review).';

do $$
declare
  t text;
begin
  foreach t in array array['event_participation', 'event_meeting'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon', t);
    execute format('revoke insert, update, delete, truncate on public.%I from authenticated', t);
    execute format('grant select on public.%I to authenticated', t);
    execute format('create policy %I on public.%I for select to authenticated using ((select public.authorize(''event.plan'')))', t || '_read', t);
  end loop;
end;
$$;

-- ===========================================================================
-- RPCs
-- ===========================================================================

-- Decide Go/No-Go: upsert the edition's participation (all fields replaced), audited.
create or replace function public.set_event_participation(
  p_edition_id uuid,
  p_decision text,
  p_kind text default null,
  p_owner_user_id uuid default null,
  p_budget numeric default null,
  p_currency text default null,
  p_note text default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
  v_old jsonb;
  v_new jsonb;
begin
  perform public.require_permission('event.plan');
  if not exists (select 1 from public.event_edition where id = p_edition_id) then
    raise exception 'edition not found' using errcode = 'P0002';
  end if;
  if p_decision is null or p_decision not in ('undecided', 'go', 'no_go') then
    raise exception 'decision must be undecided, go or no_go' using errcode = '22023', hint = 'decision';
  end if;
  if p_owner_user_id is not null and not exists (select 1 from public.app_user where id = p_owner_user_id and active) then
    raise exception 'owner not found' using errcode = 'P0002', hint = 'owner';
  end if;

  select to_jsonb(p) - 'id' - 'created_at' - 'updated_at' into v_old from public.event_participation p where p.edition_id = p_edition_id for update;

  insert into public.event_participation as ep (edition_id, decision, kind, owner_user_id, budget, currency, note, decided_by, decided_at)
  values (p_edition_id, p_decision, nullif(p_kind, ''), p_owner_user_id, p_budget, nullif(upper(trim(p_currency)), ''),
          nullif(trim(p_note), ''),
          case when p_decision = 'undecided' then null else (select auth.uid()) end,
          case when p_decision = 'undecided' then null else now() end)
  on conflict (edition_id) do update
     set decision = excluded.decision, kind = excluded.kind, owner_user_id = excluded.owner_user_id,
         budget = excluded.budget, currency = excluded.currency, note = excluded.note,
         decided_by = case when excluded.decision = ep.decision then coalesce(ep.decided_by, excluded.decided_by) else excluded.decided_by end,
         decided_at = case when excluded.decision = ep.decision then coalesce(ep.decided_at, excluded.decided_at) else excluded.decided_at end
  returning id into v_id;

  select to_jsonb(p) - 'id' - 'created_at' - 'updated_at' into v_new from public.event_participation p where p.id = v_id;
  perform public.write_audit('event_participation', v_id, null, v_old, v_new, 'ui', null, null);
  return v_id;
end;
$$;
revoke execute on function public.set_event_participation(uuid, text, text, uuid, numeric, text, text) from public, anon;
grant execute on function public.set_event_participation(uuid, text, text, uuid, numeric, text, text) to authenticated, service_role;

-- Add a meeting. The account defaults to the contact's current job (one open employment).
create or replace function public.add_event_meeting(
  p_edition_id uuid,
  p_person_id uuid,
  p_account_id uuid default null,
  p_meet_at timestamptz default null,
  p_owner_user_id uuid default null,
  p_goal text default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
  v_account uuid := p_account_id;
begin
  perform public.require_permission('event.plan');
  if not exists (select 1 from public.event_edition where id = p_edition_id) then
    raise exception 'edition not found' using errcode = 'P0002';
  end if;
  if not exists (select 1 from public.person where id = p_person_id and merged_into_id is null) then
    raise exception 'contact not found' using errcode = 'P0002', hint = 'person';
  end if;
  if v_account is null then
    select e.account_id into v_account from public.employment e
     where e.person_id = p_person_id and e.end_date is null
     order by e.start_date desc nulls last, e.created_at desc limit 1;
  end if;
  if v_account is null then
    raise exception 'choose the account: this contact has no current job' using errcode = 'P0001', hint = 'account';
  end if;
  if not exists (select 1 from public.account where id = v_account and merged_into_id is null) then
    raise exception 'account not found' using errcode = 'P0002', hint = 'account';
  end if;
  if p_owner_user_id is not null and not exists (select 1 from public.app_user where id = p_owner_user_id and active) then
    raise exception 'owner not found' using errcode = 'P0002', hint = 'owner';
  end if;
  insert into public.event_meeting (edition_id, person_id, account_id, meet_at, owner_user_id, goal, created_by)
  values (p_edition_id, p_person_id, v_account, p_meet_at, p_owner_user_id, nullif(trim(p_goal), ''), (select auth.uid()))
  returning id into v_id;
  perform public.write_audit('event_meeting', v_id, null, null,
    jsonb_build_object('edition', p_edition_id, 'person', p_person_id, 'account', v_account, 'meet_at', p_meet_at, 'owner', p_owner_user_id), 'ui', null, null);
  return v_id;
end;
$$;
revoke execute on function public.add_event_meeting(uuid, uuid, uuid, timestamptz, uuid, text) from public, anon;
grant execute on function public.add_event_meeting(uuid, uuid, uuid, timestamptz, uuid, text) to authenticated, service_role;

create or replace function public.set_event_meeting_status(p_meeting_id uuid, p_status text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_old text;
begin
  perform public.require_permission('event.plan');
  if p_status is null or p_status not in ('planned', 'held', 'cancelled') then
    raise exception 'status must be planned, held or cancelled' using errcode = '22023', hint = 'status';
  end if;
  select status into v_old from public.event_meeting where id = p_meeting_id for update;
  if not found then
    raise exception 'meeting not found' using errcode = 'P0002';
  end if;
  if v_old = p_status then
    return;
  end if;
  update public.event_meeting set status = p_status where id = p_meeting_id;
  perform public.write_audit('event_meeting', p_meeting_id, 'status', to_jsonb(v_old), to_jsonb(p_status), 'ui', null, null);
end;
$$;
revoke execute on function public.set_event_meeting_status(uuid, text) from public, anon;
grant execute on function public.set_event_meeting_status(uuid, text) to authenticated, service_role;

-- ===========================================================================
-- 3. v_event_outcome (Event ROI)
-- ===========================================================================
create or replace view public.v_event_outcome
with (security_invoker = true) as
with ed as (
  select e.id as edition_id, e.series_id, e.status as edition_status,
         coalesce(e.end_date, e.start_date) as ended_on
  from public.event_edition e
),
met as (
  select m.edition_id, coalesce(a.merged_into_id, a.id) as account_id, count(*) as held
  from public.event_meeting m
  join public.account a on a.id = m.account_id
  where m.status = 'held'
  group by m.edition_id, coalesce(a.merged_into_id, a.id)
)
select ed.edition_id,
       ed.series_id,
       ed.ended_on,
       coalesce(p.decision, 'undecided') as decision,
       p.kind,
       p.budget as cost,
       p.currency,
       (p.decision = 'go' and p.kind is distinct from 'not_attending') as attending,
       (ed.edition_status = 'past' or (ed.ended_on is not null and ed.ended_on < current_date)) as event_over,
       (select count(*) from public.event_meeting m where m.edition_id = ed.edition_id and m.status = 'held')::integer as meetings_held,
       (select count(*) from met where met.edition_id = ed.edition_id)::integer as accounts_met,
       (select count(*)
          from public.claim c
          join met on met.account_id = c.subject_account_id and met.edition_id = ed.edition_id
         where c.status <> 'archived'
           and ed.ended_on is not null
           and c.created_at >= (ed.ended_on + 1)::timestamptz)::integer as activity_since,
       (select count(*)
          from public.warm_path w
          join met on met.account_id = w.target_account_id and met.edition_id = ed.edition_id
         where w.status <> 'gone'
           and ed.ended_on is not null
           and w.first_seen_at >= (ed.ended_on + 1)::timestamptz)::integer as inbound_requests
from ed
left join public.event_participation p on p.edition_id = ed.edition_id;
comment on view public.v_event_outcome is
  'S-local-38 Event ROI per edition (board V7_EditionOutcome). cost = event_participation.budget (+ currency). '
  'accounts_met = distinct accounts (merged accounts resolved to the winner) of meetings with status held. '
  'activity_since = accepted facts (claim rows, status not archived; proposals live in research_answer and never count) '
  'on those accounts created after the edition end date (end_date, else start_date). '
  'inbound_requests = warm_path rows (not gone) for those accounts first seen after the end date; the app has no inbound '
  'request table, so this is the closest record of someone reaching us. All counts are 0 for an edition with no end/start date. '
  'attending = Go and a way of taking part other than not attending; event_over = status past or the end date has passed.';
revoke all on public.v_event_outcome from anon;
grant select on public.v_event_outcome to authenticated;

-- ===========================================================================
-- 4. v_account_timeline + meeting rows (all other branches unchanged)
-- ===========================================================================
create or replace view public.v_account_timeline
with (security_invoker = true) as
select c.subject_account_id as account_id,
       c.claim_type as kind,
       'fact'::text as origin,
       coalesce(d.known_date::timestamptz, c.created_at) as occurred_at,
       c.id as ref_id,
       null::uuid as source_item_id,
       coalesce(c.confidence_override, c.confidence) as status,
       null::text as title,
       jsonb_build_object('stage', c.stage, 'value', c.value, 'dateStated', d.date_stated) as detail
from public.claim c
left join public.v_claim_dates d on d.claim_id = c.id
where c.subject_account_id is not null
  and c.status <> 'archived'
  and c.claim_type = any (array['stage', 'tender', 'grant', 'initiative', 'dock_deployment', 'person_role', 'waiver'])
union all
select r.account_id,
       'ai_suggestion'::text,
       'ai_suggestion'::text,
       max(r.created_at),
       null::uuid,
       r.source_item_id,
       'pending_review'::text,
       si.title,
       jsonb_build_object('count', count(*), 'questions', jsonb_agg(distinct r.question))
from public.research_answer r
join public.source_item si on si.id = r.source_item_id
where r.status = 'proposed' and r.account_id is not null
group by r.account_id, r.source_item_id, si.title
union all
select t.account_id,
       'tender_notice'::text,
       'integration'::text,
       coalesce(t.published_on::timestamptz, t.first_seen_at),
       t.id,
       t.source_item_id,
       t.lifecycle,
       coalesce(t.title_en, t.title),
       jsonb_build_object('deadlineAt', t.deadline_at, 'bidStage', t.bid_stage)
from public.v_tender_list t
where t.account_id is not null
  and coalesce(t.triage_status, 'to_read') <> 'dismissed'
  and coalesce(t.word_sort, 'relevant') <> 'noise'
union all
select w.target_account_id,
       'warm_intro'::text,
       'crm'::text,
       w.first_seen_at,
       w.id,
       null::uuid,
       w.strength,
       w.words,
       jsonb_build_object('linkType', w.link_type)
from public.warm_path w
where w.status = 'suggested'
union all
select r.account_id,
       'research_run'::text,
       'research'::text,
       r.started_at,
       r.id,
       null::uuid,
       r.status,
       null::text,
       jsonb_build_object('proposals', r.proposals_created)
from public.ai_run r
where r.step = 'research' and r.account_id is not null and r.status = any (array['succeeded', 'failed'])
union all
select s.account_id,
       'stale_'::text || s.kind,
       'stale'::text,
       coalesce(s.since, now()),
       s.ref_id,
       null::uuid,
       'stale'::text,
       s.label,
       jsonb_build_object('personId', s.person_id)
from public.v_stale_records s
union all
select ea.account_id,
       'event_'::text || ea.via,
       'event'::text,
       coalesce(ea.start_date::timestamptz, make_date(ea.year::integer, coalesce(ea.usual_month::integer, 1), 1)::timestamptz, ea.created_at),
       ea.edition_id,
       null::uuid,
       ea.edition_status,
       (ea.series_name || ' '::text) || ea.edition_label,
       jsonb_build_object('role', ea.role, 'personName', ea.person_name, 'seriesId', ea.series_id)
from public.v_event_accounts ea
union all
select w.account_id,
       'waiver_record'::text,
       'integration'::text,
       coalesce(w.issued_on::timestamptz, w.first_seen_at),
       w.id,
       w.source_item_id,
       case when w.expires_on is not null and w.expires_on < current_date then 'expired'::text else 'active'::text end,
       coalesce(w.reference, w.title),
       jsonb_build_object('sections', w.waiver_sections, 'expiresOn', w.expires_on)
from public.v_waiver_list w
where w.account_id is not null and coalesce(w.triage_status, 'to_read') <> 'dismissed'
union all
-- S-local-38: a meeting at an event is a person's own record (status planned / held / cancelled).
select coalesce(a.merged_into_id, a.id),
       'event_meeting'::text,
       'meeting'::text,
       coalesce(m.meet_at, e.start_date::timestamptz, m.created_at),
       m.id,
       null::uuid,
       m.status,
       (s.name || ' '::text) || e.edition_label,
       jsonb_build_object('personId', m.person_id, 'personName', p.full_name, 'goal', m.goal, 'editionId', m.edition_id, 'seriesId', e.series_id)
from public.event_meeting m
join public.event_edition e on e.id = m.edition_id
join public.event_series s on s.id = e.series_id
join public.account a on a.id = m.account_id
join public.person p on p.id = m.person_id;
