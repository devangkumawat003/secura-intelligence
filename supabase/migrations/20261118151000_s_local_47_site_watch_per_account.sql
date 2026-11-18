-- S-local-47 (approved 17 Nov 2026 with the audit fix plan, owner decision 25): a web-search watch per account.
-- The P9b CHECK (kind = 'account_watch') = (account_id is not null) let only the news watch name its account,
-- so ensureSiteWatches failed with 23514 and the web lane never searched any account.
do $$
declare r record;
begin
  for r in
    select conname from pg_constraint
     where conrelid = 'public.feed'::regclass and contype = 'c'
       and pg_get_constraintdef(oid) ilike '%account_watch%' and pg_get_constraintdef(oid) ilike '%account_id IS NOT NULL%'
       and pg_get_constraintdef(oid) not ilike '%level%'
  loop
    execute format('alter table public.feed drop constraint %I', r.conname);
  end loop;
end;
$$;

alter table public.feed
  add constraint feed_account_watch_has_account check (kind <> 'account_watch' or account_id is not null),
  add constraint feed_account_only_on_watches check (account_id is null or kind in ('account_watch', 'site'));

create unique index if not exists feed_one_site_watch_per_account on public.feed (account_id) where kind = 'site';

-- create_feed: a 'site' feed for an account returns the existing one, as for 'account_watch'.
create or replace function public.create_feed(
  p_kind text,
  p_lane text,
  p_name text,
  p_account_id uuid default null,
  p_language text default null,
  p_country text default null,
  p_cadence_days integer default 7,
  p_budget_run integer default 20,
  p_budget_month integer default 400,
  p_enabled boolean default false,
  p_source_url text default null,
  p_note text default null,
  p_level text default null,
  p_applies_to jsonb default null,
  p_trust text default null,
  p_notify text default null,
  p_schedule text default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
  v_level text := coalesce(p_level, case when p_account_id is not null then 'account' when p_country is not null then 'country' else 'europe' end);
  v_schedule text := coalesce(p_schedule, 'inherit');
begin
  if not public.is_service_role() then
    perform public.require_permission('collector.manage');
  end if;
  if p_kind in ('account_watch', 'site') and p_account_id is not null then
    select id into v_id from public.feed where account_id = p_account_id and kind = p_kind;
    if v_id is not null then return v_id; end if;
  end if;
  insert into public.feed (kind, lane, name, account_id, language, country, cadence_days, budget_run, budget_month, enabled, source_url, note, created_by,
                           level, applies_to, trust, notify, schedule)
  values (p_kind, p_lane, p_name, p_account_id, p_language, upper(p_country),
          public.feed_schedule_cadence(v_schedule, coalesce(p_cadence_days, 7)),
          coalesce(p_budget_run, 20), coalesce(p_budget_month, 400), coalesce(p_enabled, false), p_source_url, p_note, (select auth.uid()),
          v_level,
          coalesce(p_applies_to, case when p_account_id is not null then jsonb_build_object('scope', 'account', 'account_id', p_account_id) else '{"scope":"all"}'::jsonb end),
          coalesce(p_trust, case when p_lane = 'register' then 'primary' else 'strong' end),
          coalesce(p_notify, 'accepted'),
          v_schedule)
  returning id into v_id;
  perform public.write_audit('feed', v_id, null, null,
    jsonb_build_object('kind', p_kind, 'lane', p_lane, 'name', p_name, 'account_id', p_account_id, 'enabled', p_enabled,
                       'level', v_level, 'trust', p_trust, 'notify', p_notify, 'schedule', v_schedule),
    case when public.is_service_role() then 'job' else 'ui' end, p_note, null);
  return v_id;
end;
$$;
revoke execute on function public.create_feed(text, text, text, uuid, text, text, integer, integer, integer, boolean, text, text, text, jsonb, text, text, text) from public, anon;
grant execute on function public.create_feed(text, text, text, uuid, text, text, integer, integer, integer, boolean, text, text, text, jsonb, text, text, text) to authenticated, service_role;

