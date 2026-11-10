-- Fix for 20261030140000 (found by the P6b DB tests):
-- 1. score_rule_version is a uuid column; the suggestion was cast to text (42804).
-- 2. A missing SCUBA part slipped past the check (jsonb_typeof(null) <> 'number' is null).
create or replace function public.save_scuba_suggestion(p_account_id uuid, p_breakdown jsonb, p_rule_version_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_part text;
  v_old_tier smallint;
  v_new public.account_dfr_profile%rowtype;
begin
  perform public.require_permission('evidence.write');
  foreach v_part in array array['scale', 'clarity', 'urgency', 'budget', 'authority'] loop
    if coalesce(jsonb_typeof(p_breakdown -> v_part -> 'value'), '') <> 'number'
       or (p_breakdown -> v_part ->> 'value')::integer not between 0 and 3 then
      raise exception 'SCUBA part % needs a value 0–3', v_part using errcode = '22023';
    end if;
  end loop;
  if not exists (select 1 from public.rule_version where id = p_rule_version_id and rule = 'score_weights') then
    raise exception 'unknown rule version' using errcode = '22023';
  end if;
  select tier into v_old_tier from public.account_dfr_profile where account_id = p_account_id for update;
  if not found then
    raise exception 'set the agency type first' using errcode = 'P0001', hint = 'no_profile';
  end if;
  update public.account_dfr_profile
     set score_breakdown = p_breakdown, score_rule_version = p_rule_version_id, scored_at = now()
   where account_id = p_account_id;
  perform public.scuba_recalc(p_account_id);
  select * into v_new from public.account_dfr_profile where account_id = p_account_id;
  if v_new.tier is distinct from v_old_tier then
    perform public.write_audit('account_dfr_profile', p_account_id, 'tier', to_jsonb(v_old_tier), to_jsonb(v_new.tier),
      'ui', 'SCUBA suggestion from facts', null);
  end if;
  return jsonb_build_object('score', v_new.score, 'tier', v_new.tier);
end;
$$;
