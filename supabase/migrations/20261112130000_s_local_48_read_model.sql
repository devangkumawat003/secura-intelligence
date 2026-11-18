-- S-local-48 (12 Nov 2026): precomputed signals and review counts (read model).
-- v_signal (9–13 s), v_account_timeline (8–13 s) and nav_counts() (2–13 s) were rebuilt on every request and hit
-- the 8 s statement timeout (Dashboard, Signals, sidebar). The rows are few; the cost is views stacked on views.
-- They are now materialized in the non-exposed `private` schema, refreshed by pg_cron, and read through
-- security-invoker views with the old names and columns, so no app query changes.
--
-- The logic stays in ONE place: the old views are renamed to *_live (Postgres keeps dependencies by id, so
-- v_signal_live still reads v_account_timeline_live). Future logic changes edit the *_live views, then run
-- `select public.refresh_read_model(true)`.
--
-- Research behind the shape (see docs/schema-changes.md S-local-48): materialized views can't carry RLS, so they
-- live outside the API schemas (Supabase lint 0016); views are security invoker (no lint 0010); PostgREST honours a
-- function's own statement_timeout; incremental maintenance (pg_ivm) can't handle UNION / LATERAL / window
-- functions / DISTINCT ON, so a full concurrent refresh it is.

set statement_timeout = '10min';

-- ---------------------------------------------------------------------------
-- 1. Keep today's logic under *_live names
-- ---------------------------------------------------------------------------
alter view public.v_account_timeline rename to v_account_timeline_live;
alter view public.v_signal rename to v_signal_live;
revoke all on public.v_account_timeline_live, public.v_signal_live from anon;

create or replace function public.nav_counts_live()
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select jsonb_build_object(
    'resolve', (select count(*) from public.v_resolve_queue),
    'signals', (select count(*) from public.v_signal_queue),
    'unread', (select count(*) from public.v_unread_pages),
    'came_back', (select count(*) from public.v_came_back),
    'review', (select coalesce(sum(open_answers), 0) from public.v_review_queue),
    'inbox', (select count(*) from public.v_review_queue)
             + (select count(*) from public.v_pending_names)
             + (select count(*) from public.page_triage t where not t.readable and t.status = 'to_read'),
    'tenders', (select count(*) from public.v_tender_list t
                 where t.lifecycle = 'open'
                   and t.deadline_at between now() and now() + interval '14 days'
                   and coalesce(t.bid_stage, 'undecided') in ('undecided', 'bid', 'preparing')
                   and coalesce(t.triage_status, 'to_read') <> 'dismissed'
                   and coalesce(t.word_sort, 'relevant') <> 'noise')
  );
$$;
revoke execute on function public.nav_counts_live() from public, anon;
grant execute on function public.nav_counts_live() to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- 2. Materialized views in a schema the API does not expose
-- ---------------------------------------------------------------------------
create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated, service_role;

-- rm_id: a row number only for REFRESH ... CONCURRENTLY (needs a unique index); the timeline has no proven natural key.
create materialized view private.mv_account_timeline as
  select row_number() over () as rm_id, t.* from public.v_account_timeline_live t
with no data;
create unique index mv_account_timeline_rm_id on private.mv_account_timeline (rm_id);
create index mv_account_timeline_account on private.mv_account_timeline (account_id, occurred_at desc);
create index mv_account_timeline_at on private.mv_account_timeline (occurred_at desc);

create materialized view private.mv_signal as
  select row_number() over () as rm_id, s.* from public.v_signal_live s
with no data;
create unique index mv_signal_rm_id on private.mv_signal (rm_id);
create index mv_signal_key on private.mv_signal (signal_key);
create index mv_signal_country_at on private.mv_signal (country_code, occurred_at desc);
create index mv_signal_priority_at on private.mv_signal (occurred_at desc) where priority;

create materialized view private.mv_nav_counts as
  select 1 as id, now() as refreshed_at, public.nav_counts_live() as counts
with no data;
create unique index mv_nav_counts_id on private.mv_nav_counts (id);

revoke all on private.mv_account_timeline, private.mv_signal, private.mv_nav_counts from public, anon;
grant select on private.mv_account_timeline, private.mv_signal, private.mv_nav_counts to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- 3. The old names: same columns, same read check as every source table (P3-6: authorize('evidence.write')),
--    plus the service role for the nightly jobs (write_notifications, detect-changes).
-- ---------------------------------------------------------------------------
create view public.v_account_timeline with (security_invoker = true) as
  select m.account_id, m.origin, m.kind, m.ref_id, m.occurred_at, m.title, m.status, m.source_item_id, m.detail
  from private.mv_account_timeline m
  where (select public.authorize('evidence.write')) or (select public.is_service_role());

create view public.v_signal with (security_invoker = true) as
  select m.signal_key, m.signal_type, m.occurred_at, m.account_id, m.account_name, m.party_name, m.country_code,
         m.agency_type, m.reviewed, m.review_state, m.source_kind, m.claim_id, m.register_record_id, m.source_item_id,
         m.quote, m.bid_id, m.bid_stage, m.title, m.detail, m.priority_rule, m.priority
  from private.mv_signal m
  where (select public.authorize('evidence.write')) or (select public.is_service_role());

revoke all on public.v_account_timeline, public.v_signal from anon;
grant select on public.v_account_timeline, public.v_signal to authenticated, service_role;

-- nav_counts(): the precomputed row (same keys as before, plus refreshed_at).
create or replace function public.nav_counts()
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select coalesce(
    (select m.counts || jsonb_build_object('refreshed_at', m.refreshed_at)
       from private.mv_nav_counts m
      where (select public.authorize('evidence.write')) or (select public.is_service_role())),
    '{}'::jsonb);
$$;

-- ---------------------------------------------------------------------------
-- 4. Refresh: one at a time, only when due, logged in job_run, with a kill switch
-- ---------------------------------------------------------------------------
-- "Changed since the last refresh" = any audit_log row since then (every write RPC writes one); no trigger, no hot row.
create index if not exists audit_log_at_idx on public.audit_log (at desc);

insert into public.job_switch (job, note)
values ('read_model', 'Every 20 s (pg_cron): rebuilds the precomputed Signals, account timeline and review counts when something changed (S-local-48)')
on conflict (job) do nothing;

create or replace function public.refresh_read_model(p_force boolean default false)
returns text
language plpgsql
security definer
set search_path = ''
set statement_timeout = '180s'
as $$
declare
  v_last timestamptz;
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

  if not p_force and v_last is not null and not (
       v_last < now() - interval '10 minutes'
    or (v_last < now() - interval '15 seconds'
        and exists (select 1 from public.audit_log a where a.at > v_last and a.actor_source = 'ui'))
    or (v_last < now() - interval '120 seconds'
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

-- First fill (a plain refresh: CONCURRENTLY needs a populated view).
refresh materialized view private.mv_account_timeline;
refresh materialized view private.mv_signal;
refresh materialized view private.mv_nav_counts;

-- ---------------------------------------------------------------------------
-- 5. Schedule (first pg_cron job in this project; HTTP jobs stay on Railway cron)
-- ---------------------------------------------------------------------------
create extension if not exists pg_cron with schema pg_catalog;
select cron.unschedule(j.jobid) from cron.job j where j.jobname = 'read-model';
select cron.schedule('read-model', '20 seconds', 'select public.refresh_read_model(false)');
