-- Radar (owner decision 20, rule 9.16): a feed run stopped by our own search-provider quota (Google News block or
-- Firecrawl's per-minute limit, every caller refused) keeps the feed due. Before, every finished run set
-- last_run_at = now(), so one quota hit on a 14-day account cost it two weeks of searching (found 12 Nov 2026).
-- p_keep_due = true logs the run as usual but leaves last_run_at unchanged; the runner sets it only for provider
-- limits (collectors/server/runner.ts › isProviderLimit). Every other run behaves exactly as before.
-- The signature changes, so the old function is dropped (an overload with defaults would be ambiguous).

drop function if exists public.feed_run_finish(uuid, text, integer, integer, text, numeric, text, integer, timestamptz, timestamptz, timestamptz, text[]);

create function public.feed_run_finish(
  p_run_id uuid,
  p_status text,
  p_rows_in integer default null,
  p_rows_out integer default null,
  p_error text default null,
  p_cost_usd numeric default null,
  p_stop_reason text default null,
  p_strikes integer default null,
  p_cooldown_until timestamptz default null,
  p_failing_since timestamptz default null,
  p_last_alert_at timestamptz default null,
  p_last_reasons text[] default null,
  p_keep_due boolean default false
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_feed uuid;
begin
  if not public.is_service_role() then
    perform public.require_permission('collector.manage');
  end if;
  perform public.job_finish(p_run_id, p_status, p_rows_in, p_rows_out, p_error);
  update public.job_run set cost_usd = p_cost_usd, stop_reason = p_stop_reason where id = p_run_id returning feed_id into v_feed;
  if v_feed is not null then
    update public.feed
       set last_run_at = case when coalesce(p_keep_due, false) then last_run_at else now() end,
           strikes = coalesce(p_strikes, strikes),
           cooldown_until = case when p_strikes is null then cooldown_until else p_cooldown_until end,
           failing_since = case when p_strikes is null then failing_since else p_failing_since end,
           last_alert_at = case when p_strikes is null then last_alert_at else p_last_alert_at end,
           last_reasons = coalesce(p_last_reasons, last_reasons)
     where id = v_feed;
  end if;
end;
$$;

revoke execute on function public.feed_run_finish(uuid, text, integer, integer, text, numeric, text, integer, timestamptz, timestamptz, timestamptz, text[], boolean) from public, anon;
grant execute on function public.feed_run_finish(uuid, text, integer, integer, text, numeric, text, integer, timestamptz, timestamptz, timestamptz, text[], boolean) to authenticated, service_role;
