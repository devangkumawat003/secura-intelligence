-- S-local-39 (approved by the owner 10 Nov 2026, docs/schema-changes.md; V7-8 in docs/v7-build-plan.md):
-- Outreach, screens and data only. Playbooks (versioned email/wait sequences), Resources (files in
-- the private bucket `resources`, versioned), Campaigns (audience = saved view or one account,
-- playbook, schedule, sender), campaign contacts with a COMPUTED sending state, and the GDPR
-- sign-off record (NFR-5). No outreach / activity / lemlist tables, no sending: owner decision 1
-- keeps sending on hold, so a campaign can only be Draft or Ready (launch is blocked).
-- `messaging_cell` (also S-local-39) is built by V7-5, not here.
-- Every write goes through an audited security-definer RPC.

insert into public.role_permission (role, permission)
values ('member', 'outreach.write'), ('approver', 'outreach.write'), ('admin', 'outreach.write'),
       ('admin', 'compliance.signoff')
on conflict do nothing;

-- ---------------------------------------------------------------------------
-- EU / EEA membership (NFR-5). Mirrors src/modules/outreach/rules/eu-eea.ts (parity test).
-- ---------------------------------------------------------------------------
create or replace function public.is_eu_eea(p_country text)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select coalesce(upper(p_country) = any (array[
    'AT','BE','BG','HR','CY','CZ','DK','EE','FI','FR','DE','GR','HU','IE','IT','LV','LT','LU',
    'MT','NL','PL','PT','RO','SK','SI','ES','SE',
    'IS','LI','NO']), false)
$$;

-- ---------------------------------------------------------------------------
-- Resources (private bucket `resources`)
-- ---------------------------------------------------------------------------
create table public.resource (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) between 1 and 200),
  kind text not null check (kind in ('report', 'battlecard', 'case_study')),
  -- 'latest': campaigns use the newest version from their next email; 'not_sent': internal only.
  campaigns_get text not null default 'latest' check (campaigns_get in ('latest', 'not_sent')),
  created_by uuid default auth.uid() references public.app_user (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  archived_at timestamptz
);
create trigger resource_set_updated_at before update on public.resource for each row execute function public.set_updated_at();

create table public.resource_version (
  id uuid primary key default gen_random_uuid(),
  resource_id uuid not null references public.resource (id),
  version integer not null check (version >= 1),
  file_path text not null unique,
  file_name text not null check (length(trim(file_name)) > 0),
  file_type text not null,
  size_bytes bigint not null check (size_bytes > 0),
  is_latest boolean not null default true,
  uploaded_by uuid default auth.uid() references public.app_user (id),
  uploaded_at timestamptz not null default now(),
  unique (resource_id, version)
);
create unique index resource_version_one_latest on public.resource_version (resource_id) where is_latest;

insert into storage.buckets (id, name, public) values ('resources', 'resources', false) on conflict (id) do nothing;
create policy resources_read on storage.objects
  for select to authenticated
  using (bucket_id = 'resources' and (select public.authorize('outreach.write')));
create policy resources_insert on storage.objects
  for insert to authenticated
  with check (bucket_id = 'resources' and (select public.authorize('outreach.write')));

-- ---------------------------------------------------------------------------
-- Playbooks (named outreach_playbook to keep clear of the research playbooks)
-- ---------------------------------------------------------------------------
create table public.outreach_playbook (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) between 1 and 200),
  fits text check (fits is null or length(fits) <= 300),
  fits_view_id uuid references public.saved_view (id),
  status text not null default 'draft' check (status in ('draft', 'ready')),
  created_by uuid default auth.uid() references public.app_user (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  archived_at timestamptz
);
create trigger outreach_playbook_set_updated_at before update on public.outreach_playbook for each row execute function public.set_updated_at();

create table public.outreach_playbook_version (
  id uuid primary key default gen_random_uuid(),
  playbook_id uuid not null references public.outreach_playbook (id),
  version integer not null check (version >= 1),
  -- [{kind:'email', subject, body, attachments:[resource ids]} | {kind:'wait', days}]
  steps jsonb not null default '[]'::jsonb check (jsonb_typeof(steps) = 'array'),
  variables text[] not null default '{}',
  talking_points text,
  saved_by uuid default auth.uid() references public.app_user (id),
  saved_at timestamptz not null default now(),
  unique (playbook_id, version)
);

-- ---------------------------------------------------------------------------
-- Campaigns
-- ---------------------------------------------------------------------------
create table public.campaign (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) between 1 and 200),
  audience_saved_view_id uuid references public.saved_view (id),
  -- "Add to outreach" from one account (V7-2): the audience is that account.
  audience_account_id uuid references public.account (id),
  playbook_id uuid references public.outreach_playbook (id),
  playbook_version_mode text not null default 'latest' check (playbook_version_mode in ('latest', 'pinned')),
  pinned_version integer,
  -- {days:['mon',…], start_hour, end_hour, timezone:'contact', start_date|null}
  schedule jsonb not null default '{}'::jsonb check (jsonb_typeof(schedule) = 'object'),
  sender text,
  status text not null default 'draft' check (status in ('draft', 'ready', 'running', 'paused', 'stopped')),
  created_by uuid default auth.uid() references public.app_user (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (playbook_version_mode = 'latest' or pinned_version is not null)
);
create index campaign_playbook_idx on public.campaign (playbook_id);
create index campaign_view_idx on public.campaign (audience_saved_view_id);
create trigger campaign_set_updated_at before update on public.campaign for each row execute function public.set_updated_at();

create table public.campaign_contact (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.campaign (id),
  person_id uuid not null references public.person (id),
  account_id uuid not null references public.account (id),
  added_at timestamptz not null default now(),
  added_by uuid default auth.uid() references public.app_user (id),
  removed_at timestamptz,
  removed_by uuid references public.app_user (id),
  unique (campaign_id, person_id, account_id)
);
create index campaign_contact_person_idx on public.campaign_contact (person_id);

-- ---------------------------------------------------------------------------
-- GDPR legal sign-off (NFR-5)
-- ---------------------------------------------------------------------------
create table public.compliance_signoff (
  id uuid primary key default gen_random_uuid(),
  region text not null check (region in ('eu_eea')),
  signed_by text not null check (length(trim(signed_by)) > 0),
  signed_on date not null,
  document text not null check (length(trim(document)) > 0),
  created_by uuid default auth.uid() references public.app_user (id),
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- RLS: read for everyone with outreach.write (all roles); writes only through RPCs.
-- ---------------------------------------------------------------------------
do $$
declare
  t text;
begin
  foreach t in array array['resource', 'resource_version', 'outreach_playbook', 'outreach_playbook_version', 'campaign', 'campaign_contact', 'compliance_signoff'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon', t);
    execute format('revoke insert, update, delete, truncate on public.%I from authenticated', t);
    execute format('grant select on public.%I to authenticated', t);
    execute format('create policy %I on public.%I for select to authenticated using ((select public.authorize(''outreach.write'')))', t || '_read', t);
  end loop;
end;
$$;

-- A saved view picked as a campaign audience is readable by everyone who reads campaigns.
drop policy saved_view_read on public.saved_view;
create policy saved_view_read on public.saved_view for select to authenticated
  using (
    ((owner_id = (select auth.uid()) or shared) and (select public.authorize('view.save')))
    or ((select public.authorize('outreach.write')) and exists (select 1 from public.campaign c where c.audience_saved_view_id = saved_view.id))
  );

-- ---------------------------------------------------------------------------
-- Sending state (computed, never stored). Mirrors src/modules/outreach/rules/sending-state.ts.
-- Opted out (account or any of the person's emails in v_suppression_effective) wins; then no
-- valid work email; then EU/EEA without a GDPR sign-off; else ready.
-- ---------------------------------------------------------------------------
create or replace function public.outreach_sending_state(p_person_id uuid, p_account_id uuid)
returns text
language sql
stable
set search_path = ''
as $$
  select case
    when exists (
      select 1 from public.v_suppression_effective s
       where (s.email is null and s.account_id = p_account_id)
          or s.email in (select lower(pe.email) from public.person_email pe where pe.person_id = p_person_id))
      then 'opted_out'
    when not exists (select 1 from public.person_email pe where pe.person_id = p_person_id and pe.status = 'valid')
      then 'needs_email'
    when public.is_eu_eea((select a.country_code from public.account a where a.id = p_account_id))
         and not exists (select 1 from public.compliance_signoff cs where cs.region = 'eu_eea')
      then 'eu_blocked'
    else 'ready'
  end
$$;

-- Every current contact (open employment) at a live account: the audience preview.
create or replace view public.v_outreach_contact
with (security_invoker = true) as
select e.person_id,
       e.account_id,
       p.full_name,
       e.title,
       a.canonical_name as account_name,
       a.country_code,
       (select pe.email from public.person_email pe
         where pe.person_id = e.person_id and pe.status = 'valid'
         order by pe.verified_at desc nulls last, pe.created_at desc limit 1) as email,
       public.outreach_sending_state(e.person_id, e.account_id) as sending_state
from public.employment e
join public.person p on p.id = e.person_id and p.merged_into_id is null
join public.account a on a.id = e.account_id and a.merged_into_id is null
where e.end_date is null;

create or replace view public.v_campaign_contact
with (security_invoker = true) as
select cc.id,
       cc.campaign_id,
       cc.person_id,
       cc.account_id,
       cc.added_at,
       p.full_name,
       a.canonical_name as account_name,
       a.country_code,
       (select pe.email from public.person_email pe
         where pe.person_id = cc.person_id and pe.status = 'valid'
         order by pe.verified_at desc nulls last, pe.created_at desc limit 1) as email,
       public.outreach_sending_state(cc.person_id, cc.account_id) as sending_state
from public.campaign_contact cc
join public.person p on p.id = cc.person_id
join public.account a on a.id = cc.account_id
where cc.removed_at is null;

revoke all on public.v_outreach_contact, public.v_campaign_contact from anon;
grant select on public.v_outreach_contact, public.v_campaign_contact to authenticated;

-- ---------------------------------------------------------------------------
-- RPCs
-- ---------------------------------------------------------------------------

-- Steps must be email or wait items (TS Zod schema in outreach/rules/playbook.ts checks the fields).
create or replace function public.outreach_steps_ok(p_steps jsonb)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select jsonb_typeof(p_steps) = 'array'
     and not exists (
       select 1 from jsonb_array_elements(p_steps) s
        where jsonb_typeof(s) <> 'object'
           or coalesce(s ->> 'kind', '') not in ('email', 'wait')
           or (s ->> 'kind' = 'wait' and coalesce((s ->> 'days')::numeric, 0) < 1))
$$;

-- Save a playbook: every save is a new version (creates the playbook when p_playbook_id is null).
create or replace function public.save_playbook_version(
  p_playbook_id uuid,
  p_name text,
  p_fits text,
  p_fits_view_id uuid,
  p_status text,
  p_steps jsonb,
  p_variables text[],
  p_talking_points text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid := p_playbook_id;
  v_version integer;
begin
  perform public.require_permission('outreach.write');
  if not public.outreach_steps_ok(p_steps) then
    raise exception 'steps must be email or wait items' using errcode = '22023', hint = 'steps';
  end if;
  if v_id is null then
    insert into public.outreach_playbook (name, fits, fits_view_id, status, created_by)
    values (trim(p_name), nullif(trim(p_fits), ''), p_fits_view_id, coalesce(p_status, 'draft'), (select auth.uid()))
    returning id into v_id;
    perform public.write_audit('outreach_playbook', v_id, null, null, jsonb_build_object('name', trim(p_name)), 'ui', null, null);
  else
    update public.outreach_playbook
       set name = trim(p_name), fits = nullif(trim(p_fits), ''), fits_view_id = p_fits_view_id, status = coalesce(p_status, status)
     where id = v_id and archived_at is null;
    if not found then
      raise exception 'playbook not found' using errcode = 'P0002';
    end if;
  end if;
  perform 1 from public.outreach_playbook where id = v_id for update;
  select coalesce(max(version), 0) + 1 into v_version from public.outreach_playbook_version where playbook_id = v_id;
  insert into public.outreach_playbook_version (playbook_id, version, steps, variables, talking_points, saved_by)
  values (v_id, v_version, p_steps, coalesce(p_variables, '{}'), nullif(trim(p_talking_points), ''), (select auth.uid()));
  perform public.write_audit('outreach_playbook', v_id, 'version', null, to_jsonb(v_version), 'ui', null, null);
  return jsonb_build_object('playbook_id', v_id, 'version', v_version);
end;
$$;

-- A resource and its versions (the file is uploaded to the bucket first, then recorded).
create or replace function public.create_resource(p_name text, p_kind text, p_campaigns_get text default 'latest')
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
begin
  perform public.require_permission('outreach.write');
  insert into public.resource (name, kind, campaigns_get, created_by)
  values (trim(p_name), p_kind, coalesce(p_campaigns_get, 'latest'), (select auth.uid()))
  returning id into v_id;
  perform public.write_audit('resource', v_id, null, null, jsonb_build_object('name', trim(p_name), 'kind', p_kind), 'ui', null, null);
  return v_id;
end;
$$;

create or replace function public.add_resource_version(p_resource_id uuid, p_file_path text, p_file_name text, p_file_type text, p_size_bytes bigint)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_version integer;
  v_id uuid;
begin
  perform public.require_permission('outreach.write');
  perform 1 from public.resource where id = p_resource_id and archived_at is null for update;
  if not found then
    raise exception 'resource not found' using errcode = 'P0002';
  end if;
  select coalesce(max(version), 0) + 1 into v_version from public.resource_version where resource_id = p_resource_id;
  update public.resource_version set is_latest = false where resource_id = p_resource_id and is_latest;
  insert into public.resource_version (resource_id, version, file_path, file_name, file_type, size_bytes, is_latest, uploaded_by)
  values (p_resource_id, v_version, p_file_path, trim(p_file_name), p_file_type, p_size_bytes, true, (select auth.uid()))
  returning id into v_id;
  perform public.write_audit('resource_version', v_id, null, null,
    jsonb_build_object('resource_id', p_resource_id, 'version', v_version, 'file_name', trim(p_file_name)), 'ui', null, null);
  return v_version;
end;
$$;

-- Campaigns can be changed only while Draft or Ready.
create or replace function public.outreach_campaign_editable(p_campaign_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_status text;
begin
  select status into v_status from public.campaign where id = p_campaign_id for update;
  if not found then
    raise exception 'campaign not found' using errcode = 'P0002';
  end if;
  if v_status not in ('draft', 'ready') then
    raise exception 'campaign is %', v_status using errcode = '22023', hint = 'not_editable';
  end if;
end;
$$;
revoke execute on function public.outreach_campaign_editable(uuid) from public, anon, authenticated;

create or replace function public.create_campaign(p_name text, p_audience_view_id uuid, p_audience_account_id uuid)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
begin
  perform public.require_permission('outreach.write');
  insert into public.campaign (name, audience_saved_view_id, audience_account_id, created_by)
  values (trim(p_name), p_audience_view_id, p_audience_account_id, (select auth.uid()))
  returning id into v_id;
  perform public.write_audit('campaign', v_id, null, null,
    jsonb_build_object('name', trim(p_name), 'audience_saved_view_id', p_audience_view_id, 'audience_account_id', p_audience_account_id, 'status', 'draft'), 'ui', null, null);
  return v_id;
end;
$$;

create or replace function public.set_campaign_audience(p_campaign_id uuid, p_name text, p_audience_view_id uuid, p_audience_account_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_old jsonb;
begin
  perform public.require_permission('outreach.write');
  perform public.outreach_campaign_editable(p_campaign_id);
  select jsonb_build_object('name', name, 'audience_saved_view_id', audience_saved_view_id, 'audience_account_id', audience_account_id)
    into v_old from public.campaign where id = p_campaign_id;
  update public.campaign
     set name = trim(p_name), audience_saved_view_id = p_audience_view_id, audience_account_id = p_audience_account_id
   where id = p_campaign_id;
  perform public.write_audit('campaign', p_campaign_id, 'audience', v_old,
    jsonb_build_object('name', trim(p_name), 'audience_saved_view_id', p_audience_view_id, 'audience_account_id', p_audience_account_id), 'ui', null, null);
end;
$$;

-- Add contacts: p_contacts = [{person_id, account_id}]. Re-adding a removed contact restores it.
create or replace function public.add_campaign_contacts(p_campaign_id uuid, p_contacts jsonb)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_n integer;
begin
  perform public.require_permission('outreach.write');
  perform public.outreach_campaign_editable(p_campaign_id);
  if jsonb_typeof(p_contacts) <> 'array' then
    raise exception 'contacts must be an array' using errcode = '22023';
  end if;
  with incoming as (
    select distinct (c ->> 'person_id')::uuid as person_id, (c ->> 'account_id')::uuid as account_id
      from jsonb_array_elements(p_contacts) c
  ), up as (
    insert into public.campaign_contact (campaign_id, person_id, account_id, added_by)
    select p_campaign_id, i.person_id, i.account_id, (select auth.uid()) from incoming i
    on conflict (campaign_id, person_id, account_id)
      do update set removed_at = null, removed_by = null, added_at = now(), added_by = (select auth.uid())
      where public.campaign_contact.removed_at is not null
    returning 1
  )
  select count(*) into v_n from up;
  if v_n > 0 then
    perform public.write_audit('campaign', p_campaign_id, 'contacts_added', null, to_jsonb(v_n), 'ui', null, null);
  end if;
  return v_n;
end;
$$;

create or replace function public.remove_campaign_contact(p_campaign_id uuid, p_person_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.require_permission('outreach.write');
  perform public.outreach_campaign_editable(p_campaign_id);
  update public.campaign_contact set removed_at = now(), removed_by = (select auth.uid())
   where campaign_id = p_campaign_id and person_id = p_person_id and removed_at is null;
  if found then
    perform public.write_audit('campaign', p_campaign_id, 'contact_removed', to_jsonb(p_person_id), null, 'ui', null, null);
  end if;
end;
$$;

-- Replace the contact list with the audience's current contacts (soft-removes the others).
create or replace function public.set_campaign_contacts(p_campaign_id uuid, p_contacts jsonb)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_removed integer;
begin
  perform public.require_permission('outreach.write');
  perform public.outreach_campaign_editable(p_campaign_id);
  if jsonb_typeof(p_contacts) <> 'array' then
    raise exception 'contacts must be an array' using errcode = '22023';
  end if;
  with keep as (
    select (c ->> 'person_id')::uuid as person_id, (c ->> 'account_id')::uuid as account_id from jsonb_array_elements(p_contacts) c
  ), gone as (
    update public.campaign_contact cc set removed_at = now(), removed_by = (select auth.uid())
     where cc.campaign_id = p_campaign_id and cc.removed_at is null
       and not exists (select 1 from keep k where k.person_id = cc.person_id and k.account_id = cc.account_id)
    returning 1
  )
  select count(*) into v_removed from gone;
  if v_removed > 0 then
    perform public.write_audit('campaign', p_campaign_id, 'contacts_removed', null, to_jsonb(v_removed), 'ui', null, null);
  end if;
  return public.add_campaign_contacts(p_campaign_id, p_contacts);
end;
$$;

create or replace function public.set_campaign_playbook(p_campaign_id uuid, p_playbook_id uuid, p_mode text default 'latest', p_pinned_version integer default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.require_permission('outreach.write');
  perform public.outreach_campaign_editable(p_campaign_id);
  if p_playbook_id is not null and not exists (select 1 from public.outreach_playbook where id = p_playbook_id and archived_at is null) then
    raise exception 'playbook not found' using errcode = 'P0002';
  end if;
  update public.campaign
     set playbook_id = p_playbook_id, playbook_version_mode = coalesce(p_mode, 'latest'),
         pinned_version = case when p_mode = 'pinned' then p_pinned_version end
   where id = p_campaign_id;
  perform public.write_audit('campaign', p_campaign_id, 'playbook', null,
    jsonb_build_object('playbook_id', p_playbook_id, 'mode', coalesce(p_mode, 'latest'), 'pinned_version', p_pinned_version), 'ui', null, null);
end;
$$;

create or replace function public.set_campaign_schedule(p_campaign_id uuid, p_schedule jsonb, p_sender text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.require_permission('outreach.write');
  perform public.outreach_campaign_editable(p_campaign_id);
  if jsonb_typeof(p_schedule) <> 'object' then
    raise exception 'schedule must be an object' using errcode = '22023', hint = 'schedule';
  end if;
  update public.campaign set schedule = p_schedule, sender = nullif(trim(p_sender), '') where id = p_campaign_id;
  perform public.write_audit('campaign', p_campaign_id, 'schedule', null, p_schedule || jsonb_build_object('sender', nullif(trim(p_sender), '')), 'ui', null, null);
end;
$$;

-- Only Draft <-> Ready. Running, Paused and Stopped need sending, which is on hold (launch blocked).
create or replace function public.set_campaign_status(p_campaign_id uuid, p_status text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_old text;
begin
  perform public.require_permission('outreach.write');
  if p_status not in ('draft', 'ready') then
    raise exception 'launch is blocked: lemlist is not connected' using errcode = '22023', hint = 'launch_blocked';
  end if;
  perform public.outreach_campaign_editable(p_campaign_id);
  select status into v_old from public.campaign where id = p_campaign_id;
  update public.campaign set status = p_status where id = p_campaign_id;
  perform public.write_audit('campaign', p_campaign_id, 'status', to_jsonb(v_old), to_jsonb(p_status), 'ui', null, null);
end;
$$;

-- GDPR legal sign-off for EU and EEA contacts: admin only (NFR-5).
create or replace function public.record_compliance_signoff(p_region text, p_signed_by text, p_signed_on date, p_document text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
begin
  perform public.require_permission('compliance.signoff');
  insert into public.compliance_signoff (region, signed_by, signed_on, document, created_by)
  values (p_region, trim(p_signed_by), p_signed_on, trim(p_document), (select auth.uid()))
  returning id into v_id;
  perform public.write_audit('compliance_signoff', v_id, null, null,
    jsonb_build_object('region', p_region, 'signed_by', trim(p_signed_by), 'signed_on', p_signed_on, 'document', trim(p_document)), 'ui', null, null);
  return v_id;
end;
$$;

do $$
declare
  f text;
begin
  foreach f in array array[
    'public.save_playbook_version(uuid, text, text, uuid, text, jsonb, text[], text)',
    'public.create_resource(text, text, text)',
    'public.add_resource_version(uuid, text, text, text, bigint)',
    'public.create_campaign(text, uuid, uuid)',
    'public.set_campaign_audience(uuid, text, uuid, uuid)',
    'public.add_campaign_contacts(uuid, jsonb)',
    'public.remove_campaign_contact(uuid, uuid)',
    'public.set_campaign_contacts(uuid, jsonb)',
    'public.set_campaign_playbook(uuid, uuid, text, integer)',
    'public.set_campaign_schedule(uuid, jsonb, text)',
    'public.set_campaign_status(uuid, text)',
    'public.record_compliance_signoff(text, text, date, text)'
  ] loop
    execute format('revoke execute on function %s from public, anon', f);
    execute format('grant execute on function %s to authenticated, service_role', f);
  end loop;
end;
$$;
