-- S-local-40 (approved by the owner 10 Nov 2026, docs/schema-changes.md; V7 plan docs/v7-build-plan.md, phase V7-7):
-- Sources tree and member invites. The market_report part of S-local-40 was applied with V7-5
-- (20261110190000_s_local_31_32_markets.sql). Owner modules: collectors (feed, v_source_tree), admin (app_user_invite).
--
-- feed gains:
--   level      europe | country | account   (where the source sits in Settings › Research sources)
--   applies_to jsonb object: {"scope":"all"} | {"scope":"agency_types","types":[…]} | {"scope":"account","account_id":…}
--   trust      primary | strong | weak       (the tier the feed's pages are saved with; was hard-coded in the runner)
--   notify     accepted | every_page | never
--   schedule   inherit | daily | weekly | monthly | manual (manual = never picked by the scheduler; inherit keeps cadence_days)
-- Backfill from what feeds already say: account_id → account level, country → country level, else europe;
-- register lane → primary trust, else strong (the runner's rule until now); cadence 1 → daily; the Ask discovery
-- and Researcher chat feeds (never scheduled) → manual; everything else inherit (keeps its cadence_days).
-- create_feed / set_feed_settings take the new fields (extended in place, no parallel RPCs).
-- v_source_tree: one row per level (Europe, each country) and one per feed, with pages read, pages with facts,
--   last run and status.
-- app_user_invite: an admin invites an email with a role; the first Google sign-in with that email gets the role
--   (handle_new_auth_user). RPCs invite_member / cancel_invite need user.manage (admin) and write audit_log.

-- ---------------------------------------------------------------------------
-- feed: level, applies_to, trust, notify, schedule
-- ---------------------------------------------------------------------------
alter table public.feed
  add column level text,
  add column applies_to jsonb not null default '{"scope":"all"}'::jsonb,
  add column trust text,
  add column notify text not null default 'accepted',
  add column schedule text not null default 'inherit';

update public.feed set
  level = case when account_id is not null then 'account' when country is not null then 'country' else 'europe' end,
  applies_to = case when account_id is not null then jsonb_build_object('scope', 'account', 'account_id', account_id) else '{"scope":"all"}'::jsonb end,
  trust = case when lane = 'register' then 'primary' else 'strong' end,
  schedule = case
    when coalesce(source_url, '') like 'discovery:%' or coalesce(source_url, '') like 'researcher:%' then 'manual'
    when cadence_days = 1 then 'daily'
    else 'inherit'
  end;

alter table public.feed
  alter column level set not null,
  alter column trust set not null,
  alter column trust set default 'strong',
  add constraint feed_level_check check (level in ('europe', 'country', 'account')),
  add constraint feed_level_shape_check check (
    (level = 'account') = (account_id is not null)
    and (level <> 'country' or country is not null)
  ),
  add constraint feed_applies_to_check check (jsonb_typeof(applies_to) = 'object' and applies_to ->> 'scope' in ('all', 'agency_types', 'account')),
  add constraint feed_trust_check check (trust in ('primary', 'strong', 'weak')),
  add constraint feed_notify_check check (notify in ('accepted', 'every_page', 'never')),
  add constraint feed_schedule_check check (schedule in ('inherit', 'daily', 'weekly', 'monthly', 'manual'));

comment on column public.feed.level is 'S-local-40: where the source sits in the sources tree (europe, country, account).';
comment on column public.feed.applies_to is 'S-local-40: which accounts the source is for: {"scope":"all"|"agency_types"|"account", "types":[…], "account_id":…}.';
comment on column public.feed.trust is 'S-local-40: the source tier its pages are saved with (primary, strong, weak).';
comment on column public.feed.notify is 'S-local-40: notify when a fact from it is accepted, on every new page, or never.';
comment on column public.feed.schedule is 'S-local-40: inherit (keeps cadence_days), daily, weekly, monthly, or manual (never scheduled).';

-- Cadence for a schedule word (inherit/manual keep the current cadence).
create or replace function public.feed_schedule_cadence(p_schedule text, p_current integer)
returns integer
language sql
immutable
set search_path = ''
as $$
  select case p_schedule when 'daily' then 1 when 'weekly' then 7 when 'monthly' then 30 else p_current end;
$$;

-- create_feed: extended with level, applies_to, trust, notify, schedule (all optional; derived when left out).
drop function if exists public.create_feed(text, text, text, uuid, text, text, integer, integer, integer, boolean, text, text);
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
  if p_kind = 'account_watch' then
    select id into v_id from public.feed where account_id = p_account_id and kind = 'account_watch';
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

-- set_feed_settings: extended with schedule, trust, notify, applies_to (null = unchanged).
drop function if exists public.set_feed_settings(uuid, integer, integer, integer, text);
create or replace function public.set_feed_settings(
  p_feed_id uuid,
  p_cadence_days integer default null,
  p_budget_run integer default null,
  p_budget_month integer default null,
  p_reason text default null,
  p_schedule text default null,
  p_trust text default null,
  p_notify text default null,
  p_applies_to jsonb default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.require_permission('collector.manage');
  update public.feed set
    schedule = coalesce(p_schedule, schedule),
    cadence_days = case when p_schedule is not null then public.feed_schedule_cadence(p_schedule, coalesce(p_cadence_days, cadence_days)) else coalesce(p_cadence_days, cadence_days) end,
    budget_run = coalesce(p_budget_run, budget_run),
    budget_month = coalesce(p_budget_month, budget_month),
    trust = coalesce(p_trust, trust),
    notify = coalesce(p_notify, notify),
    applies_to = coalesce(p_applies_to, applies_to)
   where id = p_feed_id;
  if not found then
    raise exception 'feed not found' using errcode = 'P0002';
  end if;
  perform public.write_audit('feed', p_feed_id, 'settings', null,
    jsonb_strip_nulls(jsonb_build_object('cadence_days', p_cadence_days, 'budget_run', p_budget_run, 'budget_month', p_budget_month,
                                         'schedule', p_schedule, 'trust', p_trust, 'notify', p_notify, 'applies_to', p_applies_to)),
    'ui', p_reason, null);
end;
$$;
revoke execute on function public.set_feed_settings(uuid, integer, integer, integer, text, text, text, text, jsonb) from public, anon;
grant execute on function public.set_feed_settings(uuid, integer, integer, integer, text, text, text, text, jsonb) to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- v_source_tree: level rows (Europe, each country) and feed rows under them
-- ---------------------------------------------------------------------------
create or replace view public.v_source_tree
with (security_invoker = true) as
with hits as (
  select h.feed_id,
         count(*) as pages_read,
         count(*) filter (where exists (select 1 from public.claim_evidence ce where ce.source_item_id = h.source_item_id)) as pages_with_facts
    from public.feed_hit h
   group by h.feed_id
),
feeds as (
  select f.id as feed_id,
         f.level,
         case when f.level = 'europe' then null else f.country end as country,
         f.name, f.kind, f.lane, f.schedule, f.cadence_days, f.trust, f.notify, f.applies_to, f.enabled,
         f.account_id, f.source_url, f.last_run_at,
         case
           when not f.enabled then 'off'
           when f.cooldown_until is not null and f.cooldown_until > now() then 'cooling_down'
           when f.failing_since is not null then 'failing'
           else 'on'
         end as status,
         coalesce(h.pages_read, 0) as pages_read,
         coalesce(h.pages_with_facts, 0) as pages_with_facts
    from public.feed f
    left join hits h on h.feed_id = f.id
)
select 'level'::text as row_kind,
       case when country is null then 'europe' else 'country' end as level,
       country,
       null::uuid as feed_id,
       null::text as name, null::text as kind, null::text as lane, null::text as schedule, null::integer as cadence_days,
       null::text as trust, null::text as notify, null::jsonb as applies_to, null::boolean as enabled,
       null::uuid as account_id, null::text as source_url,
       max(last_run_at) as last_run_at,
       case when bool_or(enabled) then 'on' else 'off' end as status,
       sum(pages_read)::bigint as pages_read,
       sum(pages_with_facts)::bigint as pages_with_facts,
       count(*)::bigint as sources
  from feeds
 group by country
union all
select 'level', 'europe', null, null, null, null, null, null, null, null, null, null, null, null, null, null, 'off', 0, 0, 0
 where not exists (select 1 from public.feed where level = 'europe')
union all
select 'feed', level, country, feed_id, name, kind, lane, schedule, cadence_days, trust, notify, applies_to, enabled,
       account_id, source_url, last_run_at, status, pages_read, pages_with_facts, 1
  from feeds;

comment on view public.v_source_tree is 'S-local-40: Settings › Research sources. Level rows (Europe, one per country) and the feeds under them, with pages read, pages with facts, last run and status.';
revoke all on public.v_source_tree from anon;
grant select on public.v_source_tree to authenticated;

-- ---------------------------------------------------------------------------
-- app_user_invite
-- ---------------------------------------------------------------------------
create table public.app_user_invite (
  id uuid primary key default gen_random_uuid(),
  email text not null check (email = lower(btrim(email)) and email ~ '^[^@[:space:]]+@[^@[:space:]]+$'),
  role text not null check (role in ('member', 'approver', 'admin')),
  invited_by uuid not null references public.app_user (id),
  created_at timestamptz not null default now(),
  accepted_at timestamptz,
  accepted_user_id uuid references public.app_user (id),
  cancelled_at timestamptz,
  cancelled_by uuid references public.app_user (id),
  check (accepted_at is null or cancelled_at is null)
);
comment on table public.app_user_invite is 'S-local-40: an admin invites an email with a role; the first Google sign-in with that email gets the role.';
create unique index app_user_invite_open_email_key on public.app_user_invite (email) where accepted_at is null and cancelled_at is null;

alter table public.app_user_invite enable row level security;
revoke all on public.app_user_invite from anon;
revoke insert, update, delete, truncate on public.app_user_invite from authenticated;
grant select on public.app_user_invite to authenticated;
create policy app_user_invite_read on public.app_user_invite for select to authenticated using ((select public.authorize('user.manage')));

create or replace function public.invite_member(p_email text, p_role text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_email text := lower(btrim(p_email));
  v_id uuid;
begin
  perform public.require_permission('user.manage');
  if p_role not in ('member', 'approver', 'admin') then
    raise exception 'Unknown role %', p_role using errcode = '22023';
  end if;
  if v_email !~ '^[^@[:space:]]+@[^@[:space:]]+$' then
    raise exception 'That is not an email address.' using errcode = '22023';
  end if;
  if split_part(v_email, '@', 2) <> public.allowed_email_domain() then
    raise exception 'Only @% addresses can sign in.', public.allowed_email_domain() using errcode = '22023';
  end if;
  if exists (select 1 from public.app_user where lower(email) = v_email) then
    raise exception 'This person is already a member.' using errcode = 'P0001';
  end if;
  if exists (select 1 from public.app_user_invite where email = v_email and accepted_at is null and cancelled_at is null) then
    raise exception 'This email already has an open invite.' using errcode = 'P0001';
  end if;
  insert into public.app_user_invite (email, role, invited_by) values (v_email, p_role, (select auth.uid()))
  returning id into v_id;
  perform public.write_audit('app_user_invite', v_id, null, null, jsonb_build_object('email', v_email, 'role', p_role), 'ui', null, null);
  return v_id;
end;
$$;
revoke execute on function public.invite_member(text, text) from public, anon;
grant execute on function public.invite_member(text, text) to authenticated;

create or replace function public.cancel_invite(p_invite_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.require_permission('user.manage');
  update public.app_user_invite set cancelled_at = now(), cancelled_by = (select auth.uid())
   where id = p_invite_id and accepted_at is null and cancelled_at is null;
  if not found then
    raise exception 'invite not found or already used' using errcode = 'P0002';
  end if;
  perform public.write_audit('app_user_invite', p_invite_id, 'cancelled_at', null, to_jsonb(now()), 'ui', null, null);
end;
$$;
revoke execute on function public.cancel_invite(uuid) from public, anon;
grant execute on function public.cancel_invite(uuid) to authenticated;

-- First sign-in: the very first user is admin; an open invite for the email sets the role; everyone else is member.
create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_invite public.app_user_invite%rowtype;
  new_role text;
begin
  select * into v_invite from public.app_user_invite
   where email = lower(btrim(new.email)) and accepted_at is null and cancelled_at is null
   order by created_at desc limit 1;
  new_role := case
    when not exists (select 1 from public.app_user) then 'admin'
    when v_invite.id is not null then v_invite.role
    else 'member'
  end;

  insert into public.app_user (id, email, display_name, role, created_by)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'),
    new_role,
    coalesce(v_invite.invited_by, new.id)
  );

  if v_invite.id is not null then
    update public.app_user_invite set accepted_at = now(), accepted_user_id = new.id where id = v_invite.id;
  end if;

  insert into public.audit_log
    (entity_table, entity_id, field, new_value, actor_user_id, actor_source, reason)
  values
    ('app_user', new.id, 'role', to_jsonb(new_role), new.id, 'ui',
     case
       when new_role = 'admin' and v_invite.id is null then 'first user bootstrapped as admin'
       when v_invite.id is not null then 'sign-up from invite ' || v_invite.id::text
       else 'sign-up'
     end);

  return new;
end;
$$;
