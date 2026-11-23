-- S-local-111 (owner, 23 Nov 2026): API keys for the MCP server (/api/mcp) and its call log.
--   1. mcp_api_key: one row per key. The plain key is made in the app server and shown once; only its sha256 is
--      stored. expires_at null = No expiration. A key works only while its owner is active and on the allowed domain.
--   2. RPCs: create_mcp_api_key, revoke_mcp_api_key (people, audited); resolve_mcp_api_key, log_mcp_request (service
--      role only, called by the MCP route).
--   3. mcp_request: one row per MCP tool call.
--   4. job_switch 'mcp': off → the route answers 503.
-- Reads through the MCP server run with the key owner's own session (RLS unchanged); nothing here grants new reads.

-- 1 ------------------------------------------------------------------------------------------------------
create table public.mcp_api_key (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.app_user (id),
  name text not null check (char_length(btrim(name)) between 1 and 80),
  key_prefix text not null check (key_prefix ~ '^smi_[A-Za-z0-9_-]{4,12}$'),
  key_hash text not null unique check (key_hash ~ '^[0-9a-f]{64}$'),
  created_at timestamptz not null default now(),
  expires_at timestamptz,
  last_used_at timestamptz,
  revoked_at timestamptz,
  revoked_by uuid references public.app_user (id)
);
comment on table public.mcp_api_key is
  'S-local-111: API keys for the MCP server. Only the sha256 of a key is stored; expires_at null = No expiration.';
create index mcp_api_key_user on public.mcp_api_key (user_id, created_at desc);

alter table public.mcp_api_key enable row level security;
revoke all on public.mcp_api_key from anon, authenticated;
-- key_hash is never readable by people.
grant select (id, user_id, name, key_prefix, created_at, expires_at, last_used_at, revoked_at, revoked_by)
  on public.mcp_api_key to authenticated;
create policy mcp_api_key_read on public.mcp_api_key for select to authenticated
  using (user_id = (select auth.uid()) or (select public.authorize('user.manage')));

-- 2 ------------------------------------------------------------------------------------------------------
create or replace function public.create_mcp_api_key(
  p_name text,
  p_key_prefix text,
  p_key_hash text,
  p_expires_at timestamptz default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_email text;
  v_id uuid;
  v_working integer;
begin
  perform public.require_permission('evidence.write');
  select email into v_email from public.app_user where id = v_uid and active;
  if v_email is null or lower(split_part(v_email, '@', 2)) <> lower(public.allowed_email_domain()) then
    raise exception 'Only active % users can create API keys', public.allowed_email_domain() using errcode = '42501';
  end if;
  if p_expires_at is not null and (p_expires_at <= now() or p_expires_at > now() + interval '366 days') then
    raise exception 'Expiration must be within a year, or none' using errcode = '22023';
  end if;
  select count(*) into v_working from public.mcp_api_key
   where user_id = v_uid and revoked_at is null and (expires_at is null or expires_at > now());
  if v_working >= 10 then
    raise exception 'At most 10 working API keys per person; revoke one first' using errcode = '54000';
  end if;
  insert into public.mcp_api_key (user_id, name, key_prefix, key_hash, expires_at)
  values (v_uid, btrim(p_name), p_key_prefix, p_key_hash, p_expires_at)
  returning id into v_id;
  perform public.write_audit('mcp_api_key', v_id, 'created', null,
    jsonb_build_object('name', btrim(p_name), 'key_prefix', p_key_prefix, 'expires_at', p_expires_at), 'ui', null, null);
  return v_id;
end;
$$;

create or replace function public.revoke_mcp_api_key(p_id uuid, p_reason text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_owner uuid;
  v_revoked timestamptz;
begin
  select user_id, revoked_at into v_owner, v_revoked from public.mcp_api_key where id = p_id for update;
  if v_owner is null then
    raise exception 'unknown API key' using errcode = 'P0002';
  end if;
  if v_owner <> coalesce(v_uid, '00000000-0000-0000-0000-000000000000'::uuid) then
    perform public.require_permission('user.manage');
  else
    perform public.require_permission('evidence.write');
  end if;
  if v_revoked is not null then
    return;
  end if;
  update public.mcp_api_key set revoked_at = now(), revoked_by = v_uid where id = p_id;
  perform public.write_audit('mcp_api_key', p_id, 'revoked_at', null, to_jsonb(now()), 'ui', p_reason, null);
end;
$$;

-- Service role only: the MCP route resolves a presented key to its owner.
create or replace function public.resolve_mcp_api_key(p_key_hash text)
returns table (key_id uuid, user_id uuid, email text, role text)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_key public.mcp_api_key%rowtype;
  v_user public.app_user%rowtype;
begin
  if not public.is_service_role() then
    raise exception 'service role only' using errcode = '42501';
  end if;
  select * into v_key from public.mcp_api_key k where k.key_hash = p_key_hash;
  if v_key.id is null or v_key.revoked_at is not null or (v_key.expires_at is not null and v_key.expires_at <= now()) then
    return;
  end if;
  select * into v_user from public.app_user u where u.id = v_key.user_id;
  if v_user.id is null or not v_user.active
     or lower(split_part(v_user.email, '@', 2)) <> lower(public.allowed_email_domain()) then
    return;
  end if;
  if v_key.last_used_at is null or v_key.last_used_at < now() - interval '1 minute' then
    update public.mcp_api_key set last_used_at = now() where id = v_key.id;
  end if;
  key_id := v_key.id;
  user_id := v_user.id;
  email := v_user.email;
  role := v_user.role;
  return next;
end;
$$;

-- 3 ------------------------------------------------------------------------------------------------------
create table public.mcp_request (
  id bigint generated always as identity primary key,
  key_id uuid not null references public.mcp_api_key (id),
  user_id uuid not null references public.app_user (id),
  tool text not null check (tool ~ '^[a-z_]{1,64}$'),
  input text check (char_length(input) <= 500),
  ok boolean not null,
  rows integer,
  ms integer not null check (ms >= 0),
  created_at timestamptz not null default now()
);
comment on table public.mcp_request is 'S-local-111: one row per MCP tool call (who, which key, which tool, how long, ok).';
create index mcp_request_key on public.mcp_request (key_id, created_at desc);
create index mcp_request_user on public.mcp_request (user_id, created_at desc);

alter table public.mcp_request enable row level security;
revoke all on public.mcp_request from anon, authenticated;
grant select on public.mcp_request to authenticated;
create policy mcp_request_read on public.mcp_request for select to authenticated
  using (user_id = (select auth.uid()) or (select public.authorize('audit.read')));

create or replace function public.log_mcp_request(
  p_key_id uuid,
  p_user_id uuid,
  p_tool text,
  p_input text,
  p_ok boolean,
  p_rows integer,
  p_ms integer
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_service_role() then
    raise exception 'service role only' using errcode = '42501';
  end if;
  insert into public.mcp_request (key_id, user_id, tool, input, ok, rows, ms)
  values (p_key_id, p_user_id, p_tool, left(p_input, 500), p_ok, p_rows, greatest(p_ms, 0));
end;
$$;

revoke execute on function public.create_mcp_api_key(text, text, text, timestamptz) from public, anon;
grant execute on function public.create_mcp_api_key(text, text, text, timestamptz) to authenticated;
revoke execute on function public.revoke_mcp_api_key(uuid, text) from public, anon;
grant execute on function public.revoke_mcp_api_key(uuid, text) to authenticated;
revoke execute on function public.resolve_mcp_api_key(text) from public, anon, authenticated;
grant execute on function public.resolve_mcp_api_key(text) to service_role;
revoke execute on function public.log_mcp_request(uuid, uuid, text, text, boolean, integer, integer) from public, anon, authenticated;
grant execute on function public.log_mcp_request(uuid, uuid, text, text, boolean, integer, integer) to service_role;

-- 4 ------------------------------------------------------------------------------------------------------
insert into public.job_switch (job, enabled, note) values
  ('mcp', true, 'MCP server (/api/mcp): read-only access for flytbase.com people''s agents with an API key (S-local-111)')
on conflict do nothing;
