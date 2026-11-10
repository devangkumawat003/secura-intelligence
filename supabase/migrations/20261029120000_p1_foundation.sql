-- P1 foundation: extensions, team & operations tables, permissions, authorize(),
-- custom access token hook, sign-up domain guard, audit helper, RLS.
-- PRD refs: 4.1 (roles), 12 / G.7 (job_run), FR-LOOP-3 / G.2 (rule_version),
-- NFR-8 (audit), NFR-9 + G.6 (security, RLS, role in JWT).

-- ---------------------------------------------------------------------------
-- Extensions (G / 14.2). pgvector is V2.
-- ---------------------------------------------------------------------------
create extension if not exists pg_trgm with schema extensions;
create extension if not exists unaccent with schema extensions;
create extension if not exists btree_gist with schema extensions;

-- ---------------------------------------------------------------------------
-- Shared helpers
-- ---------------------------------------------------------------------------

-- Keeps updated_at current on every table that has it.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- The only email domain allowed to sign in (NFR-9). Changed by migration.
create or replace function public.allowed_email_domain()
returns text
language sql
immutable
set search_path = ''
as $$ select 'flytbase.com'::text $$;

-- ---------------------------------------------------------------------------
-- app_user (G.2): one row per auth user; role copied into the JWT (G.6)
-- ---------------------------------------------------------------------------
create table public.app_user (
  id uuid primary key references auth.users (id) on delete restrict,
  email text not null,
  display_name text,
  role text not null default 'member' check (role in ('member', 'lead', 'admin')),
  region text,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  created_by uuid,
  updated_at timestamptz not null default now()
);
create unique index app_user_email_key on public.app_user (lower(email));
create trigger app_user_set_updated_at
  before update on public.app_user
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- role_permission (G.6): the permission table authorize() checks.
-- Permissions mirror the role matrix in PRD 4.1.
-- ---------------------------------------------------------------------------
create table public.role_permission (
  role text not null check (role in ('member', 'lead', 'admin')),
  permission text not null,
  primary key (role, permission)
);

insert into public.role_permission (role, permission)
select r.role, p.permission
from (values
  -- permission              member  lead   admin
  ('evidence.write',          true,  true,  true),   -- source items, claims, evidence, people, candidates
  ('proposal.review',         true,  true,  true),   -- accept / edit / reject AI proposals
  ('lead.qualify',            true,  true,  true),   -- qualify or disqualify a lead
  ('handoff.mark',            true,  true,  true),   -- V2
  ('collector.manage',        false, true,  true),   -- switch collectors, change budgets
  ('ai.switch',               false, true,  true),   -- AI off switches (10.7)
  ('confidence.override',     false, true,  true),
  ('champion.promote',        false, true,  true),
  ('brief.ready',             false, true,  true),
  ('audit.read',              false, true,  true),   -- G.6: members do not read audit detail
  ('rules.manage',            false, false, true),   -- source tiers, stage rules, keywords, weights
  ('prompt.golive',           false, false, true),   -- through the gate only
  ('user.manage',             false, false, true)
) as p(permission, member, lead, admin)
cross join lateral (values
  ('member', p.member), ('lead', p.lead), ('admin', p.admin)
) as r(role, allowed)
where r.allowed;

-- ---------------------------------------------------------------------------
-- authorize(): one permission check for policies and RPCs (G.6).
-- Reads the role from the JWT claim `user_role` set by the access token hook.
-- Falls back to app_user only when the claim is missing (hook not yet enabled).
-- Inactive users are denied (checked directly, so revocation is immediate).
-- ---------------------------------------------------------------------------
create or replace function public.authorize(requested_permission text)
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  uid uuid := (select auth.uid());
  jwt_role text := (select auth.jwt() ->> 'user_role');
  user_role text;
  is_active boolean;
begin
  if uid is null then
    return false;
  end if;

  select au.role, au.active into user_role, is_active
  from public.app_user au
  where au.id = uid;

  if not coalesce(is_active, false) then
    return false;
  end if;

  user_role := coalesce(jwt_role, user_role);

  return exists (
    select 1 from public.role_permission rp
    where rp.role = user_role and rp.permission = requested_permission
  );
end;
$$;

revoke execute on function public.authorize(text) from public, anon;
grant execute on function public.authorize(text) to authenticated;

-- ---------------------------------------------------------------------------
-- Custom access token hook (G.6): copies app_user.role into the JWT.
-- Enable in Dashboard → Authentication → Hooks → Customize Access Token.
-- ---------------------------------------------------------------------------
create or replace function public.custom_access_token_hook(event jsonb)
returns jsonb
language plpgsql
stable
set search_path = ''
as $$
declare
  claims jsonb := event -> 'claims';
  user_role text;
begin
  select au.role into user_role
  from public.app_user au
  where au.id = (event ->> 'user_id')::uuid and au.active;

  if user_role is not null then
    claims := jsonb_set(claims, '{user_role}', to_jsonb(user_role));
  else
    claims := claims - 'user_role';
  end if;

  return jsonb_set(event, '{claims}', claims);
end;
$$;

grant usage on schema public to supabase_auth_admin;
grant execute on function public.custom_access_token_hook(jsonb) to supabase_auth_admin;
revoke execute on function public.custom_access_token_hook(jsonb) from public, anon, authenticated;
grant select on table public.app_user to supabase_auth_admin;

-- ---------------------------------------------------------------------------
-- audit_log (G.2, NFR-8): insert only, written by RPCs and triggers.
-- source_item_id gets its FK in P3 when source_item exists.
-- ---------------------------------------------------------------------------
create table public.audit_log (
  id uuid primary key default gen_random_uuid(),
  entity_table text not null,
  entity_id uuid not null,
  field text,
  old_value jsonb,
  new_value jsonb,
  actor_user_id uuid references public.app_user (id),
  actor_source text not null check (actor_source in ('ui', 'job', 'ai_agent', 'webhook')),
  source_item_id uuid,
  reason text,
  at timestamptz not null default now()
);
create index audit_log_entity_idx on public.audit_log (entity_table, entity_id, at desc);

-- Internal helper used by every write RPC. Not callable by clients.
create or replace function public.write_audit(
  p_entity_table text,
  p_entity_id uuid,
  p_field text,
  p_old jsonb,
  p_new jsonb,
  p_actor_source text default 'ui',
  p_reason text default null,
  p_source_item_id uuid default null
)
returns void
language sql
security definer
set search_path = ''
as $$
  insert into public.audit_log
    (entity_table, entity_id, field, old_value, new_value,
     actor_user_id, actor_source, reason, source_item_id)
  values
    (p_entity_table, p_entity_id, p_field, p_old, p_new,
     (select auth.uid()), p_actor_source, p_reason, p_source_item_id);
$$;
revoke execute on function public.write_audit(text, uuid, text, jsonb, jsonb, text, text, uuid)
  from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- Sign-up guard + app_user creation (NFR-9).
-- Rejects any email outside the company domain. The very first user becomes
-- admin so the team can be bootstrapped; everyone after starts as member.
-- ---------------------------------------------------------------------------
create or replace function public.guard_auth_user_domain()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.email is null
     or lower(split_part(new.email, '@', 2)) <> public.allowed_email_domain() then
    raise exception 'Sign-in is restricted to @% accounts', public.allowed_email_domain()
      using errcode = 'P0001';
  end if;
  return new;
end;
$$;

create trigger guard_auth_user_domain
  before insert on auth.users
  for each row execute function public.guard_auth_user_domain();

create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  new_role text := case
    when exists (select 1 from public.app_user) then 'member'
    else 'admin'
  end;
begin
  insert into public.app_user (id, email, display_name, role, created_by)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'),
    new_role,
    new.id
  );

  insert into public.audit_log
    (entity_table, entity_id, field, new_value, actor_user_id, actor_source, reason)
  values
    ('app_user', new.id, 'role', to_jsonb(new_role), new.id, 'ui',
     case when new_role = 'admin' then 'first user bootstrapped as admin' else 'sign-up' end);

  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_auth_user();

-- ---------------------------------------------------------------------------
-- set_user_role(): admin-only role change, audited (4.1, NFR-8).
-- Takes effect at the next token refresh (G.6).
-- ---------------------------------------------------------------------------
create or replace function public.set_user_role(p_user_id uuid, p_role text, p_reason text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  old_role text;
begin
  if not public.authorize('user.manage') then
    raise exception 'Not allowed: user.manage' using errcode = '42501';
  end if;
  if p_role not in ('member', 'lead', 'admin') then
    raise exception 'Unknown role %', p_role using errcode = '22023';
  end if;

  select role into old_role from public.app_user where id = p_user_id for update;
  if not found then
    raise exception 'User not found' using errcode = 'P0002';
  end if;
  if old_role = p_role then
    return;
  end if;

  update public.app_user set role = p_role where id = p_user_id;
  perform public.write_audit('app_user', p_user_id, 'role', to_jsonb(old_role), to_jsonb(p_role), 'ui', p_reason);
end;
$$;
revoke execute on function public.set_user_role(uuid, text, text) from public, anon;
grant execute on function public.set_user_role(uuid, text, text) to authenticated;

-- ---------------------------------------------------------------------------
-- job_run (G.2, G.7)
-- ---------------------------------------------------------------------------
create table public.job_run (
  id uuid primary key default gen_random_uuid(),
  job text not null,
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  status text not null default 'running'
    check (status in ('running', 'succeeded', 'failed', 'skipped')),
  rows_in integer,
  rows_out integer,
  error text,
  created_at timestamptz not null default now(),
  created_by uuid,
  updated_at timestamptz not null default now()
);
create index job_run_job_started_idx on public.job_run (job, started_at desc);
create trigger job_run_set_updated_at
  before update on public.job_run
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- rule_version (G.2, FR-LOOP-3, NFR-13): versioned thresholds per rule and
-- program; no overlapping validity; insert only except closing valid_to.
-- Seeds arrive with the rule modules (P2/P3).
-- ---------------------------------------------------------------------------
create table public.rule_version (
  id uuid primary key default gen_random_uuid(),
  rule text not null check (rule in (
    'source_tiers', 'confidence', 'stage_ladder', 'score_weights',
    'tier_cutoffs', 'keywords', 'metric_definitions')),
  program text not null default 'dfr' check (program in ('dfr')),
  version integer not null check (version > 0),
  params jsonb not null default '{}'::jsonb,
  reason text not null,
  changed_by uuid references public.app_user (id),
  valid_from timestamptz not null default now(),
  valid_to timestamptz,
  created_at timestamptz not null default now(),
  created_by uuid,
  updated_at timestamptz not null default now(),
  unique (rule, program, version),
  check (valid_to is null or valid_to > valid_from),
  constraint rule_version_no_overlap exclude using gist (
    rule with =,
    program with =,
    tstzrange(valid_from, coalesce(valid_to, 'infinity'::timestamptz)) with &&
  )
);

-- Only valid_to (closing a version) may change after insert.
create or replace function public.rule_version_guard_update()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if (new.rule, new.program, new.version, new.params, new.reason, new.valid_from)
     is distinct from
     (old.rule, old.program, old.version, old.params, old.reason, old.valid_from) then
    raise exception 'rule_version rows are insert-only; only valid_to may be closed';
  end if;
  if old.valid_to is not null then
    raise exception 'rule_version % is already closed', old.id;
  end if;
  new.updated_at := now();
  return new;
end;
$$;
create trigger rule_version_guard_update
  before update on public.rule_version
  for each row execute function public.rule_version_guard_update();

-- ---------------------------------------------------------------------------
-- Privileges + RLS (G.6): nothing for anon; authenticated reads through
-- policies; all writes go through security-definer RPCs.
-- ---------------------------------------------------------------------------
revoke all on public.app_user, public.role_permission, public.audit_log,
              public.job_run, public.rule_version from anon;
revoke insert, update, delete, truncate on public.app_user, public.role_permission,
              public.audit_log, public.job_run, public.rule_version from authenticated;

alter table public.app_user enable row level security;
alter table public.role_permission enable row level security;
alter table public.audit_log enable row level security;
alter table public.job_run enable row level security;
alter table public.rule_version enable row level security;

-- Team members can see each other (owners are shown by name everywhere).
create policy app_user_read on public.app_user
  for select to authenticated
  using ((select public.authorize('evidence.write')));

-- The access token hook reads roles as supabase_auth_admin.
create policy app_user_read_auth_hook on public.app_user
  for select to supabase_auth_admin
  using (true);

create policy role_permission_read on public.role_permission
  for select to authenticated
  using (true);

create policy audit_log_read on public.audit_log
  for select to authenticated
  using ((select public.authorize('audit.read')));

create policy job_run_read on public.job_run
  for select to authenticated
  using ((select public.authorize('evidence.write')));

create policy rule_version_read on public.rule_version
  for select to authenticated
  using ((select public.authorize('evidence.write')));
