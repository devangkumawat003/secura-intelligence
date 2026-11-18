-- S-local-41 (owner, 10 Nov 2026, approved; rule 9.2, owner decision 7, V7-1): evidence words renamed in data.
-- claim.confidence and claim.confidence_override values:
--   confirmed    -> verified
--   likely       -> likely (unchanged)
--   unverified   -> single_weak_source
--   contradicted -> sources_disagree
-- Screen words: Verified / Likely / Single weak source / Sources disagree.
--
-- Objects redefined (live definitions, only the confidence literals changed):
--   CHECKs claim_confidence_check, claim_confidence_override_check; default of claim.confidence;
--   recompute_confidence(), lead_gate(), create_champion(), view v_dfr_account_profile.
-- Not changed (their 'confirmed' is event_edition.status, not a confidence label):
--   create_edition(), set_edition_dates(), v_event_reach, event_edition_status_check.
-- rule_version params name no labels (checked on dev, 10 Nov 2026).
-- Audit: per-row audit notes are skipped (bulk rename, same meaning); one audit_log row records the
-- migration (entity_id = nil uuid, actor_source 'job').

-- ===========================================================================
-- 1. Data + CHECKs
-- ===========================================================================
alter table public.claim drop constraint claim_confidence_check;
alter table public.claim drop constraint claim_confidence_override_check;

update public.claim
   set confidence = case confidence
                      when 'confirmed' then 'verified'
                      when 'unverified' then 'single_weak_source'
                      when 'contradicted' then 'sources_disagree'
                      else confidence end
 where confidence in ('confirmed', 'unverified', 'contradicted');

update public.claim
   set confidence_override = case confidence_override
                      when 'confirmed' then 'verified'
                      when 'unverified' then 'single_weak_source'
                      when 'contradicted' then 'sources_disagree'
                      else confidence_override end
 where confidence_override in ('confirmed', 'unverified', 'contradicted');

alter table public.claim alter column confidence set default 'single_weak_source';

alter table public.claim add constraint claim_confidence_check
  check (confidence in ('verified', 'likely', 'single_weak_source', 'sources_disagree'));
alter table public.claim add constraint claim_confidence_override_check
  check (confidence_override in ('verified', 'likely', 'single_weak_source', 'sources_disagree'));

insert into public.audit_log (entity_table, entity_id, field, old_value, new_value, actor_source, reason)
values ('claim', '00000000-0000-0000-0000-000000000000', 'confidence',
  '["confirmed","likely","unverified","contradicted"]'::jsonb,
  '["verified","likely","single_weak_source","sources_disagree"]'::jsonb,
  'job', 'S-local-41: evidence labels renamed in data (bulk, confidence and confidence_override)');

-- ===========================================================================
-- 2. recompute_confidence (rule 9.1 / 9.2)
-- ===========================================================================
CREATE OR REPLACE FUNCTION public.recompute_confidence(p_claim_id uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_program text;
  v_rule_id uuid;
  v_strong_needed integer;
  v_sup_primary integer;
  v_sup_strong integer;
  v_best_sup integer;
  v_best_con integer;
  v_label text;
  v_disputed boolean;
  v_old_label text;
begin
  select c.program, c.confidence into v_program, v_old_label from public.claim c where c.id = p_claim_id;
  if v_program is null then
    return;
  end if;

  select rv.id, coalesce((rv.params ->> 'strongOriginsToConfirm')::integer, 2)
    into v_rule_id, v_strong_needed
  from public.rule_version rv
  where rv.rule = 'confidence' and rv.program = v_program and rv.valid_to is null;
  v_strong_needed := coalesce(v_strong_needed, 2);

  -- One row per (stance, origin) at the best tier among that origin's items.
  with per_origin as (
    select e.stance,
           coalesce(si.origin_item_id, si.id) as origin,
           max(case si.tier when 'primary' then 3 when 'strong' then 2 else 1 end) as rank
    from public.claim_evidence e
    join public.source_item si on si.id = e.source_item_id
    where e.claim_id = p_claim_id and length(trim(e.quote)) > 0
    group by e.stance, coalesce(si.origin_item_id, si.id)
  )
  select
    count(*) filter (where stance = 'supports' and rank = 3),
    count(*) filter (where stance = 'supports' and rank = 2),
    max(rank) filter (where stance = 'supports'),
    max(rank) filter (where stance = 'contradicts')
  into v_sup_primary, v_sup_strong, v_best_sup, v_best_con
  from per_origin;

  if v_best_con is not null and (v_best_sup is null or v_best_con >= v_best_sup) then
    v_label := 'sources_disagree';
  elsif v_sup_primary > 0 then
    v_label := 'verified';
  elsif v_sup_strong >= v_strong_needed then
    v_label := 'verified';
  elsif v_sup_strong >= 1 then
    v_label := 'likely';
  else
    v_label := 'single_weak_source';
  end if;
  v_disputed := v_best_con is not null and v_label <> 'sources_disagree';

  update public.claim c
     set confidence = v_label,
         disputed = v_disputed,
         confidence_rule_version = v_rule_id
   where c.id = p_claim_id
     and (c.confidence, c.disputed, c.confidence_rule_version)
         is distinct from (v_label, v_disputed, v_rule_id);

  if v_old_label is distinct from v_label then
    perform public.write_audit('claim', p_claim_id, 'confidence',
      to_jsonb(v_old_label), to_jsonb(v_label), 'ui', 'recomputed from evidence (rule 9.1/9.2)');
  end if;
end;
$function$
;


-- ===========================================================================
-- 3. lead_gate (rule 9.12)
-- ===========================================================================
CREATE OR REPLACE FUNCTION public.lead_gate(p_account_id uuid, p_champion_id uuid, p_dock_claim_id uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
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
    and coalesce(c.confidence_override, c.confidence) = 'verified'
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
$function$
;


-- ===========================================================================
-- 4. create_champion (rule 9.8: a candidate needs a Verified proof fact)
-- ===========================================================================
CREATE OR REPLACE FUNCTION public.create_champion(p_person_id uuid, p_agency_account_id uuid, p_evidence_claim_id uuid, p_champion_role text DEFAULT NULL::text, p_buying_role text DEFAULT NULL::text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_c public.claim%rowtype;
  v_job uuid;
  v_id uuid;
begin
  perform public.require_permission('evidence.write');
  select * into v_c from public.claim where id = p_evidence_claim_id;
  if not found then
    raise exception 'proof fact not found' using errcode = 'P0002';
  end if;
  if v_c.claim_type not in ('person_role', 'appearance') or v_c.subject_person_id is distinct from p_person_id then
    raise exception 'the proof must be a fact about this person''s role or appearance' using errcode = 'P0001';
  end if;
  if coalesce(v_c.confidence_override, v_c.confidence) <> 'verified' then
    raise exception 'only a proven fact can make someone a candidate champion' using errcode = 'P0001', hint = 'not_confirmed';
  end if;
  if v_c.status = 'archived' then
    raise exception 'the proof fact is archived' using errcode = 'P0001';
  end if;

  select e.id into v_job from public.employment e
   where e.person_id = p_person_id and e.account_id = p_agency_account_id and e.end_date is null;

  insert into public.champion (person_id, agency_account_id, employment_id, champion_role, buying_role,
    evidence_claim_id, owner_user_id)
  values (p_person_id, p_agency_account_id, v_job, p_champion_role, p_buying_role,
    p_evidence_claim_id, (select auth.uid()))
  returning id into v_id;

  perform public.write_audit('champion', v_id, 'status', null, to_jsonb('candidate'::text), 'ui', null, null);
  return v_id;
end;
$function$
;


-- ===========================================================================
-- 5. v_dfr_account_profile (same columns, same order)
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
    and coalesce(c.confidence_override, c.confidence) = 'verified'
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
             and coalesce(dc.confidence_override, dc.confidence) = 'verified'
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
           and coalesce(dc.confidence_override, dc.confidence) = 'verified'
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
           and coalesce(pc.confidence_override, pc.confidence) = 'verified'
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
