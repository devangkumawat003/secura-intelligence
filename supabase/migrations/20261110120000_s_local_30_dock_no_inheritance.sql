-- S-local-30 (owner decision 10 Nov 2026, approved): a dock counts only where its fact is.
-- Rule 9.12 "Has a DJI Dock" no longer reads the parent body's dock facts.
-- 1. v_dfr_account_profile.dji_dock_proven: the account's own Confirmed DJI dock_deployment facts only
--    (before: also the parent's, so every unit under a national body showed a DJI dock).
--    New last column parent_dji_dock_proven: context only ("DJI dock at parent"), never counted.
-- 2. lead_gate: the dock fact must belong to this agency; a parent's fact is refused (hint dock_claim).
-- Columns of the view keep their order; the new column is appended (create or replace view rule).

-- ===========================================================================
-- 1. v_dfr_account_profile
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
           and dc.subject_account_id = a.id
           and coalesce(dc.confidence_override, dc.confidence) = 'confirmed'
           and lower(btrim(coalesce(dc.value ->> 'vendor', ''))) like 'dji%'
       ) as dji_dock_proven,
       coalesce(oa.open_answers, 0)::integer as open_answers,
       coalesce(un.child_count, 0) as child_count,
       coalesce(un.children_pending, 0) as children_pending,
       coalesce(un.children_dji, 0) as children_dji,
       un.children_best_tier,
       -- S-local-30: context only. The parent body has its own Proven DJI dock fact.
       -- Never counted toward Priority, Leads, Has a dock or any total.
       (a.parent_account_id is not null and exists (
         select 1 from public.claim pc
         where pc.claim_type = 'dock_deployment' and pc.status <> 'archived'
           and pc.subject_account_id = a.parent_account_id
           and coalesce(pc.confidence_override, pc.confidence) = 'confirmed'
           and lower(btrim(coalesce(pc.value ->> 'vendor', ''))) like 'dji%'
       )) as parent_dji_dock_proven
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
-- 2. lead_gate: own dock fact only
-- ===========================================================================
create or replace function public.lead_gate(p_account_id uuid, p_champion_id uuid, p_dock_claim_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_tier smallint;
  v_vendor text;
  v_verified timestamptz;
  v_end date;
  v_found boolean := false;
begin
  perform 1 from public.account where id = p_account_id and merged_into_id is null;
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
    and c.subject_account_id = p_account_id;
  if v_vendor is null then
    raise exception 'the dock fact must be a Proven dock fact of this agency (a parent body''s dock does not count)' using errcode = 'P0001', hint = 'dock_claim';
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
