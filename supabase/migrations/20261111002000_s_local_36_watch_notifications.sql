-- S-local-36 (approved by the owner 10 Nov 2026, docs/schema-changes.md; V7 plan docs/v7-build-plan.md, phase V7-3):
-- Watch and notifications. Owner module: admin.
--
-- account_watch: a person watches an account (Watch button on the account record).
-- notification: what the bell lists for one person (kind, ref = the app link, title, read_at). Written only by
--   write_notifications() (the nightly detect_changes job, after detect_account_changes): changes of watched
--   accounts (account_change), new Verified DJI docks and opened dock tenders (Priority rows of v_signal, rule
--   9.15) for every active person, and one review-backlog line a day. dedupe_key keeps each one to a single row.
-- RPCs watch_account / unwatch_account / mark_notifications_read: own rows only, audited. RLS: own rows only.

insert into public.role_permission (role, permission)
values ('member', 'account.watch'), ('approver', 'account.watch'), ('admin', 'account.watch')
on conflict do nothing;

create table public.account_watch (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.app_user (id),
  account_id uuid not null references public.account (id),
  created_at timestamptz not null default now(),
  unique (user_id, account_id)
);
comment on table public.account_watch is 'S-local-36: a person watches an account; detect_changes notifies them of its changes.';
create index account_watch_account_idx on public.account_watch (account_id);

create table public.notification (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.app_user (id),
  kind text not null check (kind in ('account_change', 'new_dock', 'tender_opened', 'review_backlog')),
  ref text not null check (ref like '/%' and length(ref) <= 300),
  title text not null check (length(trim(title)) between 1 and 300),
  dedupe_key text not null check (length(dedupe_key) between 1 and 300),
  created_at timestamptz not null default now(),
  read_at timestamptz,
  unique (user_id, dedupe_key)
);
comment on table public.notification is 'S-local-36: one line in a person''s notifications bell. ref is the app link it opens. Written by write_notifications() only.';
create index notification_unread_idx on public.notification (user_id, created_at desc) where read_at is null;
create index notification_user_idx on public.notification (user_id, created_at desc);

do $$
declare
  t text;
begin
  foreach t in array array['account_watch', 'notification'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon', t);
    execute format('revoke insert, update, delete, truncate on public.%I from authenticated', t);
    execute format('grant select on public.%I to authenticated', t);
    execute format('create policy %I on public.%I for select to authenticated using (user_id = (select auth.uid()))', t || '_own', t);
  end loop;
end;
$$;

create or replace function public.watch_account(p_account_id uuid)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
begin
  perform public.require_permission('account.watch');
  if not exists (select 1 from public.account where id = p_account_id) then
    raise exception 'account not found' using errcode = 'P0002';
  end if;
  insert into public.account_watch (user_id, account_id) values ((select auth.uid()), p_account_id)
  on conflict (user_id, account_id) do nothing
  returning id into v_id;
  if v_id is null then
    select id into v_id from public.account_watch where user_id = (select auth.uid()) and account_id = p_account_id;
  else
    perform public.write_audit('account_watch', v_id, null, null, jsonb_build_object('account_id', p_account_id), 'ui', null, null);
  end if;
  return v_id;
end;
$$;

create or replace function public.unwatch_account(p_account_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
begin
  perform public.require_permission('account.watch');
  delete from public.account_watch where user_id = (select auth.uid()) and account_id = p_account_id returning id into v_id;
  if v_id is not null then
    perform public.write_audit('account_watch', v_id, null, jsonb_build_object('account_id', p_account_id), null, 'ui', null, null);
  end if;
end;
$$;

-- Marks the caller's notifications read: the given ids, or all unread when p_ids is null.
create or replace function public.mark_notifications_read(p_ids uuid[] default null)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_n integer;
begin
  perform public.require_permission('account.watch');
  update public.notification
     set read_at = now()
   where user_id = (select auth.uid()) and read_at is null
     and (p_ids is null or id = any (p_ids));
  get diagnostics v_n = row_count;
  if v_n > 0 then
    perform public.write_audit('notification', (select auth.uid()), 'read_at', null, jsonb_build_object('marked', v_n), 'ui', null, null);
  end if;
  return v_n;
end;
$$;

-- The job's notification writer (service role or collector.manage). p_since = the last successful run.
create or replace function public.write_notifications(p_since timestamptz)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_total integer := 0;
  v_n integer;
  v_backlog integer;
begin
  if not public.is_service_role() then
    perform public.require_permission('collector.manage');
  end if;

  -- Watched accounts: every change of a derived value since the last run.
  insert into public.notification (user_id, kind, ref, title, dedupe_key)
  select w.user_id, 'account_change', '/accounts/' || c.account_id::text,
         left(case c.field
                when 'stage' then 'Stage moved: '
                when 'tier' then 'SCUBA tier changed: '
                when 'dock_evidence' then 'DJI dock evidence changed: '
                else 'Priority changed: '
              end || a.canonical_name, 300),
         'change:' || c.id::text
    from public.account_change c
    join public.account_watch w on w.account_id = c.account_id
    join public.account a on a.id = c.account_id
    join public.app_user u on u.id = w.user_id and u.active
   where c.at > coalesce(p_since, '-infinity'::timestamptz)
  on conflict (user_id, dedupe_key) do nothing;
  get diagnostics v_n = row_count;
  v_total := v_total + v_n;

  -- New Verified DJI docks and opened dock tenders (Priority signals, rule 9.15): everyone.
  insert into public.notification (user_id, kind, ref, title, dedupe_key)
  select u.id,
         case s.priority_rule when 'new_verified_dji_dock' then 'new_dock' else 'tender_opened' end,
         '/signals?signal=' || s.signal_key,
         left(case s.priority_rule when 'new_verified_dji_dock' then 'New dock: ' else 'Tender opened: ' end
              || coalesce(s.account_name, s.party_name, ''), 300),
         s.signal_key
    from public.v_signal s
    cross join public.app_user u
   where u.active and s.priority and s.priority_rule in ('new_verified_dji_dock', 'dock_tender_open')
  on conflict (user_id, dedupe_key) do nothing;
  get diagnostics v_n = row_count;
  v_total := v_total + v_n;

  -- One review-backlog line a day.
  select count(*) into v_backlog from public.research_answer where status = 'proposed';
  if v_backlog > 0 then
    insert into public.notification (user_id, kind, ref, title, dedupe_key)
    select u.id, 'review_backlog', '/review',
           to_char(v_backlog, 'FM999,999,999') || ' AI suggestions to review',
           'review_backlog:' || current_date::text
      from public.app_user u
     where u.active
    on conflict (user_id, dedupe_key) do nothing;
    get diagnostics v_n = row_count;
    v_total := v_total + v_n;
  end if;
  return v_total;
end;
$$;

do $$
declare
  f text;
begin
  foreach f in array array[
    'public.watch_account(uuid)',
    'public.unwatch_account(uuid)',
    'public.mark_notifications_read(uuid[])'
  ] loop
    execute format('revoke execute on function %s from public, anon', f);
    execute format('grant execute on function %s to authenticated, service_role', f);
  end loop;
end;
$$;
revoke execute on function public.write_notifications(timestamptz) from public, anon, authenticated;
grant execute on function public.write_notifications(timestamptz) to service_role;
