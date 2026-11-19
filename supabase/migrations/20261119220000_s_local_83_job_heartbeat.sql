-- S-local-83 (remediation plan Phase 6, P4, pre-approved 19 Nov 2026): a run whose worker is gone never blocks its job.
--
-- Why: the radar worker runs under launchd. Every restart (SIGTERM) left its in-flight runs 'running' (ai_extract above
-- all), and job_begin treated a running row as alive until p_stale_minutes (60) had passed since it started, so the
-- reading lane stood still for up to an hour after each restart.
--
-- What:
--   * job_run.heartbeat_at: the last sign of life of a running run. withJob (src/shared/jobs.ts) and the feed runner
--     beat it right after the start and every minute while the work runs.
--   * job_heartbeat(p_run_id): sets heartbeat_at = now() on a running run; false when the run is no longer running
--     (finished, or failed as stale by another process). Service role or collector.manage, like job_begin.
--   * job_begin v3 (new defaulted parameter p_dead_minutes, default 5): besides the old rule (started more than
--     p_stale_minutes ago), a running row that has beaten at least once and not for p_dead_minutes is failed as
--     'gave up: no heartbeat for N minutes (the worker stopped)'. Rows that never beat (callers not on withJob)
--     keep the old rule only, so nothing that does not beat is ever failed early.
--   * The worker also closes its own runs on SIGTERM / SIGINT (scripts/radar/worker.mts → finishActiveRuns).
-- job_finish is unchanged.

alter table public.job_run add column if not exists heartbeat_at timestamptz;
comment on column public.job_run.heartbeat_at is
  'S-local-83: last heartbeat of a running run (withJob, feed runner). A run that beat once and is silent for job_begin''s p_dead_minutes is failed as stale.';

create or replace function public.job_heartbeat(p_run_id uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_service_role() then
    perform public.require_permission('collector.manage');
  end if;
  update public.job_run set heartbeat_at = now() where id = p_run_id and status = 'running';
  return found;
end;
$$;

-- New signature (one more defaulted parameter): drop the old one so PostgREST sees one function.
drop function if exists public.job_begin(text, integer);

create function public.job_begin(p_job text, p_stale_minutes integer default 60, p_dead_minutes integer default 5)
returns table (run_id uuid, outcome text)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
begin
  if not public.is_service_role() then
    perform public.require_permission('collector.manage');
  end if;
  perform pg_advisory_xact_lock(hashtext('job:' || p_job));

  if exists (select 1 from public.job_switch s where s.job = p_job and not s.enabled) then
    insert into public.job_run (job, status, finished_at, error, created_by)
    values (p_job, 'skipped', now(), 'switched off', (select auth.uid()))
    returning id into v_id;
    return query select v_id, 'disabled'::text;
    return;
  end if;

  -- S-local-83: a run that beat and went silent belongs to a worker that is gone.
  update public.job_run
     set status = 'failed', finished_at = now(),
         error = format('gave up: no heartbeat for %s minutes (the worker stopped)', greatest(p_dead_minutes, 1))
   where job = p_job and status = 'running'
     and heartbeat_at is not null
     and heartbeat_at < now() - make_interval(mins => greatest(p_dead_minutes, 1));

  update public.job_run
     set status = 'failed', finished_at = now(),
         error = format('gave up: still running after %s minutes', p_stale_minutes)
   where job = p_job and status = 'running'
     and started_at < now() - make_interval(mins => greatest(p_stale_minutes, 1));

  if exists (select 1 from public.job_run r where r.job = p_job and r.status = 'running') then
    return query select null::uuid, 'already_running'::text;
    return;
  end if;

  insert into public.job_run (job, created_by) values (p_job, (select auth.uid())) returning id into v_id;
  return query select v_id, 'started'::text;
end;
$$;

revoke execute on function public.job_begin(text, integer, integer) from public, anon;
grant execute on function public.job_begin(text, integer, integer) to authenticated, service_role;
revoke execute on function public.job_heartbeat(uuid) from public, anon;
grant execute on function public.job_heartbeat(uuid) to authenticated, service_role;

-- Runs left 'running' by restarts before this change: close those older than 60 minutes now (job_begin would on the
-- next start anyway); younger ones are left for job_begin.
update public.job_run
   set status = 'failed', finished_at = now(), error = 'gave up: left running by a stopped worker (S-local-83 clean-up)'
 where status = 'running' and started_at < now() - interval '60 minutes';
