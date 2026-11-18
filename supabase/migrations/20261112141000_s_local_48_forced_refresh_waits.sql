-- S-local-48 follow-up (12 Nov 2026): a forced refresh waits for a running one, then rebuilds.
-- Before, refresh_read_model(true) returned 'running' when the cron was mid-build, so the nightly job could read rows
-- from before its own changes (write_notifications after detect_account_changes). Only the forced path waits; cron
-- ticks still skip ('running').
do $$
declare
  d text := pg_get_functiondef('public.refresh_read_model(boolean)'::regprocedure);
begin
  d := replace(d,
    'if not pg_try_advisory_xact_lock(hashtext(''job:read_model'')) then',
    'if p_force then
    perform pg_advisory_xact_lock(hashtext(''job:read_model''));
  elsif not pg_try_advisory_xact_lock(hashtext(''job:read_model'')) then');
  if position('perform pg_advisory_xact_lock' in d) = 0 then
    raise exception 'refresh_read_model: lock line not found';
  end if;
  execute d;
end;
$$;
