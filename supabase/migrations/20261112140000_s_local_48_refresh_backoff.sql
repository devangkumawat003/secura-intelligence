-- S-local-48 follow-up (12 Nov 2026): back off in proportion to the last build.
-- With a fixed 15 s gap, a burst of writes (DB tests, an import) kept the read model rebuilding back to back, and a
-- build under load takes 20 s – 2 min instead of ~5 s, which slowed everything else. Now the gap after a build is at
-- least twice (a person's change) or four times (any other change) the last build's duration, so rebuilding uses at
-- most about a third of the time even under load. Nothing changed → still every 10 minutes.
create or replace function public.refresh_read_model(p_force boolean default false)
returns text
language plpgsql
security definer
set search_path = ''
set statement_timeout = '180s'
as $$
declare
  v_last timestamptz;
  v_took interval;
  v_started timestamptz := clock_timestamp();
  v_rows integer;
begin
  -- pg_cron runs as the database owner (no JWT); the app and jobs need an active user or the service role.
  if session_user not in ('postgres', 'supabase_admin')
     and not public.is_service_role()
     and not public.authorize('evidence.write') then
    raise exception 'Not allowed: evidence.write' using errcode = '42501';
  end if;

  if exists (select 1 from public.job_switch s where s.job = 'read_model' and not s.enabled) then
    return 'disabled';
  end if;

  select m.refreshed_at into v_last from private.mv_nav_counts m;
  select coalesce(r.finished_at - r.started_at, interval '5 seconds') into v_took
    from public.job_run r
   where r.job = 'read_model' and r.status = 'succeeded'
   order by r.started_at desc
   limit 1;
  v_took := coalesce(v_took, interval '5 seconds');

  if not p_force and v_last is not null and not (
       v_last < now() - interval '10 minutes'
    or (v_last < now() - greatest(interval '30 seconds', v_took * 2)
        and exists (select 1 from public.audit_log a where a.at > v_last and a.actor_source = 'ui'))
    or (v_last < now() - greatest(interval '3 minutes', v_took * 4)
        and exists (select 1 from public.audit_log a where a.at > v_last))
  ) then
    return 'not_due';
  end if;

  if not pg_try_advisory_xact_lock(hashtext('job:read_model')) then
    return 'running';
  end if;

  begin
    refresh materialized view concurrently private.mv_account_timeline;
    refresh materialized view concurrently private.mv_signal;
    refresh materialized view concurrently private.mv_nav_counts;
    select count(*) into v_rows from private.mv_signal;
    insert into public.job_run (job, status, started_at, finished_at, rows_out, created_by)
    values ('read_model', 'succeeded', v_started, clock_timestamp(), v_rows, (select auth.uid()));
    return 'refreshed';
  exception when others then
    -- The previous rows stay; the failure is logged and the next tick tries again.
    insert into public.job_run (job, status, started_at, finished_at, error, created_by)
    values ('read_model', 'failed', v_started, clock_timestamp(), sqlerrm, (select auth.uid()));
    return 'failed';
  end;
end;
$$;
revoke execute on function public.refresh_read_model(boolean) from public, anon;
grant execute on function public.refresh_read_model(boolean) to authenticated, service_role;
