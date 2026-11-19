-- S-local-88 (owner decision 19 Nov 2026, Tier 2 = option B; rule 9.7 v3). TS rule: src/modules/accounts/rules/fit-intent.ts
-- (`tierOf`).
--   * Tier 1 = Fit >= cut-off and Intent >= cut-off (unchanged).
--   * Tier 2 = Intent >= cut-off, or Fit >= cut-off and Intent > tier2IntentAboveWithFit (0). Rule A (S-local-56) let
--     Fit alone make Tier 2, so 2,896 agencies with no buying signal were Tier 2.
--   * Tier 3 = the rest.
--   * rule_version 'scoring' v2 = v1's weights + tier2IntentAboveWithFit 0 (a negative value is rule A); v1 is closed.
--   * save_account_score (same signature): reads the param from the rule version it is given; absent → 0, the TS
--     default that loadRuleParams merges in, so SQL and TS agree on every row. fit_override (S-local-79) is never
--     touched: a tier set by hand still wins in every reader (coalesce(fit_override, tier)).

update public.rule_version set valid_to = now()
 where rule = 'scoring' and program = 'dfr' and valid_to is null;

insert into public.rule_version (rule, program, version, params, reason)
select 'scoring', 'dfr', v.version + 1,
       v.params || jsonb_build_object('tier2IntentAboveWithFit', 0),
       'Owner, 19 Nov 2026 (S-local-88, rule 9.7 v3): Tier 2 = Intent at the cut-off, or Fit at the cut-off with Intent above 0 (option B). Weights unchanged.'
  from public.rule_version v
 where v.rule = 'scoring' and v.program = 'dfr'
 order by v.version desc
 limit 1;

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
  v_cut numeric;
  v_above numeric;
  v_tier smallint;
begin
  if not public.is_service_role() then
    perform public.require_permission('evidence.write');
  end if;
  if p_fit is null or p_fit not between 0 and 100 or p_intent is null or p_intent not between 0 and 100 then
    raise exception 'Fit and Intent are 0–100' using errcode = '22023';
  end if;
  select (params ->> 'tierCutoff')::numeric, coalesce((params ->> 'tier2IntentAboveWithFit')::numeric, 0)
    into v_cut, v_above
    from public.rule_version where id = p_rule_version_id and rule = 'scoring';
  if v_cut is null then
    raise exception 'unknown rule version' using errcode = '22023';
  end if;
  -- rule 9.7 v3 (parity: fit-intent.ts › tierOf)
  v_tier := case
    when p_fit >= v_cut and p_intent >= v_cut then 1
    when p_intent >= v_cut or (p_fit >= v_cut and p_intent > v_above) then 2
    else 3
  end;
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
  'S-local-56 + S-local-88 (rule 9.7 v3): saves Fit, Intent, the 0–100 score, the tier (1 = both at the cut-off; 2 = Intent at the cut-off, or Fit at the cut-off with Intent above tier2IntentAboveWithFit; 3 = the rest) and the breakdown; a tier change is audited; fit_override is never touched.';
