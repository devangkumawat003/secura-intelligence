-- P6c+: FlytForce as a second CRM, silent matching, per-CRM lead policy,
-- "hide in every list" (owner decisions 31 Oct 2026; S-local-15).
--
-- 1. CRM names never go to To do. A CRM row only needs linking to a record we
--    already hold: exact domain, exact name/alias (same country) or exact work
--    email link silently; a similar name waits as a *candidate* on the link
--    and is confirmed in context on the account page. Nothing is ever created
--    from a CRM (FR-ACCT-8). The P6c mention path (secura://crm items +
--    add_mention) is retired: columns and functions stay, nothing calls them.
-- 2. A per-CRM policy says which of its companies can never become a lead:
--    won_and_open (live customers + open deals, the Argus default),
--    deals_and_leads (any deal in a live stage + inbound leads, the FlytForce
--    default) or all (every company). Suppression reason 'other_crm'.
-- 3. hide_by_default per CRM: lists hide those agencies unless asked.

-- ===========================================================================
-- 1. crm_link: second system, richer status, candidates
-- ===========================================================================
alter table public.crm_link alter column crm_system drop default;
alter table public.crm_link drop constraint crm_link_crm_system_check;
alter table public.crm_link add constraint crm_link_crm_system_check
  check (crm_system in ('argus', 'flytforce'));
alter table public.crm_link drop constraint crm_link_crm_status_check;
alter table public.crm_link add constraint crm_link_crm_status_check
  check (crm_status in ('live', 'open_deal', 'prospect', 'inbound', 'churned', 'lost', 'none', 'other'));
alter table public.crm_link
  -- A similar name (0.6 ≤ score < exact) waiting for a person; cleared when exact or rejected.
  add column candidate_account_id uuid references public.account (id),
  add column candidate_score numeric(4, 3) check (candidate_score is null or candidate_score between 0 and 1),
  -- Accounts a person said are NOT this CRM row: never suggested again.
  add column rejected_account_ids uuid[] not null default '{}',
  add column pod text,
  add column industry text,
  add constraint crm_link_candidate_needs_score check (candidate_account_id is null or candidate_score is not null);
create index crm_link_candidate_idx on public.crm_link (candidate_account_id) where candidate_account_id is not null;
create index crm_link_system_unmatched_idx on public.crm_link (crm_system) where account_id is null and gone_at is null;
comment on column public.crm_link.mention_id is 'Deprecated since S-local-15: CRM names no longer go through To do. Kept for rows created by the P6c sync.';

-- ===========================================================================
-- 2. crm_system: per-CRM policy (owned by crm)
-- ===========================================================================
create table public.crm_system (
  id uuid not null default gen_random_uuid() unique,
  system text primary key check (system in ('argus', 'flytforce')),
  label text not null,
  suppress_policy text not null check (suppress_policy in ('won_and_open', 'deals_and_leads', 'all')),
  hide_by_default boolean not null default false,
  changed_by uuid references public.app_user (id),
  changed_at timestamptz not null default now()
);
comment on table public.crm_system is 'One row per CRM we read (P6c+, S-local-15): which of its companies can never become a lead, and whether lists hide them by default. Changed only by set_crm_policy (audited).';
insert into public.crm_system (system, label, suppress_policy, hide_by_default) values
  ('argus', 'Argus', 'won_and_open', false),
  ('flytforce', 'FlytForce', 'deals_and_leads', true);

create or replace function public.set_crm_policy(p_system text, p_policy text, p_hide_by_default boolean, p_reason text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
  v_old jsonb;
begin
  perform public.require_permission('collector.manage');
  select id, jsonb_build_object('suppress_policy', suppress_policy, 'hide_by_default', hide_by_default)
    into v_id, v_old
  from public.crm_system where system = p_system for update;
  if v_id is null then
    raise exception 'unknown CRM %', p_system using errcode = 'P0002';
  end if;
  update public.crm_system
     set suppress_policy = p_policy, hide_by_default = p_hide_by_default,
         changed_by = (select auth.uid()), changed_at = now()
   where system = p_system;
  perform public.write_audit('crm_system', v_id, 'policy', v_old,
    jsonb_build_object('suppress_policy', p_policy, 'hide_by_default', p_hide_by_default), 'ui', p_reason, null);
end;
$$;

-- ===========================================================================
-- 3. suppression reason 'other_crm' (9.9)
-- ===========================================================================
alter table public.suppression drop constraint suppression_reason_check;
alter table public.suppression add constraint suppression_reason_check
  check (reason in ('customer', 'open_deal', 'do_not_contact', 'opt_out', 'other_crm'));
-- customer / open_deal / other_crm rows all need a source and dates (CRM-sourced rows always have them).
alter table public.suppression drop constraint suppression_check1;
alter table public.suppression add constraint suppression_check1
  check (reason not in ('customer', 'open_deal', 'other_crm')
         or (source is not null and verified_at is not null and expires_at is not null));

-- ===========================================================================
-- 4. Jobs: one switch per CRM
-- ===========================================================================
update public.job_switch set job = 'crm_sync_argus', note = 'Read-only nightly sync from the Argus CRM (P6c)' where job = 'crm_sync';
update public.job_run set job = 'crm_sync_argus' where job = 'crm_sync';
insert into public.job_switch (job, note) values ('crm_sync_flytforce', 'Read-only nightly sync from the FlytForce CRM (P6c+)');

-- ===========================================================================
-- 5. upsert_crm_links v2: + pod, industry (crm_system from the row, required)
-- ===========================================================================
create or replace function public.upsert_crm_links(p_rows jsonb)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  r jsonb;
  v_n integer := 0;
  v_id uuid;
  v_person uuid;
  v_email text;
begin
  if not public.is_service_role() then
    perform public.require_permission('collector.manage');
  end if;
  if jsonb_typeof(p_rows) <> 'array' then
    raise exception 'rows must be an array' using errcode = '22023';
  end if;
  for r in select * from jsonb_array_elements(p_rows) loop
    if coalesce(r ->> 'crm_system', '') = '' then
      raise exception 'each row needs crm_system' using errcode = '22023';
    end if;
    insert into public.crm_link (crm_system, kind, crm_id, crm_name, crm_status, account_manager, company_crm_id, details, pod, industry, last_synced_at)
    values (
      r ->> 'crm_system', r ->> 'kind', r ->> 'crm_id', r ->> 'crm_name',
      coalesce(r ->> 'crm_status', 'other'), nullif(trim(coalesce(r ->> 'account_manager', '')), ''),
      nullif(r ->> 'company_crm_id', ''), coalesce(r -> 'details', '{}'::jsonb),
      nullif(trim(coalesce(r ->> 'pod', '')), ''), nullif(trim(coalesce(r ->> 'industry', '')), ''), now())
    on conflict (crm_system, kind, crm_id) do update
      set crm_name = excluded.crm_name,
          crm_status = excluded.crm_status,
          account_manager = excluded.account_manager,
          company_crm_id = excluded.company_crm_id,
          details = excluded.details,
          pod = excluded.pod,
          industry = excluded.industry,
          last_synced_at = now(),
          gone_at = null
    returning id into v_id;
    v_n := v_n + 1;

    if (r ->> 'kind') = 'contact' then
      v_email := lower(nullif(trim(coalesce(r -> 'details' ->> 'email', '')), ''));
      if v_email is not null then
        select p.id into v_person
        from public.person_email pe
        join public.person p on p.id = pe.person_id and p.merged_into_id is null
        where lower(pe.email) = v_email
        limit 1;
        if v_person is not null then
          update public.crm_link set person_id = v_person where id = v_id and person_id is null;
        end if;
      end if;
    end if;
  end loop;
  return v_n;
end;
$$;

-- ===========================================================================
-- 6. match_crm_links: silent exact links, candidates for similar names
-- ===========================================================================
create or replace function public.match_crm_links(p_crm_system text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  l record;
  v_domain text;
  v_name text;
  v_country text;
  v_target uuid;
  v_hits integer;
  v_score real;
  v_linked integer := 0;
  v_candidates integer := 0;
begin
  if not public.is_service_role() then
    perform public.require_permission('evidence.write');
  end if;
  for l in
    select id, crm_name, details, rejected_account_ids
    from public.crm_link
    where crm_system = p_crm_system and kind <> 'contact' and account_id is null and gone_at is null
    order by last_synced_at desc
    limit 5000
  loop
    v_target := null; v_hits := null; v_score := null;
    v_domain := lower(nullif(trim(coalesce(l.details ->> 'domain', '')), ''));
    v_name := nullif(trim(l.crm_name), '');
    v_country := nullif(upper(trim(coalesce(l.details ->> 'country', ''))), '');

    -- 1. Exact website (one live account).
    if v_domain is not null then
      select min(a.id::text)::uuid, count(*) into v_target, v_hits
      from public.account a where a.merged_into_id is null and lower(a.domain) = v_domain;
      if v_hits <> 1 then v_target := null; end if;
    end if;
    -- 2. Exact name or alias in the same country (or when the country is unknown).
    if v_target is null and v_name is not null then
      select min(a.id::text)::uuid, count(distinct a.id) into v_target, v_hits
      from public.account_alias al join public.account a on a.id = al.account_id
      where a.merged_into_id is null
        and public.f_unaccent(lower(al.alias)) = public.f_unaccent(lower(v_name))
        and (v_country is null or a.country_code is null or a.country_code = v_country);
      if v_hits <> 1 then v_target := null; end if;
    end if;

    if v_target is not null and not (v_target = any (l.rejected_account_ids)) then
      update public.crm_link
         set account_id = v_target, candidate_account_id = null, candidate_score = null
       where id = l.id;
      perform public.write_audit('crm_link', l.id, 'account_id', null, to_jsonb(v_target),
        case when public.is_service_role() then 'job' else 'ui' end, 'exact match', null);
      v_linked := v_linked + 1;
      continue;
    end if;

    -- 3. Similar name: a candidate for a person to confirm on the account page.
    v_target := null;
    if v_name is not null then
      select m.account_id, m.score into v_target, v_score
      from public.top_account_matches(v_name, v_country, 1) m;
    end if;
    if v_target is not null and coalesce(v_score, 0) >= 0.6 and not (v_target = any (l.rejected_account_ids)) then
      update public.crm_link
         set candidate_account_id = v_target, candidate_score = round(v_score::numeric, 3)
       where id = l.id and candidate_account_id is distinct from v_target;
      v_candidates := v_candidates + 1;
    else
      update public.crm_link set candidate_account_id = null, candidate_score = null
       where id = l.id and candidate_account_id is not null;
    end if;
  end loop;
  return jsonb_build_object('linked', v_linked, 'candidates', v_candidates);
end;
$$;

-- A person confirms or rejects a candidate; final for automation.
create or replace function public.confirm_crm_link(p_link_id uuid, p_account_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_old uuid;
begin
  perform public.require_permission('evidence.write');
  select account_id into v_old from public.crm_link where id = p_link_id and kind <> 'contact' for update;
  if not found then
    raise exception 'CRM link not found' using errcode = 'P0002';
  end if;
  if not exists (select 1 from public.account where id = p_account_id and merged_into_id is null) then
    raise exception 'account not found' using errcode = 'P0002';
  end if;
  update public.crm_link
     set account_id = p_account_id, candidate_account_id = null, candidate_score = null
   where id = p_link_id;
  perform public.write_audit('crm_link', p_link_id, 'account_id', to_jsonb(v_old), to_jsonb(p_account_id), 'ui', 'confirmed by a person', null);
end;
$$;

create or replace function public.reject_crm_link(p_link_id uuid, p_account_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.require_permission('evidence.write');
  update public.crm_link
     set rejected_account_ids = array_append(array_remove(rejected_account_ids, p_account_id), p_account_id),
         candidate_account_id = case when candidate_account_id = p_account_id then null else candidate_account_id end,
         candidate_score = case when candidate_account_id = p_account_id then null else candidate_score end,
         account_id = case when account_id = p_account_id then null else account_id end
   where id = p_link_id;
  if not found then
    raise exception 'CRM link not found' using errcode = 'P0002';
  end if;
  perform public.write_audit('crm_link', p_link_id, 'rejected_account_ids', null, to_jsonb(p_account_id), 'ui', 'not the same organisation', null);
end;
$$;

-- ===========================================================================
-- 7. sync_crm_suppression v2: + other_crm
-- ===========================================================================
create or replace function public.sync_crm_suppression(p_source text, p_rows jsonb, p_expiry_days integer default 90)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  r jsonb;
  v_account uuid;
  v_reason text;
  v_id uuid;
  v_keep uuid[] := '{}';
  v_added integer := 0;
  v_refreshed integer := 0;
  v_expired integer := 0;
  v_actor text := case when public.is_service_role() then 'job' else 'ui' end;
begin
  if not public.is_service_role() then
    perform public.require_permission('collector.manage');
  end if;
  if p_source !~ '^crm:' then
    raise exception 'source must start with crm:' using errcode = '22023';
  end if;
  for r in select * from jsonb_array_elements(coalesce(p_rows, '[]'::jsonb)) loop
    v_account := (r ->> 'account_id')::uuid;
    v_reason := r ->> 'reason';
    if v_reason not in ('customer', 'open_deal', 'other_crm') then
      raise exception 'reason must be customer, open_deal or other_crm' using errcode = '22023';
    end if;
    select id into v_id from public.suppression
     where source = p_source and account_id = v_account and reason = v_reason
     order by created_at desc limit 1;
    if v_id is null then
      insert into public.suppression (account_id, reason, source, verified_at, expires_at)
      values (v_account, v_reason, p_source, now(), now() + make_interval(days => p_expiry_days))
      returning id into v_id;
      v_added := v_added + 1;
      perform public.write_audit('suppression', v_id, null, null,
        jsonb_build_object('account_id', v_account, 'reason', v_reason, 'source', p_source), v_actor, 'crm sync', null);
    else
      update public.suppression
         set verified_at = now(), expires_at = now() + make_interval(days => p_expiry_days)
       where id = v_id;
      v_refreshed := v_refreshed + 1;
    end if;
    v_keep := v_keep || v_id;
  end loop;

  update public.suppression s
     set expires_at = now()
   where s.source = p_source
     and (s.expires_at is null or s.expires_at > now())
     and not (s.id = any (v_keep));
  get diagnostics v_expired = row_count;

  return jsonb_build_object('added', v_added, 'refreshed', v_refreshed, 'expired', v_expired);
end;
$$;

-- ===========================================================================
-- 8. Views: v_account_crm; crm_systems on the profile and review-queue views
-- ===========================================================================
create view public.v_account_crm
with (security_invoker = true) as
select l.account_id,
       array_agg(distinct l.crm_system order by l.crm_system) as systems,
       jsonb_object_agg(l.crm_system, l.crm_status) as statuses
from public.crm_link l
where l.account_id is not null and l.gone_at is null and l.kind <> 'contact'
group by l.account_id;
revoke all on public.v_account_crm from anon;
grant select on public.v_account_crm to authenticated;

create or replace view public.v_review_queue
with (security_invoker = true) as
select r.account_id,
       a.canonical_name,
       a.country_code,
       count(*) as open_answers,
       count(*) filter (where r.question in ('dock', 'stage')) as lead_answers,
       count(*) filter (where r.verifier_verdict in ('wrong', 'not_supported')) as flagged_answers,
       min(r.created_at) as oldest_at,
       max(r.created_at) as newest_at,
       (select c.systems from public.v_account_crm c where c.account_id = r.account_id) as crm_systems
from public.research_answer r
join public.account a on a.id = r.account_id
where r.status = 'proposed' and a.merged_into_id is null
group by r.account_id, a.canonical_name, a.country_code;

-- v_dfr_account_profile: + crm_systems (appended column)
create or replace view public.v_dfr_account_profile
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
),
warm as (
  -- The strongest open suggestion per agency (P6c).
  select distinct on (w.target_account_id) w.target_account_id, w.strength
  from public.warm_path w
  where w.status = 'suggested'
  order by w.target_account_id, array_position(array['strong', 'medium', 'weak', 'nearby'], w.strength)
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
       a.researched_at,
       w.strength as warm_path_strength,
       case when p.path_in is not null then 'set'
            when w.strength in ('strong', 'medium', 'weak') then 'warm'
            when w.strength = 'nearby' then 'nearby'
       end as way_in,
       crm.systems as crm_systems
from public.account a
left join public.account_dfr_profile p on p.account_id = a.id
left join anchor an on an.subject_account_id = a.id
left join anchor_evidence ae on ae.claim_id = an.anchor_claim_id
left join claims_per_account cpa on cpa.subject_account_id = a.id
left join alias_counts ac on ac.account_id = a.id
left join champion_counts cc on cc.agency_account_id = a.id
left join warm w on w.target_account_id = a.id
left join public.v_account_crm crm on crm.account_id = a.id
where a.merged_into_id is null;

-- ===========================================================================
-- merge_account v4: + crm_link.candidate_account_id / rejected_account_ids
--    (body from 20261030190000 with two lines added).
-- ===========================================================================
create or replace function public.merge_account(p_loser uuid, p_winner uuid, p_reason text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_n integer;
  v_id uuid;
begin
  perform public.require_permission('record.merge');
  if p_loser = p_winner then
    raise exception 'cannot merge an account into itself' using errcode = 'P0001';
  end if;
  if coalesce(trim(p_reason), '') = '' then
    raise exception 'a merge needs a reason' using errcode = 'P0001';
  end if;

  -- Lock both rows in id order (no deadlock, no cycle from a concurrent reverse merge).
  perform 1 from public.account where id in (p_loser, p_winner) order by id for update;
  select count(*) into v_n from public.account where id in (p_loser, p_winner);
  if v_n <> 2 then
    raise exception 'account not found' using errcode = 'P0002';
  end if;
  if exists (select 1 from public.account where id in (p_loser, p_winner) and merged_into_id is not null) then
    raise exception 'one of the accounts is already merged' using errcode = 'P0001';
  end if;

  -- Hierarchy: children of the loser move to the winner; a winner that hung under the loser takes the loser's parent.
  update public.account set parent_account_id = (select parent_account_id from public.account where id = p_loser)
   where id = p_winner and parent_account_id = p_loser;
  update public.account set parent_account_id = p_winner where parent_account_id = p_loser and id <> p_winner;

  -- Aliases move unless the winner already has the same name.
  update public.account_alias al set account_id = p_winner
   where al.account_id = p_loser
     and not exists (select 1 from public.account_alias w
                     where w.account_id = p_winner
                       and public.f_unaccent(lower(w.alias)) = public.f_unaccent(lower(al.alias)));

  update public.account_relationship set from_account_id = p_winner
   where from_account_id = p_loser and to_account_id <> p_winner;
  update public.account_relationship set to_account_id = p_winner
   where to_account_id = p_loser and from_account_id <> p_winner;
  update public.suppression set account_id = p_winner where account_id = p_loser;

  -- Jobs: a person's current job at the loser moves unless they already hold a current job at the winner.
  for v_id in
    select e.id from public.employment e
     where e.account_id = p_loser and e.end_date is null
       and exists (select 1 from public.employment w
                   where w.person_id = e.person_id and w.account_id = p_winner and w.end_date is null)
  loop
    perform public.merge_note('employment', v_id, p_loser, p_winner, p_reason);
  end loop;
  update public.employment e set account_id = p_winner
   where e.account_id = p_loser
     and not (e.end_date is null
              and exists (select 1 from public.employment w
                          where w.person_id = e.person_id and w.account_id = p_winner and w.end_date is null));

  update public.claim set subject_account_id = p_winner where subject_account_id = p_loser;
  update public.mention set resolved_account_id = p_winner where resolved_account_id = p_loser;
  update public.event_series set organiser_account_id = p_winner where organiser_account_id = p_loser;

  -- Champions (P6a): unique per person × agency × program.
  for v_id in
    select c.id from public.champion c
     where c.agency_account_id = p_loser
       and exists (select 1 from public.champion w
                   where w.person_id = c.person_id and w.agency_account_id = p_winner and w.program = c.program)
  loop
    perform public.merge_note('champion', v_id, p_loser, p_winner, p_reason);
  end loop;
  update public.champion c set agency_account_id = p_winner
   where c.agency_account_id = p_loser
     and not exists (select 1 from public.champion w
                     where w.person_id = c.person_id and w.agency_account_id = p_winner and w.program = c.program);

  -- Blocks (P6b): an active block on the loser moves unless the winner has the same active block.
  for v_id in
    select b.id from public.block_list b
     where b.account_id = p_loser and b.undone_at is null
       and exists (select 1 from public.block_list w
                   where w.account_id = p_winner and w.undone_at is null
                     and w.target_kind = b.target_kind and w.key_norm = b.key_norm)
  loop
    perform public.merge_note('block_list', v_id, p_loser, p_winner, p_reason);
  end loop;
  update public.block_list b set account_id = p_winner
   where b.account_id = p_loser
     and not (b.undone_at is null
              and exists (select 1 from public.block_list w
                          where w.account_id = p_winner and w.undone_at is null
                            and w.target_kind = b.target_kind and w.key_norm = b.key_norm));

  -- Research answers (P6d) and universe import rows (P6d).
  update public.research_answer set account_id = p_winner where account_id = p_loser;
  update public.import_row set match_account_id = p_winner where match_account_id = p_loser;
  update public.import_row set account_id = p_winner where account_id = p_loser;

  -- SCUBA / DFR profile: one per account. The winner's profile stands; the loser's is kept on the loser.
  if exists (select 1 from public.account_dfr_profile where account_id = p_loser) then
    if exists (select 1 from public.account_dfr_profile where account_id = p_winner) then
      perform public.merge_note('account_dfr_profile', p_loser, p_loser, p_winner, p_reason);
    else
      update public.account_dfr_profile set account_id = p_winner where account_id = p_loser;
    end if;
  end if;

  -- CRM links and warm paths (P6c). A warm path that would clash with one the
  -- winner already has stays on the loser; open suggestions there are marked
  -- gone (the next sync recomputes them); decided rows get an audit line.
  update public.crm_link set account_id = p_winner where account_id = p_loser;
  update public.crm_link set candidate_account_id = p_winner where candidate_account_id = p_loser;
  update public.crm_link set rejected_account_ids = array_replace(rejected_account_ids, p_loser, p_winner) where p_loser = any (rejected_account_ids);
  update public.warm_path w set target_account_id = p_winner
   where w.target_account_id = p_loser
     and not exists (
       select 1 from public.warm_path x
        where x.target_account_id = p_winner and x.link_type = w.link_type
          and coalesce(x.target_person_id, '00000000-0000-0000-0000-000000000000'::uuid) = coalesce(w.target_person_id, '00000000-0000-0000-0000-000000000000'::uuid)
          and coalesce(x.connector_account_id, '00000000-0000-0000-0000-000000000000'::uuid) = coalesce(w.connector_account_id, '00000000-0000-0000-0000-000000000000'::uuid)
          and coalesce(x.connector_person_id, '00000000-0000-0000-0000-000000000000'::uuid) = coalesce(w.connector_person_id, '00000000-0000-0000-0000-000000000000'::uuid));
  update public.warm_path w set connector_account_id = p_winner
   where w.connector_account_id = p_loser
     and not exists (
       select 1 from public.warm_path x
        where x.target_account_id = w.target_account_id and x.link_type = w.link_type
          and coalesce(x.target_person_id, '00000000-0000-0000-0000-000000000000'::uuid) = coalesce(w.target_person_id, '00000000-0000-0000-0000-000000000000'::uuid)
          and coalesce(x.connector_account_id, '00000000-0000-0000-0000-000000000000'::uuid) = p_winner
          and coalesce(x.connector_person_id, '00000000-0000-0000-0000-000000000000'::uuid) = coalesce(w.connector_person_id, '00000000-0000-0000-0000-000000000000'::uuid));
  for v_id in select id from public.warm_path
    where (target_account_id = p_loser or connector_account_id = p_loser) and status in ('used', 'not_useful') loop
    perform public.merge_note('warm_path', v_id, p_loser, p_winner, p_reason);
  end loop;
  update public.warm_path set status = 'gone'
   where (target_account_id = p_loser or connector_account_id = p_loser) and status = 'suggested';

  update public.account set merged_into_id = p_winner where merged_into_id = p_loser;
  update public.account set merged_into_id = p_winner where id = p_loser;

  perform public.write_audit('account', p_loser, 'merged_into_id', null, to_jsonb(p_winner), 'ui', p_reason, null);
end;
$$;

-- ===========================================================================
-- 9. Privileges
-- ===========================================================================
alter table public.crm_system enable row level security;
revoke all on public.crm_system from anon;
revoke insert, update, delete, truncate on public.crm_system from authenticated;
grant select on public.crm_system to authenticated;
create policy crm_system_read on public.crm_system for select to authenticated
  using ((select public.authorize('evidence.write')));
revoke all on public.v_dfr_account_profile, public.v_review_queue from anon;
grant select on public.v_dfr_account_profile, public.v_review_queue to authenticated;

do $$
declare
  f text;
begin
  foreach f in array array[
    'public.set_crm_policy(text, text, boolean, text)',
    'public.upsert_crm_links(jsonb)',
    'public.match_crm_links(text)',
    'public.confirm_crm_link(uuid, uuid)',
    'public.reject_crm_link(uuid, uuid)',
    'public.sync_crm_suppression(text, jsonb, integer)',
    'public.merge_account(uuid, uuid, text)'
  ] loop
    execute format('revoke execute on function %s from public, anon', f);
    execute format('grant execute on function %s to authenticated, service_role', f);
  end loop;
end;
$$;
