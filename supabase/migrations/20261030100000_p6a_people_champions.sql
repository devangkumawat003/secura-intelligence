-- P6a: people, champions, rank ladders, events & communities, Champion profile.
-- PRD refs: 8.5 (FR-CHAMP-1..8), 8.6 (FR-KUND-1..3), 8.7 (FR-EVT-1..6), 9.6, 9.8,
-- G.2 (champion, event_appearance, community, community_membership).
-- Schema beyond Appendix G: S-local-3 rank ladders (approved 30 Oct 2026).
-- On hold (owner decision 1): champion → Engaged from replies.

insert into public.role_permission (role, permission) values
  ('approver', 'ladder.approve'),
  ('admin', 'ladder.approve')
on conflict do nothing;

-- ---------------------------------------------------------------------------
-- Rank ladders (S-local-3): one per country (+ optional agency type), ranks in
-- order, each mapped to one of five levels (≈ Dock Radar CXO / BU head / Operational).
-- ---------------------------------------------------------------------------
create table public.rank_ladder (
  id uuid primary key default gen_random_uuid(),
  country_code text not null check (country_code ~ '^[A-Z]{2}$'),
  agency_type text check (agency_type in (
    'police_local', 'police_national', 'ministry_of_interior', 'fire', 'ministry_of_defence',
    'emergency_management', 'search_and_rescue', 'corrections', 'campus_public_safety', 'ems')),
  name text not null check (length(trim(name)) > 0),
  status text not null default 'draft' check (status in ('draft', 'approved', 'retired')),
  sources text[] not null default '{}',
  drafted_via text not null default 'manual' check (drafted_via in ('manual', 'ai')),
  notes text,
  approved_by uuid references public.app_user (id),
  approved_at timestamptz,
  created_at timestamptz not null default now(),
  created_by uuid default auth.uid(),
  updated_at timestamptz not null default now()
);
create unique index rank_ladder_one_approved
  on public.rank_ladder (country_code, coalesce(agency_type, '*')) where status = 'approved';
create trigger rank_ladder_set_updated_at before update on public.rank_ladder
  for each row execute function public.set_updated_at();

create table public.rank_ladder_step (
  id uuid primary key default gen_random_uuid(),
  ladder_id uuid not null references public.rank_ladder (id) on delete cascade,
  sort_order integer not null check (sort_order >= 0),
  rank_title text not null check (length(trim(rank_title)) > 0),
  rank_title_en text,
  aliases text[] not null default '{}',
  level text not null check (level in ('agency_head', 'command_staff', 'unit_lead', 'operator', 'civilian')),
  created_at timestamptz not null default now(),
  unique (ladder_id, sort_order)
);

-- A job's seniority level: from an approved ladder, a title pattern, or set by hand (manual wins).
alter table public.employment
  add column seniority_level text check (seniority_level in ('agency_head', 'command_staff', 'unit_lead', 'operator', 'civilian')),
  add column seniority_source text check (seniority_source in ('ladder', 'title_pattern', 'manual')),
  add column ladder_step_id uuid references public.rank_ladder_step (id) on delete set null;
comment on column public.employment.seniority_tier is 'Deprecated (P6a): use seniority_level / seniority_source.';

-- save_rank_ladder: create a draft, or replace the steps of a draft. An approved
-- ladder is never edited in place: saving it creates a new draft to approve.
create or replace function public.save_rank_ladder(
  p_ladder_id uuid,
  p_country_code text,
  p_agency_type text,
  p_name text,
  p_steps jsonb,
  p_sources text[] default '{}',
  p_notes text default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid := p_ladder_id;
  v_status text;
  v_step jsonb;
  v_i integer := 0;
begin
  perform public.require_permission('evidence.write');
  if jsonb_typeof(p_steps) <> 'array' or jsonb_array_length(p_steps) = 0 then
    raise exception 'a ladder needs at least one rank' using errcode = 'P0001';
  end if;

  if v_id is not null then
    select status into v_status from public.rank_ladder where id = v_id for update;
    if not found then
      raise exception 'ladder not found' using errcode = 'P0002';
    end if;
    if v_status <> 'draft' then
      v_id := null; -- approved/retired: save as a new draft instead
    end if;
  end if;

  if v_id is null then
    insert into public.rank_ladder (country_code, agency_type, name, sources, notes)
    values (upper(p_country_code), p_agency_type, trim(p_name), coalesce(p_sources, '{}'), p_notes)
    returning id into v_id;
  else
    update public.rank_ladder
       set country_code = upper(p_country_code), agency_type = p_agency_type, name = trim(p_name),
           sources = coalesce(p_sources, '{}'), notes = p_notes
     where id = v_id;
    delete from public.rank_ladder_step where ladder_id = v_id;
  end if;

  for v_step in select * from jsonb_array_elements(p_steps) loop
    insert into public.rank_ladder_step (ladder_id, sort_order, rank_title, rank_title_en, aliases, level)
    values (
      v_id, v_i, trim(v_step ->> 'rank_title'), nullif(trim(v_step ->> 'rank_title_en'), ''),
      coalesce((select array_agg(trim(a)) from jsonb_array_elements_text(coalesce(v_step -> 'aliases', '[]'::jsonb)) a
                where trim(a) <> ''), '{}'),
      v_step ->> 'level');
    v_i := v_i + 1;
  end loop;

  perform public.write_audit('rank_ladder', v_id, null, null,
    jsonb_build_object('country', p_country_code, 'agency_type', p_agency_type, 'steps', jsonb_array_length(p_steps)),
    'ui', null, null);
  return v_id;
end;
$$;

-- approve_rank_ladder: approver/admin. Retires the previously approved ladder for the same country + type.
create or replace function public.approve_rank_ladder(p_ladder_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_l public.rank_ladder%rowtype;
begin
  perform public.require_permission('ladder.approve');
  select * into v_l from public.rank_ladder where id = p_ladder_id for update;
  if not found then
    raise exception 'ladder not found' using errcode = 'P0002';
  end if;
  if v_l.status <> 'draft' then
    raise exception 'only a draft ladder can be approved' using errcode = 'P0001';
  end if;
  update public.rank_ladder set status = 'retired'
   where status = 'approved' and country_code = v_l.country_code
     and coalesce(agency_type, '*') = coalesce(v_l.agency_type, '*');
  update public.rank_ladder set status = 'approved', approved_by = (select auth.uid()), approved_at = now()
   where id = p_ladder_id;
  perform public.write_audit('rank_ladder', p_ladder_id, 'status', to_jsonb('draft'::text), to_jsonb('approved'::text), 'ui', null, null);
end;
$$;

create or replace function public.retire_rank_ladder(p_ladder_id uuid, p_reason text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_old text;
begin
  perform public.require_permission('ladder.approve');
  select status into v_old from public.rank_ladder where id = p_ladder_id for update;
  if not found then
    raise exception 'ladder not found' using errcode = 'P0002';
  end if;
  update public.rank_ladder set status = 'retired' where id = p_ladder_id;
  perform public.write_audit('rank_ladder', p_ladder_id, 'status', to_jsonb(v_old), to_jsonb('retired'::text), 'ui', p_reason, null);
end;
$$;

-- set_employment_level: the app's ladder/title matcher (people/rules) or a person sets the level.
-- A level set by hand is never overwritten by automation (precedence ladder).
create or replace function public.set_employment_level(
  p_employment_id uuid,
  p_level text,
  p_source text,
  p_ladder_step_id uuid default null
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_old_level text;
  v_old_source text;
begin
  perform public.require_permission('evidence.write');
  if p_source not in ('ladder', 'title_pattern', 'manual') then
    raise exception 'unknown level source %', p_source using errcode = '22023';
  end if;
  select seniority_level, seniority_source into v_old_level, v_old_source
  from public.employment where id = p_employment_id for update;
  if not found then
    raise exception 'job not found' using errcode = 'P0002';
  end if;
  if v_old_source = 'manual' and p_source <> 'manual' then
    return false;
  end if;
  update public.employment
     set seniority_level = p_level,
         seniority_source = case when p_level is null then null else p_source end,
         ladder_step_id = case when p_source = 'ladder' then p_ladder_step_id end
   where id = p_employment_id;
  if v_old_level is distinct from p_level and p_source = 'manual' then
    perform public.write_audit('employment', p_employment_id, 'seniority_level', to_jsonb(v_old_level), to_jsonb(p_level), 'ui', null, null);
  end if;
  return true;
end;
$$;

-- ---------------------------------------------------------------------------
-- Work emails (FR-CHAMP-1; NFR-4: work emails only)
-- ---------------------------------------------------------------------------
create or replace function public.add_person_email(p_person_id uuid, p_email text, p_status text default 'risky')
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
begin
  perform public.require_permission('evidence.write');
  insert into public.person_email (person_id, email, status, verified_by, verified_at)
  values (p_person_id, lower(trim(p_email)), coalesce(p_status, 'risky'),
    case when p_status = 'valid' then (select auth.uid()) end,
    case when p_status = 'valid' then now() end)
  returning id into v_id;
  perform public.write_audit('person_email', v_id, null, null, jsonb_build_object('person', p_person_id, 'status', p_status), 'ui', null, null);
  return v_id;
end;
$$;

create or replace function public.set_email_status(p_email_id uuid, p_status text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_old text;
begin
  perform public.require_permission('evidence.write');
  select status into v_old from public.person_email where id = p_email_id for update;
  if not found then
    raise exception 'email not found' using errcode = 'P0002';
  end if;
  update public.person_email
     set status = p_status,
         verified_by = case when p_status = 'valid' then (select auth.uid()) else verified_by end,
         verified_at = case when p_status = 'valid' then now() else verified_at end
   where id = p_email_id;
  perform public.write_audit('person_email', p_email_id, 'status', to_jsonb(v_old), to_jsonb(p_status), 'ui', null, null);
end;
$$;

-- ---------------------------------------------------------------------------
-- Jobs: verify still in role, end, move (FR-CHAMP-6, FR-CHAMP-8 by hand, journey 6.4)
-- ---------------------------------------------------------------------------
create or replace function public.verify_employment(p_employment_id uuid, p_claim_id uuid default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.require_permission('evidence.write');
  update public.employment
     set last_verified_at = now(), verified_by_claim_id = coalesce(p_claim_id, verified_by_claim_id)
   where id = p_employment_id and end_date is null;
  if not found then
    raise exception 'current job not found' using errcode = 'P0002';
  end if;
  perform public.write_audit('employment', p_employment_id, 'last_verified_at', null, to_jsonb(now()), 'ui', null, null);
end;
$$;

-- ---------------------------------------------------------------------------
-- champion (G.2): person × agency × program, created only from a Confirmed proof.
-- ---------------------------------------------------------------------------
create table public.champion (
  id uuid primary key default gen_random_uuid(),
  person_id uuid not null references public.person (id),
  agency_account_id uuid not null references public.account (id),
  employment_id uuid references public.employment (id),
  champion_role text check (champion_role in ('researching', 'evaluating', 'running')),
  buying_role text check (buying_role in ('champion', 'coach', 'influencer', 'economic_buyer', 'user')),
  status text not null default 'candidate' check (status in ('candidate', 'engaged', 'champion', 'lost')),
  program text not null default 'dfr' check (program in ('dfr')),
  evidence_claim_id uuid not null references public.claim (id),
  owner_user_id uuid references public.app_user (id),
  lost_reason text,
  created_at timestamptz not null default now(),
  created_by uuid default auth.uid(),
  updated_at timestamptz not null default now(),
  unique (person_id, agency_account_id, program),
  check (status <> 'lost' or lost_reason is not null)
);
create index champion_agency_idx on public.champion (agency_account_id, status);
create trigger champion_set_updated_at before update on public.champion
  for each row execute function public.set_updated_at();

-- create_champion (9.8: Candidate only from a Confirmed proof-of-involvement claim; DB-enforced).
create or replace function public.create_champion(
  p_person_id uuid,
  p_agency_account_id uuid,
  p_evidence_claim_id uuid,
  p_champion_role text default null,
  p_buying_role text default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_c public.claim%rowtype;
  v_job uuid;
  v_id uuid;
begin
  perform public.require_permission('evidence.write');
  select * into v_c from public.claim where id = p_evidence_claim_id;
  if not found then
    raise exception 'proof fact not found' using errcode = 'P0002';
  end if;
  if v_c.claim_type not in ('person_role', 'appearance') or v_c.subject_person_id is distinct from p_person_id then
    raise exception 'the proof must be a fact about this person''s role or appearance' using errcode = 'P0001';
  end if;
  if coalesce(v_c.confidence_override, v_c.confidence) <> 'confirmed' then
    raise exception 'only a proven fact can make someone a candidate champion' using errcode = 'P0001', hint = 'not_confirmed';
  end if;
  if v_c.status = 'archived' then
    raise exception 'the proof fact is archived' using errcode = 'P0001';
  end if;

  select e.id into v_job from public.employment e
   where e.person_id = p_person_id and e.account_id = p_agency_account_id and e.end_date is null;

  insert into public.champion (person_id, agency_account_id, employment_id, champion_role, buying_role,
    evidence_claim_id, owner_user_id)
  values (p_person_id, p_agency_account_id, v_job, p_champion_role, p_buying_role,
    p_evidence_claim_id, (select auth.uid()))
  returning id into v_id;

  perform public.write_audit('champion', v_id, 'status', null, to_jsonb('candidate'::text), 'ui', null, null);
  return v_id;
end;
$$;

create or replace function public.set_champion_roles(p_champion_id uuid, p_champion_role text, p_buying_role text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_old jsonb;
begin
  perform public.require_permission('evidence.write');
  select jsonb_build_object('champion_role', champion_role, 'buying_role', buying_role) into v_old
  from public.champion where id = p_champion_id for update;
  if v_old is null then
    raise exception 'champion not found' using errcode = 'P0002';
  end if;
  update public.champion set champion_role = p_champion_role, buying_role = p_buying_role where id = p_champion_id;
  perform public.write_audit('champion', p_champion_id, 'roles', v_old,
    jsonb_build_object('champion_role', p_champion_role, 'buying_role', p_buying_role), 'ui', null, null);
end;
$$;

-- promote_champion (9.8 step 3): approver/admin; from candidate or engaged.
create or replace function public.promote_champion(p_champion_id uuid, p_reason text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_old text;
begin
  perform public.require_permission('champion.promote');
  if coalesce(trim(p_reason), '') = '' then
    raise exception 'say why they are a champion' using errcode = 'P0001';
  end if;
  select status into v_old from public.champion where id = p_champion_id for update;
  if not found then
    raise exception 'champion not found' using errcode = 'P0002';
  end if;
  if v_old not in ('candidate', 'engaged') then
    raise exception 'only a candidate or engaged person can be promoted' using errcode = 'P0001';
  end if;
  update public.champion set status = 'champion' where id = p_champion_id;
  perform public.write_audit('champion', p_champion_id, 'status', to_jsonb(v_old), to_jsonb('champion'::text), 'ui', p_reason, null);
end;
$$;

-- mark_champion_lost (9.8 step 4): approver/admin (said no / left). Nothing leaves Lost.
create or replace function public.mark_champion_lost(p_champion_id uuid, p_reason text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_old text;
begin
  perform public.require_permission('champion.promote');
  if coalesce(trim(p_reason), '') = '' then
    raise exception 'say why' using errcode = 'P0001';
  end if;
  select status into v_old from public.champion where id = p_champion_id for update;
  if not found then
    raise exception 'champion not found' using errcode = 'P0002';
  end if;
  if v_old = 'lost' then
    return;
  end if;
  update public.champion set status = 'lost', lost_reason = trim(p_reason) where id = p_champion_id;
  perform public.write_audit('champion', p_champion_id, 'status', to_jsonb(v_old), to_jsonb('lost'::text), 'ui', p_reason, null);
end;
$$;

-- end_employment: closes a job; champions placed by it become Lost ("left the role").
create or replace function public.end_employment(p_employment_id uuid, p_end_date date, p_reason text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_e public.employment%rowtype;
  v_ch uuid;
begin
  perform public.require_permission('evidence.write');
  select * into v_e from public.employment where id = p_employment_id for update;
  if not found or v_e.end_date is not null then
    raise exception 'current job not found' using errcode = 'P0002';
  end if;
  update public.employment set end_date = coalesce(p_end_date, current_date) where id = p_employment_id;
  perform public.write_audit('employment', p_employment_id, 'end_date', null, to_jsonb(coalesce(p_end_date, current_date)), 'ui', p_reason, null);

  for v_ch in
    select c.id from public.champion c
     where c.status <> 'lost'
       and (c.employment_id = p_employment_id or (c.person_id = v_e.person_id and c.agency_account_id = v_e.account_id))
  loop
    update public.champion set status = 'lost', lost_reason = coalesce(nullif(trim(p_reason), ''), 'Left the role') where id = v_ch;
    perform public.write_audit('champion', v_ch, 'status', null, to_jsonb('lost'::text), 'ui', coalesce(p_reason, 'Left the role'), null);
  end loop;
end;
$$;

-- move_person (journey 6.4, FR-CHAMP-8 by hand): end the old job (old champion → Lost)
-- and open the new one, in one transaction. The person keeps their history.
create or replace function public.move_person(
  p_from_employment_id uuid,
  p_end_date date,
  p_new_account_id uuid,
  p_title text default null,
  p_title_native text default null,
  p_unit text default null,
  p_start_date date default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_person uuid;
  v_new uuid;
begin
  perform public.require_permission('evidence.write');
  select person_id into v_person from public.employment where id = p_from_employment_id;
  if v_person is null then
    raise exception 'current job not found' using errcode = 'P0002';
  end if;
  perform public.end_employment(p_from_employment_id, p_end_date, 'Moved to another organisation');
  insert into public.employment (person_id, account_id, title, title_native, unit, start_date, last_verified_at)
  values (v_person, p_new_account_id, p_title, p_title_native, p_unit, coalesce(p_start_date, p_end_date), now())
  returning id into v_new;
  perform public.write_audit('employment', v_new, null, null,
    jsonb_build_object('person', v_person, 'account', p_new_account_id, 'moved_from', p_from_employment_id), 'ui', null, null);
  return v_new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Events & communities (FR-EVT-3, FR-EVT-6): each backed by a fact.
-- ---------------------------------------------------------------------------
create table public.event_appearance (
  id uuid primary key default gen_random_uuid(),
  edition_id uuid not null references public.event_edition (id),
  person_id uuid not null references public.person (id),
  role text not null check (role in ('speaker', 'panellist', 'attendee', 'exhibitor', 'organiser')),
  topic text,
  evidence_claim_id uuid references public.claim (id),
  created_at timestamptz not null default now(),
  created_by uuid default auth.uid(),
  updated_at timestamptz not null default now(),
  unique (edition_id, person_id, role)
);

create table public.community (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) > 0),
  community_type text check (community_type in ('association', 'working_group', 'online_group', 'standards_body', 'alumni', 'other')),
  platform text,
  url text,
  created_at timestamptz not null default now(),
  created_by uuid default auth.uid(),
  updated_at timestamptz not null default now()
);
create unique index community_name_unique on public.community (public.f_unaccent(lower(name)));

create table public.community_membership (
  id uuid primary key default gen_random_uuid(),
  community_id uuid not null references public.community (id),
  person_id uuid not null references public.person (id),
  role text,
  since date,
  until date,
  evidence_claim_id uuid references public.claim (id),
  created_at timestamptz not null default now(),
  created_by uuid default auth.uid(),
  updated_at timestamptz not null default now(),
  check (until is null or since is null or until >= since)
);
create unique index community_membership_open on public.community_membership (community_id, person_id) where until is null;

create or replace function public.add_appearance(
  p_person_id uuid,
  p_edition_id uuid,
  p_role text,
  p_topic text default null,
  p_evidence_claim_id uuid default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
begin
  perform public.require_permission('evidence.write');
  if p_evidence_claim_id is not null and not exists (
    select 1 from public.claim c where c.id = p_evidence_claim_id and c.subject_person_id = p_person_id
  ) then
    raise exception 'the proof must be a fact about this person' using errcode = 'P0001';
  end if;
  insert into public.event_appearance (edition_id, person_id, role, topic, evidence_claim_id)
  values (p_edition_id, p_person_id, p_role, nullif(trim(p_topic), ''), p_evidence_claim_id)
  returning id into v_id;
  perform public.write_audit('event_appearance', v_id, null, null,
    jsonb_build_object('person', p_person_id, 'edition', p_edition_id, 'role', p_role), 'ui', null, null);
  return v_id;
end;
$$;

create or replace function public.create_community(p_name text, p_type text default null, p_platform text default null, p_url text default null)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
begin
  perform public.require_permission('evidence.write');
  insert into public.community (name, community_type, platform, url)
  values (trim(p_name), p_type, nullif(trim(p_platform), ''), nullif(trim(p_url), ''))
  returning id into v_id;
  perform public.write_audit('community', v_id, null, null, jsonb_build_object('name', p_name), 'ui', null, null);
  return v_id;
end;
$$;

create or replace function public.add_membership(
  p_person_id uuid,
  p_community_id uuid,
  p_role text default null,
  p_since date default null,
  p_evidence_claim_id uuid default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
begin
  perform public.require_permission('evidence.write');
  if p_evidence_claim_id is not null and not exists (
    select 1 from public.claim c where c.id = p_evidence_claim_id and c.subject_person_id = p_person_id
  ) then
    raise exception 'the proof must be a fact about this person' using errcode = 'P0001';
  end if;
  insert into public.community_membership (community_id, person_id, role, since, evidence_claim_id)
  values (p_community_id, p_person_id, nullif(trim(p_role), ''), p_since, p_evidence_claim_id)
  returning id into v_id;
  perform public.write_audit('community_membership', v_id, null, null,
    jsonb_build_object('person', p_person_id, 'community', p_community_id), 'ui', null, null);
  return v_id;
end;
$$;

-- ---------------------------------------------------------------------------
-- Champion profile (the PRD's "kundali", FR-KUND-1..3): one row per profile item
-- for a person — their facts (role, statements, past work, team, network paths),
-- event appearances and community memberships — each with where it came from.
-- ---------------------------------------------------------------------------
create view public.v_champion_profile
with (security_invoker = true) as
select c.subject_person_id as person_id,
       'fact'::text as item_kind,
       c.claim_type as item_type,
       c.id as claim_id,
       null::uuid as item_id,
       c.value,
       c.event_date,
       c.date_precision,
       coalesce(c.confidence_override, c.confidence) as confidence,
       c.subject_account_id as account_id,
       c.created_at
from public.claim c
where c.subject_person_id is not null
  and c.status <> 'archived'
  and c.claim_type in ('person_role', 'kundali.statement', 'kundali.past_work', 'kundali.team', 'kundali.network_path')
union all
select ea.person_id, 'appearance', ea.role, ea.evidence_claim_id, ea.id,
       jsonb_build_object('edition_id', ea.edition_id, 'series', s.name, 'edition', ed.edition_label,
                          'city', ed.city, 'topic', ea.topic),
       ed.start_date, ed.date_precision, null, null, ea.created_at
from public.event_appearance ea
join public.event_edition ed on ed.id = ea.edition_id
join public.event_series s on s.id = ed.series_id
union all
select cm.person_id, 'membership', coalesce(cm.role, 'member'), cm.evidence_claim_id, cm.id,
       jsonb_build_object('community_id', cm.community_id, 'community', co.name, 'until', cm.until),
       cm.since, case when cm.since is null then null else 'day' end, null, null, cm.created_at
from public.community_membership cm
join public.community co on co.id = cm.community_id;

-- The account profile now counts real candidates (status candidate or above, not lost).
create or replace view public.v_dfr_account_profile
with (security_invoker = true) as
with stage_claims as (
  select c.id, c.subject_account_id, c.stage, c.event_date,
         to_char(c.event_date, 'YYYY-MM') as ym,
         array_position(array['ended', 'expanded', 'deployed', 'procurement', 'pilot', 'intent'], c.stage) as ladder
  from public.claim c
  where c.claim_type = 'stage'
    and c.program = 'dfr'
    and c.status <> 'archived'
    and c.event_date is not null
    and c.subject_account_id is not null
    and coalesce(c.confidence_override, c.confidence) = 'confirmed'
),
anchor as (
  select distinct on (subject_account_id)
         subject_account_id, id as anchor_claim_id, stage, event_date
  from stage_claims
  order by subject_account_id, ym desc, ladder asc, event_date desc
),
anchor_evidence as (
  select e.claim_id, max(coalesce(si.publish_date, si.fetched_at::date)) as latest
  from public.claim_evidence e
  join public.source_item si on si.id = e.source_item_id
  group by e.claim_id
),
claims_per_account as (
  select c.subject_account_id, count(*) as claim_count, max(c.created_at) as last_claim_at
  from public.claim c
  where c.subject_account_id is not null and c.status <> 'archived'
  group by c.subject_account_id
),
alias_counts as (
  select al.account_id, count(*) as alias_count from public.account_alias al group by al.account_id
),
champion_counts as (
  select ch.agency_account_id, count(*) as candidate_count
  from public.champion ch
  where ch.status <> 'lost'
  group by ch.agency_account_id
)
select a.id as account_id,
       a.canonical_name,
       a.native_name,
       a.kind,
       a.country_code,
       a.region,
       a.domain,
       a.parent_account_id,
       a.owner_user_id,
       p.agency_type,
       p.size_band,
       coalesce(p.fit_override, p.tier) as tier,
       p.tier as computed_tier,
       p.fit_override,
       p.score,
       an.stage,
       an.anchor_claim_id,
       an.event_date as stage_event_date,
       (an.stage = 'deployed' and (ae.latest is null or ae.latest < (current_date - interval '12 months')::date))
         as stage_stale,
       coalesce(cpa.claim_count, 0) as claim_count,
       cpa.last_claim_at,
       coalesce(ac.alias_count, 0) as alias_count,
       coalesce(cc.candidate_count, 0)::integer as candidate_count
from public.account a
left join public.account_dfr_profile p on p.account_id = a.id
left join anchor an on an.subject_account_id = a.id
left join anchor_evidence ae on ae.claim_id = an.anchor_claim_id
left join claims_per_account cpa on cpa.subject_account_id = a.id
left join alias_counts ac on ac.account_id = a.id
left join champion_counts cc on cc.agency_account_id = a.id
where a.merged_into_id is null;

-- ---------------------------------------------------------------------------
-- Privileges + RLS (G.6)
-- ---------------------------------------------------------------------------
do $$
declare
  t text;
begin
  foreach t in array array['rank_ladder', 'rank_ladder_step', 'champion', 'event_appearance', 'community', 'community_membership'] loop
    execute format('revoke all on public.%I from anon', t);
    execute format('revoke insert, update, delete, truncate on public.%I from authenticated', t);
    execute format('grant select on public.%I to authenticated', t);
    execute format('alter table public.%I enable row level security', t);
    execute format(
      'create policy %I on public.%I for select to authenticated using ((select public.authorize(''evidence.write'')))',
      t || '_read', t);
  end loop;
end;
$$;

revoke all on public.v_champion_profile from anon;
grant select on public.v_champion_profile to authenticated;

do $$
declare
  f text;
begin
  foreach f in array array[
    'public.save_rank_ladder(uuid, text, text, text, jsonb, text[], text)',
    'public.approve_rank_ladder(uuid)',
    'public.retire_rank_ladder(uuid, text)',
    'public.set_employment_level(uuid, text, text, uuid)',
    'public.add_person_email(uuid, text, text)',
    'public.set_email_status(uuid, text)',
    'public.verify_employment(uuid, uuid)',
    'public.create_champion(uuid, uuid, uuid, text, text)',
    'public.set_champion_roles(uuid, text, text)',
    'public.promote_champion(uuid, text)',
    'public.mark_champion_lost(uuid, text)',
    'public.end_employment(uuid, date, text)',
    'public.move_person(uuid, date, uuid, text, text, text, date)',
    'public.add_appearance(uuid, uuid, text, text, uuid)',
    'public.create_community(text, text, text, text)',
    'public.add_membership(uuid, uuid, text, date, uuid)'
  ] loop
    execute format('revoke execute on function %s from public, anon', f);
    execute format('grant execute on function %s to authenticated, service_role', f);
  end loop;
end;
$$;
