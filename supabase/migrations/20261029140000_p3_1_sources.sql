-- P3 data spine 1/6: shared helpers, sources and immutable source items.
-- PRD refs: 10.4–10.5 (evidence layer), FR-SRC-1, FR-SRC-5, FR-SRC-6, FR-SRC-13,
-- 9.1 (origins), G.2 (source, source_item), G.4 (origin root, immutability).

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------

-- Immutable unaccent wrapper so it can be used in indexes (pg_trgm matching, FR-ACCT-1).
create or replace function public.f_unaccent(text)
returns text
language sql
immutable
parallel safe
strict
set search_path = ''
as $$ select extensions.unaccent('extensions.unaccent'::regdictionary, $1) $$;

-- Raises 42501 unless the caller holds the permission (G.6).
create or replace function public.require_permission(p_permission text)
returns void
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.authorize(p_permission) then
    raise exception 'Not allowed: %', p_permission using errcode = '42501';
  end if;
end;
$$;
revoke execute on function public.require_permission(text) from public, anon, authenticated;

-- True for server jobs using the service-role key (collectors, webhook).
create or replace function public.is_service_role()
returns boolean
language sql
stable
set search_path = ''
as $$ select coalesce((select auth.role()) = 'service_role', false) $$;

-- New permissions introduced by P3 RPCs.
insert into public.role_permission (role, permission) values
  ('admin', 'record.create_unsourced'),  -- FR-ACCT-7: admin may create without a source, with an audited reason
  ('lead', 'record.merge'),              -- G.5 merges
  ('admin', 'record.merge')
on conflict do nothing;

-- ---------------------------------------------------------------------------
-- source (G.2, FR-SRC-1): where we look
-- ---------------------------------------------------------------------------
create table public.source (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) > 0),
  source_type text not null check (source_type in (
    'partner_case_study', 'news', 'tender', 'regulator', 'agency_site',
    'council_minutes', 'event_site', 'community')),
  default_tier text not null check (default_tier in ('primary', 'strong', 'weak')),
  region text,
  language text,
  cadence text,
  owner_user_id uuid references public.app_user (id),
  last_run_at timestamptz,
  kill_switch boolean not null default false,
  created_at timestamptz not null default now(),
  created_by uuid default auth.uid(),
  updated_at timestamptz not null default now()
);
create trigger source_set_updated_at before update on public.source
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- source_item (G.2, FR-SRC-5/6/13): one saved version of one page.
-- Never edited, except the origin link (copy/translation/summary of a root)
-- and is_primary_publisher, which a person sets after reading the page.
-- The text snapshot lives in Storage bucket `snapshots` at snapshot_path.
-- ---------------------------------------------------------------------------
create table public.source_item (
  id uuid primary key default gen_random_uuid(),
  source_id uuid references public.source (id),
  url text not null,
  normalized_url text not null,
  title text,
  publisher text,
  publish_date date,
  language text,
  tier text not null check (tier in ('primary', 'strong', 'weak')),
  is_primary_publisher boolean not null default false,
  origin_item_id uuid references public.source_item (id),
  derivation text check (derivation in ('copy', 'translation', 'summary')),
  supersedes_item_id uuid references public.source_item (id),
  content_hash text not null check (content_hash ~ '^[0-9a-f]{64}$'),
  snapshot_path text,
  fetched_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  created_by uuid default auth.uid(),
  updated_at timestamptz not null default now(),
  unique (normalized_url, content_hash),
  check ((origin_item_id is null) = (derivation is null)),
  check (origin_item_id is null or origin_item_id <> id)
);
create index source_item_content_hash_idx on public.source_item (content_hash);
create index source_item_origin_idx on public.source_item (origin_item_id);
create index source_item_normalized_url_idx on public.source_item (normalized_url, fetched_at desc);

-- G.4: origins always point to the root; content is immutable.
create or replace function public.source_item_guard()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'UPDATE' then
    if (new.url, new.normalized_url, new.content_hash, new.snapshot_path, new.tier,
        new.source_id, new.supersedes_item_id, new.fetched_at, new.publish_date, new.title, new.publisher, new.language)
       is distinct from
       (old.url, old.normalized_url, old.content_hash, old.snapshot_path, old.tier,
        old.source_id, old.supersedes_item_id, old.fetched_at, old.publish_date, old.title, old.publisher, old.language) then
      raise exception 'source_item is immutable; a changed page is a new item (supersedes_item_id)'
        using errcode = 'P0001';
    end if;
  end if;

  if new.origin_item_id is not null then
    if exists (select 1 from public.source_item t where t.id = new.origin_item_id and t.origin_item_id is not null) then
      raise exception 'origin must be the root original, not a copy of another page'
        using errcode = 'P0001';
    end if;
    if exists (select 1 from public.source_item c where c.origin_item_id = new.id) then
      raise exception 'other pages copy this item; mark them against the root instead'
        using errcode = 'P0001';
    end if;
  end if;

  new.updated_at := now();
  return new;
end;
$$;
create trigger source_item_guard before insert or update on public.source_item
  for each row execute function public.source_item_guard();

-- ---------------------------------------------------------------------------
-- Snapshot storage: private bucket; members read and add, nobody overwrites.
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('snapshots', 'snapshots', false)
on conflict (id) do nothing;

create policy snapshots_read on storage.objects
  for select to authenticated
  using (bucket_id = 'snapshots' and (select public.authorize('evidence.write')));

create policy snapshots_insert on storage.objects
  for insert to authenticated
  with check (bucket_id = 'snapshots' and (select public.authorize('evidence.write')));
