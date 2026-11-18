-- S-local-45: set_stage_scope — what a stage fact is about (dock / DFR programme, or drones in general).
-- Code (p_by_hand = false: the backfill and Accept, from the quote's words) never overwrites a person's choice
-- (locked field 'scope', or a hand-locked value). A person's choice (p_by_hand = true) locks 'scope'
-- and shows "Set by hand". Audited as field 'stage_scope' (actor source 'job' or 'ui').
create or replace function public.set_stage_scope(
  p_claim_id uuid,
  p_scope text,
  p_by_hand boolean,
  p_reason text
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_c public.claim%rowtype;
begin
  perform public.require_permission('evidence.write');
  if p_scope not in ('dock', 'drones') then
    raise exception 'scope must be dock or drones' using errcode = '22023';
  end if;
  if coalesce(trim(p_reason), '') = '' then
    raise exception 'say why you changed it' using errcode = 'P0001';
  end if;
  select * into v_c from public.claim where id = p_claim_id for update;
  if not found then
    raise exception 'fact not found' using errcode = 'P0002';
  end if;
  if v_c.claim_type <> 'stage' then
    raise exception 'only a stage fact has a scope' using errcode = '22023';
  end if;
  if not p_by_hand and ('scope' = any (v_c.locked_fields) or 'value' = any (v_c.locked_fields)) then
    return false; -- a person decided; code never re-decides
  end if;
  if (v_c.value ->> 'scope') is not distinct from p_scope and (not p_by_hand or 'scope' = any (v_c.locked_fields)) then
    return false;
  end if;
  update public.claim
     set value = coalesce(value, '{}'::jsonb) || jsonb_build_object('scope', p_scope),
         locked_fields = case when p_by_hand and not ('scope' = any (locked_fields)) then array_append(locked_fields, 'scope') else locked_fields end
   where id = p_claim_id;
  perform public.write_audit('claim', p_claim_id, 'stage_scope',
    jsonb_build_object('scope', v_c.value ->> 'scope'),
    jsonb_build_object('scope', p_scope),
    case when p_by_hand then 'ui' else 'job' end, trim(p_reason), null);
  return true;
end;
$$;
revoke all on function public.set_stage_scope(uuid, text, boolean, text) from public, anon;
grant execute on function public.set_stage_scope(uuid, text, boolean, text) to authenticated;
