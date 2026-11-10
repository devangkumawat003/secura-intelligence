-- S-local-18: an informative Accounts page (owner, 1 Nov 2026: "it doesn't tell me anything
-- when I open it"). The profile view gains created_at, dji_dock_proven and open_answers
-- (appended columns), and account_overview() returns the lead funnel, the "needs you"
-- counts and the breakdowns in one call, read through the view (RLS applies; security
-- invoker). Agencies set to Never and agencies in a CRM hidden by default are left out
-- unless asked, exactly like the list.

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
       coalesce(oa.open_answers, 0)::integer as open_answers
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
where a.merged_into_id is null;

create index if not exists research_answer_open_account_idx on public.research_answer (account_id) where status = 'proposed';

create or replace function public.account_overview(p_show_blocked boolean default false, p_show_crm boolean default false)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  with hidden as (
    select coalesce(array_agg(c.system), '{}') as systems from public.crm_system c where c.hide_by_default
  ),
  everyone as (
    select v.* from public.v_dfr_account_profile v
    where p_show_blocked or v.block_strength is distinct from 'never'
  ),
  base as (
    select e.* from everyone e, hidden h
    where p_show_crm or e.crm_systems is null or not (e.crm_systems && h.systems)
  ),
  qualified as (
    select distinct l.account_id from public.lead l where l.status = 'qualified'
  ),
  weeks as (
    select generate_series(date_trunc('week', now()) - interval '11 weeks', date_trunc('week', now()), interval '1 week') as wk
  ),
  countries as (
    select coalesce(b.country_code, '—') as code, count(*) as n from base b group by 1 order by 2 desc, 1
  )
  select jsonb_build_object(
    'funnel', (select jsonb_build_object(
        'universe', count(*),
        'researched', count(*) filter (where b.claim_count > 0),
        'dji', count(*) filter (where b.claim_count > 0 and b.dji_dock_proven),
        'champion', count(*) filter (where b.claim_count > 0 and b.dji_dock_proven and b.candidate_count > 0),
        'tier12', count(*) filter (where b.claim_count > 0 and b.dji_dock_proven and b.candidate_count > 0 and b.tier in (1, 2)),
        'qualified', count(*) filter (where b.account_id in (select q.account_id from qualified q)))
      from base b),
    'needs', (select jsonb_build_object(
        'pending_review', count(*) filter (where b.open_answers > 0),
        'new_7d', count(*) filter (where b.created_at >= now() - interval '7 days'),
        'stage_stale', count(*) filter (where b.stage_stale),
        'no_owner', count(*) filter (where b.owner_user_id is null),
        'not_researched', count(*) filter (where b.claim_count = 0))
      from base b),
    'by_stage', (select coalesce(jsonb_agg(jsonb_build_object('key', s.k, 'n', s.n) order by s.ord), '[]'::jsonb) from (
        select coalesce(b.stage, 'none') as k, count(*) as n,
               array_position(array['intent', 'pilot', 'procurement', 'deployed', 'expanded', 'ended', 'none'], coalesce(b.stage, 'none')) as ord
        from base b group by 1) s),
    'by_tier', (select coalesce(jsonb_agg(jsonb_build_object('key', t.k, 'n', t.n) order by t.k), '[]'::jsonb) from (
        select coalesce(b.tier::text, 'none') as k, count(*) as n from base b group by 1) t),
    'by_country', (select coalesce(jsonb_agg(jsonb_build_object('key', c.code, 'n', c.n)), '[]'::jsonb) from (select * from countries limit 8) c),
    'other_countries', (select coalesce(sum(c.n), 0) from (select * from countries offset 8) c),
    'added_weekly', (select coalesce(jsonb_agg(jsonb_build_object('week', to_char(w.wk, 'YYYY-MM-DD'), 'n', (select count(*) from base b where b.created_at >= w.wk and b.created_at < w.wk + interval '1 week')) order by w.wk), '[]'::jsonb) from weeks w),
    'hidden_crm', (select count(*) from everyone) - (select count(*) from base)
  );
$$;
revoke execute on function public.account_overview(boolean, boolean) from public, anon;
grant execute on function public.account_overview(boolean, boolean) to authenticated;
