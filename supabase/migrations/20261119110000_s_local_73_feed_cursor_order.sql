-- S-local-73 (remediation plan Phase 4 items 1 and 2, owner pre-approved 19 Nov 2026).
--
-- 1. feed.read_from: the publish time a feed's next run reads from (collectors/rules/cursor.ts › nextReadFrom).
--    last_run_at stays the schedule clock; read_from is the data cursor. A failed run leaves it where it was, a run
--    stopped by a cap moves it only as far as it got, so nothing is skipped for good. Null (feeds before this change)
--    = read from last_run_at less the overlap, as before.
-- 2. feed_query.position: the row's place in the template (or the person's list) the last time the list was written.
--    The radar runs only the first N searches of an account (rule_version 'radar' › queryLimit); ordering by creation
--    time put a re-inserted template row (the 18 Nov plural change: "name" × drone × dock) last, out of the first N.
-- 3. enable_account_watches(): upkeep switches on the account watches the research agent created switched off, unless
--    a person chose off (latest person change = off, or a person created it off). TS twin: rules/radar.ts › upkeepMayEnable.

alter table public.feed add column if not exists read_from timestamptz;
comment on column public.feed.read_from is
  'S-local-73: publish time the next run reads from (collectors/rules/cursor.ts). Failed runs leave it; capped runs move it only as far as they got. Null = last_run_at less the overlap.';

alter table public.feed_query add column if not exists position integer;
comment on column public.feed_query.position is
  'S-local-73: place in the template or the person''s list when last written; runs use the first N in this order (nulls last, then created_at).';

-- set_feed_queries: same behaviour (20261112101000) plus position on every live row of the list, kept or new.
create or replace function public.set_feed_queries(p_feed_id uuid, p_queries jsonb, p_origin text default 'template')
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  q jsonb;
  i bigint;
  n integer := 0;
  v_query text;
begin
  if p_origin = 'manual' then
    perform public.require_permission('evidence.write');
  elsif not public.is_service_role() then
    perform public.require_permission('collector.manage');
  end if;
  if not exists (select 1 from public.feed where id = p_feed_id) then
    raise exception 'feed not found' using errcode = 'P0002';
  end if;
  if p_origin = 'manual' then
    update public.feed_query set retired_at = now() where feed_id = p_feed_id and retired_at is null;
  else
    update public.feed_query set retired_at = now()
     where feed_id = p_feed_id and retired_at is null and origin = 'template' and not locked
       and query not in (select x ->> 'query' from jsonb_array_elements(p_queries) x);
  end if;
  for q, i in select x, o from jsonb_array_elements(p_queries) with ordinality as t(x, o) loop
    v_query := trim(q ->> 'query');
    if coalesce(v_query, '') = '' then continue; end if;
    if p_origin = 'template' and exists (select 1 from public.feed_query fq where fq.feed_id = p_feed_id and fq.retired_at is null and fq.query = v_query) then
      -- Kept row: only its place in the template changes (no new row, no audit count).
      update public.feed_query set position = (i - 1)::integer
       where feed_id = p_feed_id and retired_at is null and query = v_query and position is distinct from (i - 1)::integer;
      continue;
    end if;
    insert into public.feed_query (feed_id, query, language, country, origin, locked, created_by, created_at, position)
    values (p_feed_id, v_query, q ->> 'language', upper(q ->> 'country'), p_origin, p_origin = 'manual', (select auth.uid()), clock_timestamp(), (i - 1)::integer);
    n := n + 1;
  end loop;
  perform public.write_audit('feed', p_feed_id, 'queries', null, jsonb_build_object('origin', p_origin, 'added', n),
    case when public.is_service_role() then 'job' else 'ui' end, null, null);
  return n;
end;
$$;

-- feed_run_finish: + p_read_from (null = unchanged). Same signature otherwise (20261112120000).
drop function if exists public.feed_run_finish(uuid, text, integer, integer, text, numeric, text, integer, timestamptz, timestamptz, timestamptz, text[], boolean);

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
  p_keep_due boolean default false,
  p_read_from timestamptz default null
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
           read_from = coalesce(p_read_from, read_from),
           strikes = coalesce(p_strikes, strikes),
           cooldown_until = case when p_strikes is null then cooldown_until else p_cooldown_until end,
           failing_since = case when p_strikes is null then failing_since else p_failing_since end,
           last_alert_at = case when p_strikes is null then last_alert_at else p_last_alert_at end,
           last_reasons = coalesce(p_last_reasons, last_reasons)
     where id = v_feed;
  end if;
end;
$$;

revoke execute on function public.feed_run_finish(uuid, text, integer, integer, text, numeric, text, integer, timestamptz, timestamptz, timestamptz, text[], boolean, timestamptz) from public, anon;
grant execute on function public.feed_run_finish(uuid, text, integer, integer, text, numeric, text, integer, timestamptz, timestamptz, timestamptz, text[], boolean, timestamptz) to authenticated, service_role;

-- Upkeep: switch on account watches no person chose off. Service role only (the radar worker's upkeep).
create or replace function public.enable_account_watches()
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
  n integer := 0;
begin
  if not public.is_service_role() then
    raise exception 'enable_account_watches is for the radar upkeep (service role) only' using errcode = '42501';
  end if;
  for v_id in
    select f.id
      from public.feed f
     where not f.enabled
       and f.account_id is not null
       and f.kind in ('account_watch', 'site')
       and f.schedule <> 'manual'
       -- A person's latest switch change is not "off".
       and coalesce((
             select (a.new_value)::text = 'true'
               from public.audit_log a
              where a.entity_table = 'feed' and a.entity_id = f.id and a.field = 'enabled' and a.actor_user_id is not null
              order by a.at desc
              limit 1
           ), true)
       -- No person created it switched off (with no later person change: covered above when there is one).
       and (exists (select 1 from public.audit_log a
                     where a.entity_table = 'feed' and a.entity_id = f.id and a.field = 'enabled' and a.actor_user_id is not null)
            or not exists (select 1 from public.audit_log a
                            where a.entity_table = 'feed' and a.entity_id = f.id and a.field is null and a.actor_user_id is not null
                              and coalesce(a.new_value ->> 'enabled', 'false') = 'false'))
     for update of f skip locked
  loop
    update public.feed set enabled = true where id = v_id;
    perform public.write_audit('feed', v_id, 'enabled', to_jsonb(false), to_jsonb(true), 'job',
      'Upkeep (owner decision 20, remediation plan Phase 4): every account watch runs on the radar schedule; no person switched this one off.', null);
    n := n + 1;
  end loop;
  return n;
end;
$$;
revoke execute on function public.enable_account_watches() from public, anon, authenticated;
grant execute on function public.enable_account_watches() to service_role;

notify pgrst, 'reload schema';
