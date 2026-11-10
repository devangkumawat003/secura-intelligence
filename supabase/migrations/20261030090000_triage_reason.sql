-- P5b (To do inbox): triage can carry a reason (e.g. "Not relevant" archives a
-- fact with why). Same behaviour otherwise; the old signature is replaced.
drop function if exists public.update_claim_triage(uuid, uuid, text, date, text);

create or replace function public.update_claim_triage(
  p_claim_id uuid,
  p_owner_user_id uuid default null,
  p_next_action text default null,
  p_due_date date default null,
  p_status text default null,
  p_reason text default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_old jsonb;
begin
  perform public.require_permission('evidence.write');
  if p_status is not null and p_status not in ('new', 'reviewed', 'archived') then
    raise exception 'unknown status %', p_status using errcode = '22023';
  end if;
  select jsonb_build_object('owner', c.owner_user_id, 'next_action', c.next_action, 'due_date', c.due_date, 'status', c.status)
    into v_old from public.claim c where c.id = p_claim_id for update;
  if v_old is null then
    raise exception 'claim not found' using errcode = 'P0002';
  end if;

  update public.claim
     set owner_user_id = p_owner_user_id,
         next_action = nullif(trim(p_next_action), ''),
         due_date = p_due_date,
         status = coalesce(p_status, status)
   where id = p_claim_id;

  perform public.write_audit('claim', p_claim_id, 'triage', v_old,
    jsonb_build_object('owner', p_owner_user_id, 'next_action', p_next_action, 'due_date', p_due_date, 'status', p_status),
    'ui', p_reason, null);
end;
$$;

revoke execute on function public.update_claim_triage(uuid, uuid, text, date, text, text) from public, anon;
grant execute on function public.update_claim_triage(uuid, uuid, text, date, text, text) to authenticated, service_role;
