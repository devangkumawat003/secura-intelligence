-- Owner decision 29 Oct 2026: the access role "lead" is renamed "approver",
-- because "lead" is the qualified-agency record (rule 9.12) and confused readers.
-- Roles are now member / approver / admin. Permissions are unchanged.
-- Users keep working: a token issued before this migration still says
-- user_role = lead until it refreshes (≤ 1 hour, or sign out and in).

alter table public.app_user drop constraint app_user_role_check;
alter table public.role_permission drop constraint role_permission_role_check;

update public.role_permission set role = 'approver' where role = 'lead';
update public.app_user set role = 'approver' where role = 'lead';

alter table public.app_user
  add constraint app_user_role_check check (role in ('member', 'approver', 'admin'));
alter table public.role_permission
  add constraint role_permission_role_check check (role in ('member', 'approver', 'admin'));

-- authorize(): treat a stale "lead" claim in an old token as "approver"
-- until the token refreshes, so nobody loses access mid-session.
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

  user_role := coalesce(case when jwt_role = 'lead' then 'approver' else jwt_role end, user_role);

  return exists (
    select 1 from public.role_permission rp
    where rp.role = user_role and rp.permission = requested_permission
  );
end;
$$;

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
  if p_role not in ('member', 'approver', 'admin') then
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
