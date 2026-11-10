-- P3 data spine 6/6: views, row-level security and rule_version seeds.
-- PRD refs: 9.3 (S-15: current stage = most recent Confirmed), 9.5, 9.9,
-- FR-UNIV-3, FR-LOOP-3, NFR-9, G.2 views, G.6.

-- ---------------------------------------------------------------------------
-- v_suppression_effective (9.9, G.2 v0.2.2): unexpired manual rows.
-- Open Secura leads join this view in P7.
-- ---------------------------------------------------------------------------
create view public.v_suppression_effective
with (security_invoker = true) as
select s.id as suppression_id,
       s.account_id,
       lower(s.email) as email,
       s.email_hash,
       s.reason,
       s.expires_at
from public.suppression s
where s.expires_at is null or s.expires_at > now();

-- ---------------------------------------------------------------------------
-- v_dfr_account_profile (FR-UNIV-3, 9.3 v0.3, 9.5): one row per live account.
-- Current stage = most recent Confirmed (incl. override) stage claim by event
-- month; ladder order breaks same-month ties. Mirrors currentStage() and
-- isStaleStage() in src/modules/claims/rules.
-- ---------------------------------------------------------------------------
create view public.v_dfr_account_profile
with (security_invoker = true) as
with stage_claims as (
  select c.id, c.subject_account_id, c.stage, c.event_date,
         to_char(c.event_date, 'YYYY-MM') as ym,
         array_position(array['ended', 'expanded', 'deployed', 'procurement', 'pilot', 'intent'], c.stage) as ladder
  from public.claim c
  where c.claim_type = 'stage'
    and c.program = 'dfr'
    and c.status <> 'archived'
    and c.event_date is not null
    and c.subject_account_id is not null
    and coalesce(c.confidence_override, c.confidence) = 'confirmed'
),
anchor as (
  select distinct on (subject_account_id)
         subject_account_id, id as anchor_claim_id, stage, event_date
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
       (an.stage = 'deployed' and (ae.latest is null or ae.latest < (current_date - interval '12 months')::date))
         as stage_stale,
       coalesce(cpa.claim_count, 0) as claim_count,
       cpa.last_claim_at,
       coalesce(ac.alias_count, 0) as alias_count,
       0::integer as candidate_count -- champions arrive in P6
from public.account a
left join public.account_dfr_profile p on p.account_id = a.id
left join anchor an on an.subject_account_id = a.id
left join anchor_evidence ae on ae.claim_id = an.anchor_claim_id
left join claims_per_account cpa on cpa.subject_account_id = a.id
left join alias_counts ac on ac.account_id = a.id
where a.merged_into_id is null;

-- ---------------------------------------------------------------------------
-- Privileges + RLS (G.6): nothing for anon; members+ read; writes only via RPCs.
-- ---------------------------------------------------------------------------
do $$
declare
  t text;
begin
  foreach t in array array[
    'source', 'source_item', 'account', 'account_alias', 'account_relationship', 'account_dfr_profile',
    'suppression', 'person', 'person_email', 'employment', 'import_batch', 'import_row',
    'event_series', 'event_edition', 'mention', 'claim', 'claim_evidence'
  ] loop
    execute format('revoke all on public.%I from anon', t);
    execute format('revoke insert, update, delete, truncate on public.%I from authenticated', t);
    execute format('grant select on public.%I to authenticated', t);
    execute format('alter table public.%I enable row level security', t);
    execute format(
      'create policy %I on public.%I for select to authenticated using ((select public.authorize(''evidence.write'')))',
      t || '_read', t);
  end loop;
end;
$$;

revoke all on public.v_suppression_effective, public.v_dfr_account_profile from anon;
grant select on public.v_suppression_effective, public.v_dfr_account_profile to authenticated;

-- ---------------------------------------------------------------------------
-- rule_version seeds (FR-LOOP-3): v1 of each rule, values identical to the
-- DEFAULT_*_PARAMS in src/modules/*/rules (PRD v0.3.1 defaults).
-- ---------------------------------------------------------------------------
insert into public.rule_version (rule, program, version, params, reason) values
  ('source_tiers', 'dfr', 1,
   '{"rank": {"primary": 3, "strong": 2, "weak": 1}}',
   'P3 seed: PRD 9.1 source tiers'),
  ('confidence', 'dfr', 1,
   '{"strongOriginsToConfirm": 2}',
   'P3 seed: PRD 9.1/9.2 v0.3 (contradiction from equal or higher tier; lower tier = disputed)'),
  ('stage_ladder', 'dfr', 1,
   '{"order": ["ended", "expanded", "deployed", "procurement", "pilot", "intent"], "staleAfterMonths": 12}',
   'P3 seed: PRD 9.3 v0.3 (most recent Confirmed) and 9.5 freshness (PROPOSED 12 months)'),
  ('score_weights', 'dfr', 1,
   '{"dfr_stage": 1, "evidence_strength": 1, "scale": 1, "champion_found": 1, "path_in": 1}',
   'P3 seed: PRD 9.7 PROPOSED equal weights'),
  ('tier_cutoffs', 'dfr', 1,
   '{"tier1Min": 11, "tier2Min": 7}',
   'P3 seed: PRD 9.7 PROPOSED cut-offs'),
  ('keywords', 'dfr', 1,
   '{"futureIntent": ["will", "plans to", "planning to", "plan to", "aims to", "aim to", "intends to", "is set to", "expects to", "is expected to", "vai", "ira", "irao", "planeia", "planeja", "pretende", "preve", "tenciona", "va a", "planea", "planifica", "prevé", "tiene previsto", "prevoit", "compte", "envisage", "devrait", "projette", "plant", "wird", "werden", "soll", "beabsichtigt"]}',
   'P3 seed: PRD 9.3/9.13 stage words starter set + Appendix C to follow');
