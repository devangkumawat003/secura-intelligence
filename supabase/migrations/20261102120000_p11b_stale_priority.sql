-- P11b — Stale records and Buying signals (S-local-23b, approved 2 Nov 2026; owner decision 14).
-- PRD 9.5 (freshness), FR-CHAMP-6 / 6.4 (still in role), 9.12 (approachable: verified
-- within 12 months), principle 4 (every claim has an owner and a next action).
--
-- 1. rule_version rules 'recheck' (employmentMonths, stageMonths), 'priority'
--    (High / Medium / Low cut-offs) and 'operator_classes' (P9d, seeded there).
-- 2. v_dfr_account_profile.stage_stale reads recheck.stageMonths (was a fixed 12 months).
-- 3. v_stale_records: champions whose job was not verified within employmentMonths,
--    and Deployed stages with no evidence newer than stageMonths.
-- 4. lead_gate also refuses a champion whose job ended or was not verified recently
--    (the TS rule checkApproachable already did; now the database agrees).
-- 5. v_account_timeline: one row per buying signal of an account, from existing
--    tables (accepted facts, AI suggestions pending review, tender notices, warm
--    introductions, research runs, stale records). Nothing is copied.
-- 6. nav_counts gains 'stale' (accounts with a stale record).

-- ===========================================================================
-- 1. Rules
-- ===========================================================================
alter table public.rule_version drop constraint rule_version_rule_check;
alter table public.rule_version add constraint rule_version_rule_check check (rule in (
    'source_tiers', 'confidence', 'stage_ladder', 'score_weights',
    'tier_cutoffs', 'keywords', 'metric_definitions', 'warm_path_weights', 'ai_budget',
    'recheck', 'priority', 'operator_classes'));

insert into public.rule_version (rule, program, version, params, reason) values
  ('recheck', 'dfr', 1, '{"employmentMonths": 12, "stageMonths": 12}',
   'P11b: a champion''s job must be verified within 12 months (9.12, FR-CHAMP-6); a Deployed stage with no evidence newer than 12 months is stale (9.5)'),
  ('priority', 'dfr', 1, '{"highSignalDays": 30, "mediumSignalDays": 90}',
   'P11b (owner decision 14): High = Tier 1/2 with at most one qualification criterion missing and a buying signal in the last 30 days; Medium = Tier 1/2, or a signal in the last 90 days; else Low');

-- The live value of one integer parameter (fallback when the rule has no live version).
create or replace function public.rule_param_int(p_rule text, p_key text, p_default integer)
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    (select (rv.params ->> p_key)::integer from public.rule_version rv
      where rv.rule = p_rule and rv.program = 'dfr' and rv.valid_from <= now() and (rv.valid_to is null or rv.valid_to > now())
      order by rv.version desc limit 1),
    p_default);
$$;
revoke execute on function public.rule_param_int(text, text, integer) from public, anon;
grant execute on function public.rule_param_int(text, text, integer) to authenticated, service_role;

-- ===========================================================================
-- 2. v_dfr_account_profile: stage_stale from recheck.stageMonths (same columns, same order)
-- ===========================================================================
create or replace view public.v_dfr_account_profile
with (security_invoker = true) as
with stage_claims as (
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
open_answers as (
  select r.account_id, count(*) as open_answers
  from public.research_answer r
  where r.status = 'proposed' and r.account_id is not null
  group by r.account_id
),
units as (
  select c.parent_account_id as account_id,
         count(*)::integer as child_count,
         count(*) filter (where coalesce(ua.open_answers, 0) > 0)::integer as children_pending,
         count(*) filter (where exists (
           select 1 from public.claim dc
           where dc.claim_type = 'dock_deployment' and dc.status <> 'archived' and dc.subject_account_id = c.id
             and coalesce(dc.confidence_override, dc.confidence) = 'confirmed'
             and lower(btrim(coalesce(dc.value ->> 'vendor', ''))) like 'dji%'))::integer as children_dji,
         min(coalesce(up.fit_override, up.tier)) as children_best_tier
  from public.account c
  left join open_answers ua on ua.account_id = c.id
  left join public.account_dfr_profile up on up.account_id = c.id
  where c.parent_account_id is not null and c.merged_into_id is null
  group by c.parent_account_id
),
warm as (
  select distinct on (w.target_account_id) w.target_account_id, w.strength
  from public.warm_path w
  where w.status = 'suggested'
  order by w.target_account_id, array_position(array['strong', 'medium', 'weak', 'nearby'], w.strength)
),
recheck as (
  select make_interval(months => public.rule_param_int('recheck', 'stageMonths', 12)) as stage_window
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
       (an.stage = 'deployed' and (ae.latest is null or ae.latest < (current_date - rc.stage_window)::date))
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
       crm.systems as crm_systems,
       a.created_at,
       exists (
         select 1 from public.claim dc
         where dc.claim_type = 'dock_deployment' and dc.status <> 'archived'
           and dc.subject_account_id in (a.id, a.parent_account_id)
           and coalesce(dc.confidence_override, dc.confidence) = 'confirmed'
           and lower(btrim(coalesce(dc.value ->> 'vendor', ''))) like 'dji%'
       ) as dji_dock_proven,
       coalesce(oa.open_answers, 0)::integer as open_answers,
       coalesce(un.child_count, 0) as child_count,
       coalesce(un.children_pending, 0) as children_pending,
       coalesce(un.children_dji, 0) as children_dji,
       un.children_best_tier
from public.account a
cross join recheck rc
left join public.account_dfr_profile p on p.account_id = a.id
left join anchor an on an.subject_account_id = a.id
left join anchor_evidence ae on ae.claim_id = an.anchor_claim_id
left join claims_per_account cpa on cpa.subject_account_id = a.id
left join alias_counts ac on ac.account_id = a.id
left join champion_counts cc on cc.agency_account_id = a.id
left join warm w on w.target_account_id = a.id
left join public.v_account_crm crm on crm.account_id = a.id
left join open_answers oa on oa.account_id = a.id
left join units un on un.account_id = a.id
where a.merged_into_id is null;

-- ===========================================================================
-- 3. Stale records (9.5, FR-CHAMP-6, journey 6.4)
-- ===========================================================================
create or replace view public.v_stale_records
with (security_invoker = true) as
with champion_job as (
  select ch.id as champion_id, ch.agency_account_id as account_id, ch.person_id, p.full_name,
         coalesce(e1.id, e2.id) as employment_id,
         coalesce(e1.last_verified_at, e2.last_verified_at) as last_verified_at,
         coalesce(e1.end_date, e2.end_date) as end_date
  from public.champion ch
  join public.person p on p.id = ch.person_id and p.merged_into_id is null
  left join public.employment e1 on e1.id = ch.employment_id
  left join lateral (
    select e.id, e.last_verified_at, e.end_date from public.employment e
    where e.person_id = ch.person_id and e.account_id = ch.agency_account_id
    order by e.end_date nulls first, e.start_date desc nulls last
    limit 1
  ) e2 on ch.employment_id is null
  where ch.status <> 'lost'
)
select cj.account_id,
       'contact_role'::text as kind,
       cj.champion_id as ref_id,
       cj.person_id,
       cj.full_name as label,
       cj.last_verified_at as since
from champion_job cj
where cj.end_date is null
  and (cj.last_verified_at is null
       or cj.last_verified_at < now() - make_interval(months => public.rule_param_int('recheck', 'employmentMonths', 12)))
union all
select v.account_id,
       'stage'::text,
       v.anchor_claim_id,
       null::uuid,
       v.stage,
       v.stage_event_date::timestamptz
from public.v_dfr_account_profile v
where v.stage_stale;
comment on view public.v_stale_records is 'Stale records (PRD 9.5, FR-CHAMP-6): champions whose job is not verified within recheck.employmentMonths, Deployed stages with no evidence newer than recheck.stageMonths.';
revoke all on public.v_stale_records from anon;
grant select on public.v_stale_records to authenticated;

-- ===========================================================================
-- 4. lead_gate: the champion's job must not have ended and must be verified recently
-- ===========================================================================
create or replace function public.lead_gate(p_account_id uuid, p_champion_id uuid, p_dock_claim_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_parent uuid;
  v_tier smallint;
  v_vendor text;
  v_verified timestamptz;
  v_end date;
  v_found boolean := false;
begin
  select parent_account_id into v_parent from public.account where id = p_account_id and merged_into_id is null;
  if not found then
    raise exception 'agency not found' using errcode = 'P0002';
  end if;
  select coalesce(fit_override, tier) into v_tier from public.account_dfr_profile where account_id = p_account_id;
  if v_tier is null or v_tier not in (1, 2) then
    raise exception 'only a Tier 1 or Tier 2 agency can be a lead' using errcode = 'P0001', hint = 'scuba_tier';
  end if;
  select c.value ->> 'vendor' into v_vendor
  from public.claim c
  where c.id = p_dock_claim_id and c.claim_type = 'dock_deployment' and c.status <> 'archived'
    and coalesce(c.confidence_override, c.confidence) = 'confirmed'
    and (c.subject_account_id = p_account_id or (v_parent is not null and c.subject_account_id = v_parent));
  if v_vendor is null then
    raise exception 'the dock fact must be a Proven dock fact of this agency or its parent' using errcode = 'P0001', hint = 'dock_claim';
  end if;
  if lower(split_part(trim(v_vendor), ' ', 1)) <> 'dji' then
    raise exception 'only a DJI dock makes a lead (owner decision 2)' using errcode = 'P0001', hint = 'not_dji';
  end if;
  if not exists (select 1 from public.champion ch where ch.id = p_champion_id and ch.agency_account_id = p_account_id and ch.status <> 'lost') then
    raise exception 'the champion must be at this agency and not lost' using errcode = 'P0001', hint = 'champion';
  end if;
  -- 9.12 "approachable" / FR-CHAMP-6: the champion's job (its own employment row, else
  -- the person's job at this agency) has not ended and was verified recently.
  select coalesce(e1.last_verified_at, e2.last_verified_at), coalesce(e1.end_date, e2.end_date), (e1.id is not null or e2.id is not null)
    into v_verified, v_end, v_found
  from public.champion ch
  left join public.employment e1 on e1.id = ch.employment_id
  left join lateral (
    select e.id, e.last_verified_at, e.end_date from public.employment e
    where e.person_id = ch.person_id and e.account_id = ch.agency_account_id
    order by e.end_date nulls first, e.start_date desc nulls last
    limit 1
  ) e2 on ch.employment_id is null
  where ch.id = p_champion_id;
  if not coalesce(v_found, false) or (v_end is not null and v_end <= current_date) then
    raise exception 'the champion has no current job at this agency' using errcode = 'P0001', hint = 'employment_ended';
  end if;
  if v_verified is null or v_verified < now() - make_interval(months => public.rule_param_int('recheck', 'employmentMonths', 12)) then
    raise exception 'the champion''s job was not verified recently' using errcode = 'P0001', hint = 'not_verified_recently';
  end if;
  if exists (select 1 from public.v_suppression_effective s where s.account_id = p_account_id) then
    raise exception 'this agency is suppressed (a customer, an open deal, in another CRM, or do not contact)' using errcode = 'P0001', hint = 'suppressed';
  end if;
end;
$$;

-- ===========================================================================
-- 5. Buying signals: one timeline per account (owner decision 14)
-- ===========================================================================
-- origin: 'fact' (accepted, counts as proof by its confidence), 'ai_suggestion'
-- (pending review, never proof), 'integration' (a register notice; its facts are
-- still suggestions), 'crm' (a warm introduction), 'research' (a research run),
-- 'stale' (a stale record).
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
  and c.claim_type in ('stage', 'tender', 'grant', 'initiative', 'dock_deployment', 'person_role')
union all
select r.account_id,
       'ai_suggestion',
       'ai_suggestion',
       max(r.created_at),
       null::uuid,
       r.source_item_id,
       'pending_review',
       si.title,
       jsonb_build_object('count', count(*), 'questions', jsonb_agg(distinct r.question))
from public.research_answer r
join public.source_item si on si.id = r.source_item_id
where r.status = 'proposed' and r.account_id is not null
group by r.account_id, r.source_item_id, si.title
union all
select t.account_id,
       'tender_notice',
       'integration',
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
       'warm_intro',
       'crm',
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
       'research_run',
       'research',
       r.started_at,
       r.id,
       null::uuid,
       r.status,
       null::text,
       jsonb_build_object('proposals', r.proposals_created)
from public.ai_run r
where r.step = 'research' and r.account_id is not null and r.status in ('succeeded', 'failed')
union all
select s.account_id,
       'stale_' || s.kind,
       'stale',
       coalesce(s.since, now()),
       s.ref_id,
       null::uuid,
       'stale',
       s.label,
       jsonb_build_object('personId', s.person_id)
from public.v_stale_records s;
comment on view public.v_account_timeline is 'Buying signals per account (owner decision 14): accepted facts, AI suggestions pending review, tender notices, warm introductions, research runs and stale records. origin tells what counts as proof (only fact).';
revoke all on public.v_account_timeline from anon;
grant select on public.v_account_timeline to authenticated;

-- ===========================================================================
-- 6. nav_counts + 'stale' (accounts with a stale record)
-- ===========================================================================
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
    'review', (select coalesce(sum(open_answers), 0) from public.v_review_queue),
    'inbox', (select count(*) from public.v_review_queue)
             + (select count(*) from public.v_pending_names)
             + (select count(*) from public.page_triage t where not t.readable and t.status = 'to_read'),
    'tenders', (select count(*) from public.v_tender_list t
                 where t.lifecycle = 'open'
                   and t.deadline_at between now() and now() + interval '14 days'
                   and coalesce(t.bid_stage, 'undecided') in ('undecided', 'bid', 'preparing')
                   and coalesce(t.triage_status, 'to_read') <> 'dismissed'
                   and coalesce(t.word_sort, 'relevant') <> 'noise'),
    'stale', (select count(distinct s.account_id) from public.v_stale_records s)
  );
$$;
