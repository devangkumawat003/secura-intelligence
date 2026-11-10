-- P9b fix: feed_run_begin kept the job_begin lock name ('feed:<feed id>') only
-- until it renamed the run's job to 'feed:<kind>', so a second start of the
-- same feed was not seen as already running. The run's job stays
-- 'feed:<feed id>' (feed_id carries the feed); skipped rows use the same name.
create or replace function public.feed_run_begin(p_feed_id uuid, p_stale_minutes integer default 60)
returns table (run_id uuid, outcome text)
language plpgsql
security definer
set search_path = ''
as $$
declare
  f public.feed%rowtype;
  v_lane_job text;
  v_id uuid;
  v_outcome text;
  v_job text := 'feed:' || p_feed_id::text;
begin
  if not public.is_service_role() then
    perform public.require_permission('collector.manage');
  end if;
  select * into f from public.feed where id = p_feed_id;
  if not found then
    raise exception 'feed not found' using errcode = 'P0002';
  end if;
  v_lane_job := 'feed_' || f.lane;
  if not f.enabled
     or exists (select 1 from public.job_switch s where s.job = 'feeds' and not s.enabled)
     or exists (select 1 from public.job_switch s where s.job = v_lane_job and not s.enabled) then
    insert into public.job_run (job, feed_id, status, finished_at, error, stop_reason, created_by)
    values (v_job, p_feed_id, 'skipped', now(), case when f.enabled then 'switched off (' || v_lane_job || ' or all feeds)' else 'this feed is switched off' end, 'switch_off', (select auth.uid()))
    returning id into v_id;
    return query select v_id, 'disabled'::text;
    return;
  end if;
  if f.cooldown_until is not null and f.cooldown_until > now() then
    insert into public.job_run (job, feed_id, status, finished_at, error, stop_reason, created_by)
    values (v_job, p_feed_id, 'skipped', now(), 'cooling down until ' || to_char(f.cooldown_until, 'YYYY-MM-DD HH24:MI'), 'cooldown', (select auth.uid()))
    returning id into v_id;
    return query select v_id, 'cooldown'::text;
    return;
  end if;
  select b.run_id, b.outcome into v_id, v_outcome from public.job_begin(v_job, p_stale_minutes) b;
  if v_outcome = 'already_running' then
    return query select null::uuid, 'already_running'::text;
    return;
  end if;
  update public.job_run set feed_id = p_feed_id where id = v_id;
  return query select v_id, 'started'::text;
end;
$$;
