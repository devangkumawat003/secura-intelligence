-- S-local-37 (approved by the owner 10 Nov 2026, docs/schema-changes.md; V7 plan docs/v7-build-plan.md):
-- saved views. A person saves the filters of a list page (Accounts, Contacts …) under a name; the
-- view is a link back to that filtered list, and an Accounts view is what a campaign picks as its
-- Audience (S-local-39), so the audience stays current. Owner module: admin.
-- Writes only through save_view / delete_view (soft delete: archived_at), both audited.

-- Every role may save its own views.
insert into public.role_permission (role, permission)
values ('member', 'view.save'), ('approver', 'view.save'), ('admin', 'view.save')
on conflict do nothing;

create table public.saved_view (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references public.app_user (id),
  page text not null check (page in ('accounts', 'contacts', 'leads', 'signals', 'events')),
  name text not null check (length(trim(name)) between 1 and 120),
  filters jsonb not null default '{}'::jsonb check (jsonb_typeof(filters) = 'object'),
  shared boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  archived_at timestamptz,
  archived_by uuid references public.app_user (id)
);
comment on table public.saved_view is 'S-local-37: a named set of list filters (URL params). Owner sees own + shared. Soft delete via archived_at.';
create unique index saved_view_owner_page_name on public.saved_view (owner_id, page, lower(name)) where archived_at is null;
create index saved_view_page_idx on public.saved_view (page) where archived_at is null;
create trigger saved_view_set_updated_at before update on public.saved_view for each row execute function public.set_updated_at();

alter table public.saved_view enable row level security;
revoke all on public.saved_view from anon;
revoke insert, update, delete, truncate on public.saved_view from authenticated;
grant select on public.saved_view to authenticated;
-- Owner sees own + shared (S-local-39 widens this to views used as a campaign audience).
create policy saved_view_read on public.saved_view for select to authenticated
  using ((owner_id = (select auth.uid()) or shared) and (select public.authorize('view.save')));

-- Save (or overwrite one's own view of the same name on the same page).
create or replace function public.save_view(p_page text, p_name text, p_filters jsonb, p_shared boolean default false)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
  v_old jsonb;
begin
  perform public.require_permission('view.save');
  if p_filters is null or jsonb_typeof(p_filters) <> 'object' then
    raise exception 'filters must be an object' using errcode = '22023', hint = 'filters';
  end if;
  select id, to_jsonb(sv) into v_id, v_old
    from public.saved_view sv
   where owner_id = (select auth.uid()) and page = p_page and lower(name) = lower(trim(p_name)) and archived_at is null
   for update;
  if v_id is null then
    insert into public.saved_view (owner_id, page, name, filters, shared)
    values ((select auth.uid()), p_page, trim(p_name), p_filters - 'page', coalesce(p_shared, false))
    returning id into v_id;
    perform public.write_audit('saved_view', v_id, null, null,
      jsonb_build_object('page', p_page, 'name', trim(p_name), 'filters', p_filters - 'page', 'shared', coalesce(p_shared, false)), 'ui', null, null);
  else
    update public.saved_view set filters = p_filters - 'page', shared = coalesce(p_shared, false) where id = v_id;
    perform public.write_audit('saved_view', v_id, 'filters', v_old -> 'filters', p_filters - 'page', 'ui', null, null);
  end if;
  return v_id;
end;
$$;

-- Soft delete: the owner, or an admin.
create or replace function public.delete_view(p_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_owner uuid;
begin
  perform public.require_permission('view.save');
  select owner_id into v_owner from public.saved_view where id = p_id and archived_at is null for update;
  if not found then
    raise exception 'view not found' using errcode = 'P0002';
  end if;
  if v_owner <> (select auth.uid()) and not public.authorize('user.manage') then
    raise exception 'Not allowed: only the owner or an admin can delete a view' using errcode = '42501';
  end if;
  update public.saved_view set archived_at = now(), archived_by = (select auth.uid()) where id = p_id;
  perform public.write_audit('saved_view', p_id, 'archived_at', null, to_jsonb(now()), 'ui', null, null);
end;
$$;

do $$
declare
  f text;
begin
  foreach f in array array[
    'public.save_view(text, text, jsonb, boolean)',
    'public.delete_view(uuid)'
  ] loop
    execute format('revoke execute on function %s from public, anon', f);
    execute format('grant execute on function %s to authenticated, service_role', f);
  end loop;
end;
$$;
