-- S-local-106b: reset_series_segments passed its reason in the source-item argument of write_audit (reason comes
-- first). Same function, arguments in the right order. The 106 file is corrected too, for a fresh database.
create or replace function public.reset_series_segments(p_series_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_old jsonb;
begin
  perform public.require_permission('evidence.write');
  select jsonb_build_object('segments', segments) into v_old from public.event_series where id = p_series_id for update;
  if v_old is null then
    raise exception 'event not found' using errcode = 'P0002';
  end if;
  update public.event_series set segments = null, updated_at = now() where id = p_series_id;
  perform public.write_audit('event_series', p_series_id, 'segments', v_old, jsonb_build_object('segments', null::text[]), 'ui', 'reset to the accounts present', null);
end;
$$;
revoke execute on function public.reset_series_segments(uuid) from public, anon;
grant execute on function public.reset_series_segments(uuid) to authenticated, service_role;
