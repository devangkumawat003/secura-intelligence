-- P3 data spine 3/6: ingestion (imports, mentions) and event series/editions.
-- PRD refs: 10.4 (five steps), FR-SRC-8/9, FR-EVT-1/2/4, G.2 Ingestion, G.5.
-- activity_quarantine is outreach and is ON HOLD (owner decision, 29 Oct 2026).

create table public.import_batch (
  id uuid primary key default gen_random_uuid(),
  file_name text not null,
  import_kind text not null check (import_kind in ('agency_list', 'speaker_list', 'exhibitor_list', 'contact_list')),
  column_map jsonb,
  row_count integer not null default 0,
  status text not null default 'uploaded' check (status in ('uploaded', 'mapped', 'previewed', 'approved', 'discarded')),
  uploaded_by uuid references public.app_user (id) default auth.uid(),
  approved_by uuid references public.app_user (id),
  approved_at timestamptz,
  created_at timestamptz not null default now(),
  created_by uuid default auth.uid(),
  updated_at timestamptz not null default now()
);

create table public.import_row (
  id uuid primary key default gen_random_uuid(),
  batch_id uuid not null references public.import_batch (id),
  row_number integer not null check (row_number > 0),
  raw jsonb not null,
  status text not null default 'pending' check (status in ('pending', 'matched', 'review', 'new', 'skipped', 'error')),
  error text,
  created_at timestamptz not null default now(),
  created_by uuid default auth.uid(),
  updated_at timestamptz not null default now(),
  unique (batch_id, row_number)
);

-- raw is never edited after upload (G.3).
create or replace function public.import_row_guard()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.raw is distinct from old.raw then
    raise exception 'import_row.raw is never edited after upload' using errcode = 'P0001';
  end if;
  new.updated_at := now();
  return new;
end;
$$;
create trigger import_row_guard before update on public.import_row
  for each row execute function public.import_row_guard();

alter table public.account
  add constraint account_created_from_import_row_fk
  foreign key (created_from_import_row_id) references public.import_row (id);

-- ---------------------------------------------------------------------------
-- Events: series (what repeats) and editions (one occurrence) (FR-EVT-1/2).
-- ---------------------------------------------------------------------------
create table public.event_series (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) > 0),
  aliases text[] not null default '{}',
  organiser_account_id uuid references public.account (id),
  event_type text check (event_type in ('conference', 'expo', 'webinar', 'roundtable', 'summit')),
  cadence text not null default 'annual' check (cadence in ('annual', 'biennial', 'irregular', 'one_off')),
  usual_month smallint check (usual_month between 1 and 12),
  usual_city text,
  usual_country_code text check (usual_country_code ~ '^[A-Z]{2}$'),
  website text,
  relevance_tier smallint check (relevance_tier between 1 and 3),
  created_at timestamptz not null default now(),
  created_by uuid default auth.uid(),
  updated_at timestamptz not null default now()
);
create index event_series_name_trgm on public.event_series
  using gin (public.f_unaccent(lower(name)) extensions.gin_trgm_ops);

create table public.event_edition (
  id uuid primary key default gen_random_uuid(),
  series_id uuid not null references public.event_series (id),
  edition_label text not null,
  year smallint check (year between 1990 and 2100),
  start_date date,
  end_date date,
  date_precision text check (date_precision in ('day', 'month')),
  city text,
  country_code text check (country_code ~ '^[A-Z]{2}$'),
  status text not null default 'expected' check (status in ('expected', 'confirmed', 'past', 'cancelled')),
  url text,
  created_at timestamptz not null default now(),
  created_by uuid default auth.uid(),
  updated_at timestamptz not null default now(),
  unique (series_id, edition_label),
  check (end_date is null or start_date is null or end_date >= start_date)
);

-- ---------------------------------------------------------------------------
-- mention (G.2): names exactly as a source wrote them, then resolved.
-- Exclusive arc on the resolved target (one FK per kind).
-- ---------------------------------------------------------------------------
create table public.mention (
  id uuid primary key default gen_random_uuid(),
  source_item_id uuid references public.source_item (id),
  import_row_id uuid references public.import_row (id),
  entity_kind text not null check (entity_kind in ('account', 'person', 'event')),
  raw_text text not null check (length(trim(raw_text)) > 0),
  text_prefix text,
  text_suffix text,
  normalised_text text,
  context jsonb not null default '{}'::jsonb,
  resolved_account_id uuid references public.account (id),
  resolved_person_id uuid references public.person (id),
  resolved_edition_id uuid references public.event_edition (id),
  resolution text not null default 'proposed' check (resolution in (
    'proposed', 'auto_linked', 'review', 'linked', 'created', 'dismissed')),
  match_score numeric(4, 3) check (match_score between 0 and 1),
  proposed_by uuid default auth.uid(),
  resolved_by uuid references public.app_user (id),
  created_at timestamptz not null default now(),
  created_by uuid default auth.uid(),
  updated_at timestamptz not null default now(),
  check (num_nonnulls(source_item_id, import_row_id) = 1),
  check (
    (entity_kind = 'account' and resolved_person_id is null and resolved_edition_id is null) or
    (entity_kind = 'person' and resolved_account_id is null and resolved_edition_id is null) or
    (entity_kind = 'event' and resolved_account_id is null and resolved_person_id is null)
  ),
  check (resolution not in ('auto_linked', 'linked', 'created')
         or num_nonnulls(resolved_account_id, resolved_person_id, resolved_edition_id) = 1)
);
create index mention_resolution_idx on public.mention (resolution, created_at);
create index mention_source_item_idx on public.mention (source_item_id);
create trigger mention_set_updated_at before update on public.mention
  for each row execute function public.set_updated_at();
