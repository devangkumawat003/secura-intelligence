-- S-local-56 (owner decision 25, 17 Nov 2026; approved with the audit fix plan, tier rule A confirmed by the owner
-- after the dry run): Fit + Intent replaces SCUBA (rule 9.7 v2). TS rule: src/modules/accounts/rules/fit-intent.ts.
--   * account_dfr_profile gains fit_score and intent_score (0–100); score = round((fit + intent) / 2) for sorting
--     (its CHECK widens from 0–15 to 0–100); tier = 1 (both ≥ cut-off), 2 (either), 3 (neither);
--     score_breakdown holds the items (part, key, points, reason, claimId).
--   * save_account_score is the one write path (a person's client, the Auto-accept user or the service role for the
--     nightly job); a tier change is audited.
--   * rule_version 'scoring' holds the weights; 'score_weights' and 'tier_cutoffs' are closed.
--   * The SCUBA functions save_scuba_suggestion, set_scuba_part and scuba_recalc are dropped. scuba_manual stays as
--     an unused column (empty everywhere, 17 Nov 2026) so the account profile view is unchanged.

alter table public.account_dfr_profile
  add column if not exists fit_score smallint check (fit_score between 0 and 100),
  add column if not exists intent_score smallint check (intent_score between 0 and 100);

do $$
declare r record;
begin
  for r in
    select conname from pg_constraint
     where conrelid = 'public.account_dfr_profile'::regclass and contype = 'c'
       and pg_get_constraintdef(oid) ilike '%score%' and pg_get_constraintdef(oid) ilike '%15%'
       and pg_get_constraintdef(oid) not ilike '%fit_score%' and pg_get_constraintdef(oid) not ilike '%intent_score%'
  loop
    execute format('alter table public.account_dfr_profile drop constraint %I', r.conname);
  end loop;
end;
$$;
alter table public.account_dfr_profile add constraint account_dfr_profile_score_0_100 check (score between 0 and 100);

-- rule name 'scoring' (the S-local-53 pattern)
do $$
declare
  v_def text;
  v_vals text[];
begin
  select pg_get_constraintdef(oid) into v_def from pg_constraint where conname = 'rule_version_rule_check' and conrelid = 'public.rule_version'::regclass;
  if v_def like '%{%' then
    v_vals := string_to_array(substring(v_def from '\{([^}]*)\}'), ',');
  else
    select array_agg(m[1]) into v_vals from regexp_matches(v_def, '''([a-z_]+)''', 'g') as m;
  end if;
  if v_vals is null or array_length(v_vals, 1) < 10 then
    raise exception 'could not read rule_version_rule_check: %', v_def;
  end if;
  if not ('scoring' = any (v_vals)) then
    v_vals := array_append(v_vals, 'scoring'::text);
    execute 'alter table public.rule_version drop constraint rule_version_rule_check';
    execute format('alter table public.rule_version add constraint rule_version_rule_check check (rule = any (%L::text[]))', v_vals);
  end if;
end;
$$;

update public.rule_version set valid_to = now() where rule in ('score_weights', 'tier_cutoffs') and valid_to is null;

insert into public.rule_version (rule, program, version, params, reason)
values ('scoring', 'dfr', 1, jsonb_build_object(
  'segmentPoints', jsonb_build_object(
    'police_local', 35, 'police_national', 35, 'ministry_of_interior', 35, 'fire', 35, 'search_and_rescue', 35, 'ems', 35,
    'border_guard', 35, 'coast_guard', 35,
    'emergency_management', 25, 'port_authority', 25, 'airport_operator', 25, 'campus_public_safety', 25,
    'corrections', 20, 'customs', 20, 'military_police', 20, 'ministry_of_defence', 20,
    'municipality', 15, 'regional_government', 15, 'environment_agency', 15, 'forestry', 15),
  'levelPoints', jsonb_build_object('national', 20, 'regional', 14, 'local', 8, 'unit', 4),
  'countryPoints', jsonb_build_object('high', 20, 'medium', 12, 'low', 5),
  'programmePoints', jsonb_build_object('verified', 25, 'likely', 15, 'single_weak_source', 5, 'sources_disagree', 0),
  'signalPoints', jsonb_build_object('djiDock', 40, 'unknownDock', 20, 'otherDock', 15, 'dockTender', 25, 'droneTender', 15,
    'pilotOrProcurement', 20, 'expanded', 15, 'intent', 10, 'deployed', 10, 'grant', 10, 'waiver', 10, 'contact', 5),
  'confidenceFactor', jsonb_build_object('verified', 1, 'likely', 0.6, 'single_weak_source', 0.3, 'sources_disagree', 0),
  'recency', jsonb_build_array(jsonb_build_object('withinMonths', 6, 'factor', 1), jsonb_build_object('withinMonths', 12, 'factor', 0.6),
    jsonb_build_object('withinMonths', 24, 'factor', 0.3)),
  'olderFactor', 0.1,
  'tierCutoff', 60),
  'Owner, 17 Nov 2026 (decision 25): Fit + Intent replaces SCUBA; Tier 2 = Fit or Intent at the cut-off (rule A, chosen after the dry run)');

drop function if exists public.save_scuba_suggestion(uuid, jsonb, uuid);
drop function if exists public.set_scuba_part(uuid, text, smallint, text);
drop function if exists public.set_scuba_part(uuid, text, integer, text);
drop function if exists public.scuba_recalc(uuid);

create or replace function public.save_account_score(
  p_account_id uuid,
  p_fit smallint,
  p_intent smallint,
  p_breakdown jsonb,
  p_rule_version_id uuid
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_old smallint;
  v_cut integer;
  v_tier smallint;
begin
  if not public.is_service_role() then
    perform public.require_permission('evidence.write');
  end if;
  if p_fit is null or p_fit not between 0 and 100 or p_intent is null or p_intent not between 0 and 100 then
    raise exception 'Fit and Intent are 0–100' using errcode = '22023';
  end if;
  select (params ->> 'tierCutoff')::integer into v_cut from public.rule_version where id = p_rule_version_id and rule = 'scoring';
  if v_cut is null then
    raise exception 'unknown rule version' using errcode = '22023';
  end if;
  v_tier := case when p_fit >= v_cut and p_intent >= v_cut then 1 when p_fit >= v_cut or p_intent >= v_cut then 2 else 3 end;
  select tier into v_old from public.account_dfr_profile where account_id = p_account_id for update;
  if not found then
    raise exception 'set the agency type first' using errcode = 'P0001', hint = 'no_profile';
  end if;
  update public.account_dfr_profile
     set fit_score = p_fit, intent_score = p_intent, score = round((p_fit + p_intent) / 2.0)::smallint, tier = v_tier,
         score_breakdown = p_breakdown, score_rule_version = p_rule_version_id, scored_at = now()
   where account_id = p_account_id;
  if v_tier is distinct from v_old then
    perform public.write_audit('account_dfr_profile', p_account_id, 'tier', to_jsonb(v_old), to_jsonb(v_tier),
      case when public.is_service_role() then 'job' else 'ui' end, 'Fit + Intent from facts', null);
  end if;
  return jsonb_build_object('score', round((p_fit + p_intent) / 2.0), 'tier', v_tier);
end;
$$;
revoke execute on function public.save_account_score(uuid, smallint, smallint, jsonb, uuid) from public, anon;
grant execute on function public.save_account_score(uuid, smallint, smallint, jsonb, uuid) to authenticated, service_role;

comment on function public.save_account_score(uuid, smallint, smallint, jsonb, uuid) is
  'S-local-56 (rule 9.7 v2, owner decision 25): saves Fit, Intent, the 0–100 score, the tier and the breakdown; a tier change is audited.';
