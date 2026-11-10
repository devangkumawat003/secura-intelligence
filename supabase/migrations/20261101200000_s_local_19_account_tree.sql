-- S-local-19: "Group by parent" on the Accounts list (owner, 1 Nov 2026). The profile
-- view gains roll-ups over each account's direct units (appended columns), and
-- accounts_by_ids() lets the list sort, page and count a computed set of ids (the
-- top-level accounts whose own row or any unit matches the filters) through the view,
-- so RLS applies (security invoker).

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
open_answers as (
  select r.account_id, count(*) as open_answers
  from public.research_answer r
  where r.status = 'proposed' and r.account_id is not null
  group by r.account_id
),
units as (
  -- S-local-19: roll-ups over each account's direct units (not merged).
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
       crm.systems as crm_systems,
       -- S-local-18 (Accounts overview): when it was added, a proven DJI dock (rule 9.12's
       -- dock half, on the agency or its parent), and AI suggestions waiting for review.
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

create or replace function public.accounts_by_ids(p_ids uuid[])
returns setof public.v_dfr_account_profile
language sql
stable
security invoker
set search_path = ''
as $$
  select v.* from public.v_dfr_account_profile v where v.account_id = any(coalesce(p_ids, '{}'::uuid[]));
$$;
revoke execute on function public.accounts_by_ids(uuid[]) from public, anon;
grant execute on function public.accounts_by_ids(uuid[]) to authenticated;
