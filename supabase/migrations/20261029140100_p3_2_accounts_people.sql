-- P3 data spine 2/6: accounts and people.
-- PRD refs: FR-UNIV-1/2, FR-ACCT-1..10, FR-CHAMP-1/5/6, 9.9, 9.11, G.2, G.4, G.5.

-- ---------------------------------------------------------------------------
-- account: one golden record per organisation (FR-ACCT-7: created only by
-- create_account(); merges set merged_into_id; nothing is deleted).
-- ---------------------------------------------------------------------------
create table public.account (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in (
    'agency', 'parent_body', 'si', 'dsp', 'vendor', 'association', 'enterprise', 'other')),
  canonical_name text not null check (length(trim(canonical_name)) > 0),
  native_name text,
  country_code text check (country_code ~ '^[A-Z]{2}$'),
  region text,
  parent_account_id uuid references public.account (id),
  domain text,
  owner_user_id uuid references public.app_user (id),
  locked_fields text[] not null default '{}',
  merged_into_id uuid references public.account (id),
  created_from_item_id uuid references public.source_item (id),
  created_from_import_row_id uuid, -- FK added with import_row (3/6)
  created_at timestamptz not null default now(),
  created_by uuid default auth.uid(),
  updated_at timestamptz not null default now(),
  check (merged_into_id is null or merged_into_id <> id),
  check (parent_account_id is null or parent_account_id <> id)
);
create index account_name_trgm on public.account
  using gin (public.f_unaccent(lower(canonical_name)) extensions.gin_trgm_ops);
create index account_parent_idx on public.account (parent_account_id);
create index account_country_idx on public.account (country_code);
create index account_domain_idx on public.account (lower(domain));
create trigger account_set_updated_at before update on public.account
  for each row execute function public.set_updated_at();

-- G.4: parent_account_id is the only hierarchy; reject cycles.
create or replace function public.account_no_cycle()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.parent_account_id is not null and exists (
    with recursive up as (
      select a.id, a.parent_account_id from public.account a where a.id = new.parent_account_id
      union
      select a.id, a.parent_account_id from public.account a join up on a.id = up.parent_account_id
    )
    select 1 from up where up.id = new.id
  ) then
    raise exception 'parent hierarchy would form a cycle' using errcode = 'P0001';
  end if;
  return new;
end;
$$;
create trigger account_no_cycle before insert or update of parent_account_id on public.account
  for each row execute function public.account_no_cycle();

-- ---------------------------------------------------------------------------
-- account_alias (G.2, FR-ACCT-1): every name an organisation goes by.
-- ---------------------------------------------------------------------------
create table public.account_alias (
  id uuid primary key default gen_random_uuid(),
  account_id uuid not null references public.account (id),
  alias text not null check (length(trim(alias)) > 0),
  language text,
  alias_type text not null default 'other' check (alias_type in (
    'canonical', 'native', 'as_written', 'abbreviation', 'translation', 'former', 'other')),
  source_item_id uuid references public.source_item (id),
  created_at timestamptz not null default now(),
  created_by uuid default auth.uid(),
  updated_at timestamptz not null default now()
);
create unique index account_alias_unique on public.account_alias (account_id, public.f_unaccent(lower(alias)));
create index account_alias_trgm on public.account_alias
  using gin (public.f_unaccent(lower(alias)) extensions.gin_trgm_ops);

-- ---------------------------------------------------------------------------
-- account_relationship (G.2 v0.2.2): non-hierarchy links, dated.
-- evidence_claim_id FK is added with claim (4/6).
-- ---------------------------------------------------------------------------
create table public.account_relationship (
  id uuid primary key default gen_random_uuid(),
  from_account_id uuid not null references public.account (id),
  to_account_id uuid not null references public.account (id),
  rel_type text not null check (rel_type in ('integrator_for', 'dsp_for', 'uses_vendor', 'partner_case_study')),
  evidence_claim_id uuid,
  since date,
  until date,
  created_at timestamptz not null default now(),
  created_by uuid default auth.uid(),
  updated_at timestamptz not null default now(),
  check (from_account_id <> to_account_id),
  check (until is null or since is null or until >= since)
);
create unique index account_relationship_open_unique
  on public.account_relationship (from_account_id, to_account_id, rel_type) where until is null;

-- ---------------------------------------------------------------------------
-- account_dfr_profile (G.2 v0.2.1/v0.2.2): DFR-only fields.
-- score/tier/score_breakdown are written only by the score recompute (P6).
-- ---------------------------------------------------------------------------
create table public.account_dfr_profile (
  account_id uuid primary key references public.account (id),
  agency_type text not null check (agency_type in (
    'police_local', 'police_national', 'ministry_of_interior', 'fire', 'ministry_of_defence',
    'emergency_management', 'search_and_rescue', 'corrections', 'campus_public_safety', 'ems')),
  size_band text check (size_band in ('unit', 'local', 'regional', 'national')), -- [PROPOSED] values
  tier smallint check (tier between 1 and 3),
  score smallint check (score between 0 and 15),
  score_breakdown jsonb,
  score_rule_version uuid references public.rule_version (id),
  fit_override smallint check (fit_override between 1 and 3),
  created_at timestamptz not null default now(),
  created_by uuid default auth.uid(),
  updated_at timestamptz not null default now()
);
create trigger account_dfr_profile_set_updated_at before update on public.account_dfr_profile
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- suppression (9.9, G.2 v0.2.2): never cold-email these.
-- ---------------------------------------------------------------------------
create table public.suppression (
  id uuid primary key default gen_random_uuid(),
  account_id uuid references public.account (id),
  email text,
  email_hash text check (email_hash is null or email_hash ~ '^[0-9a-f]{64}$'),
  reason text not null check (reason in ('customer', 'open_deal', 'do_not_contact', 'opt_out')),
  source text,
  verified_at timestamptz,
  expires_at timestamptz,
  created_at timestamptz not null default now(),
  created_by uuid default auth.uid(),
  updated_at timestamptz not null default now(),
  check (account_id is not null or email is not null or email_hash is not null),
  check (reason not in ('customer', 'open_deal')
         or (source is not null and verified_at is not null and expires_at is not null))
);
create index suppression_account_idx on public.suppression (account_id);
create index suppression_email_idx on public.suppression (lower(email));
create index suppression_hash_idx on public.suppression (email_hash);

-- ---------------------------------------------------------------------------
-- person, person_email, employment (FR-CHAMP-1, G.2 v0.2.2)
-- ---------------------------------------------------------------------------
create table public.person (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (length(trim(full_name)) > 0),
  native_name text,
  linkedin_url text,
  country_code text check (country_code ~ '^[A-Z]{2}$'),
  merged_into_id uuid references public.person (id),
  created_at timestamptz not null default now(),
  created_by uuid default auth.uid(),
  updated_at timestamptz not null default now(),
  check (merged_into_id is null or merged_into_id <> id)
);
create index person_name_trgm on public.person
  using gin (public.f_unaccent(lower(full_name)) extensions.gin_trgm_ops);
create trigger person_set_updated_at before update on public.person
  for each row execute function public.set_updated_at();

create table public.person_email (
  id uuid primary key default gen_random_uuid(),
  person_id uuid not null references public.person (id),
  email text not null check (email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  status text not null default 'risky' check (status in ('valid', 'risky', 'bounced')),
  verified_by uuid references public.app_user (id),
  verified_at timestamptz,
  created_at timestamptz not null default now(),
  created_by uuid default auth.uid(),
  updated_at timestamptz not null default now()
);
create unique index person_email_unique on public.person_email (lower(email));
create index person_email_person_idx on public.person_email (person_id);

create table public.employment (
  id uuid primary key default gen_random_uuid(),
  person_id uuid not null references public.person (id),
  account_id uuid not null references public.account (id),
  title text,
  title_native text,
  unit text,
  seniority_tier text, -- free text until the country rank ladders land (S-local-3, P6)
  start_date date,
  end_date date,
  last_verified_at timestamptz, -- the only home of last_verified_at (G.2 v0.2.2)
  verified_by_claim_id uuid,    -- FK added with claim (4/6)
  created_at timestamptz not null default now(),
  created_by uuid default auth.uid(),
  updated_at timestamptz not null default now(),
  check (end_date is null or start_date is null or end_date >= start_date),
  constraint employment_no_overlap exclude using gist (
    person_id with =,
    account_id with =,
    (coalesce(title, '')) with =,
    daterange(coalesce(start_date, '-infinity'::date), end_date, '[)') with &&
  )
);
create unique index employment_one_current on public.employment (person_id, account_id) where end_date is null;
create index employment_account_idx on public.employment (account_id) where end_date is null;
create trigger employment_set_updated_at before update on public.employment
  for each row execute function public.set_updated_at();
