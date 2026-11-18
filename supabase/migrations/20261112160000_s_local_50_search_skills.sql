-- S-local-50 (owner decision 22, 12 Nov 2026): the Researcher answers from the database.
--   1. search_chunk: an index of what the database knows (saved pages, facts, accounts, people, events, tenders,
--      country facts, Kundlis, AI suggestions), as text chunks with a full-text vector and a local embedding
--      (Ollama bge-m3, 1024 dimensions). Derived data only: never a fact, rebuilt by the indexer job.
--      CRM pages (capture_kind 'crm') are never indexed (owner decisions 8 and 12).
--   2. search_chunks(): hybrid search, full text + vectors fused by reciprocal rank (Supabase hybrid-search pattern).
--   3. agent_skill: versioned skills the Researcher loads by name; created or installed only after a person approves.
--   4. chat_thread.auto_approve_radar: "Auto-approve radar searches for this session". Never covers record changes.

create extension if not exists vector with schema extensions;

-- ---------------------------------------------------------------------------
-- 1. search_chunk
-- ---------------------------------------------------------------------------
create table public.search_chunk (
  id uuid primary key default gen_random_uuid(),
  entity_kind text not null check (entity_kind in
    ('page', 'claim', 'account', 'person', 'event', 'tender', 'country_fact', 'kundli', 'suggestion')),
  entity_id uuid not null,
  chunk_no integer not null default 0 check (chunk_no >= 0),
  account_id uuid references public.account (id),
  country text check (country is null or country ~ '^[A-Z]{2}$'),
  language text,
  title text,
  text text not null check (length(btrim(text)) > 0),
  tsv tsvector generated always as (to_tsvector('simple', public.f_unaccent(lower(coalesce(title, '') || ' ' || text)))) stored,
  embedding extensions.vector(1024),
  embed_model text,
  content_hash text not null,
  -- How sure the source is, in the app's evidence words (rule 9.2) or Pending review for AI suggestions.
  status text,
  published_on date,
  source_item_id uuid references public.source_item (id),
  indexed_at timestamptz not null default now(),
  unique (entity_kind, entity_id, chunk_no)
);
comment on table public.search_chunk is
  'S-local-50: derived search index for the Researcher (RAG). Rebuilt by the indexer; never a fact; CRM pages excluded.';
create index search_chunk_tsv_idx on public.search_chunk using gin (tsv);
create index search_chunk_embedding_idx on public.search_chunk
  using hnsw (embedding extensions.vector_cosine_ops);
create index search_chunk_account_idx on public.search_chunk (account_id);
create index search_chunk_country_idx on public.search_chunk (country, entity_kind);
create index search_chunk_unembedded_idx on public.search_chunk (indexed_at) where embedding is null;

alter table public.search_chunk enable row level security;
revoke all on public.search_chunk from anon;
revoke insert, update, delete, truncate on public.search_chunk from authenticated;
grant select on public.search_chunk to authenticated;
-- Same read check as the source tables (evidence.write is every active role).
create policy search_chunk_read on public.search_chunk for select to authenticated
  using ((select public.authorize('evidence.write')));

-- Where the indexer got to, per kind (incremental runs).
create table public.search_index_state (
  entity_kind text primary key,
  cursor_at timestamptz,
  rows_indexed integer not null default 0,
  updated_at timestamptz not null default now()
);
alter table public.search_index_state enable row level security;
revoke all on public.search_index_state from anon;
revoke insert, update, delete, truncate on public.search_index_state from authenticated;
grant select on public.search_index_state to authenticated;
create policy search_index_state_read on public.search_index_state for select to authenticated
  using ((select public.authorize('evidence.write')));

-- The indexer's one write path (service role only): replace an entity's chunks.
create or replace function public.search_chunk_replace(p_entity_kind text, p_entity_id uuid, p_chunks jsonb)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  n integer := 0;
  c jsonb;
begin
  if not public.is_service_role() then
    raise exception 'search_chunk_replace is for the indexer job only' using errcode = '42501';
  end if;
  delete from public.search_chunk where entity_kind = p_entity_kind and entity_id = p_entity_id;
  for c in select * from jsonb_array_elements(coalesce(p_chunks, '[]'::jsonb)) loop
    insert into public.search_chunk (entity_kind, entity_id, chunk_no, account_id, country, language, title, text,
                                     embedding, embed_model, content_hash, status, published_on, source_item_id)
    values (p_entity_kind, p_entity_id, n, nullif(c ->> 'account_id', '')::uuid, nullif(c ->> 'country', ''),
            nullif(c ->> 'language', ''), nullif(c ->> 'title', ''), c ->> 'text',
            case when c ? 'embedding' and jsonb_typeof(c -> 'embedding') = 'array'
                 then (c ->> 'embedding')::extensions.vector else null end,
            nullif(c ->> 'embed_model', ''), c ->> 'content_hash', nullif(c ->> 'status', ''),
            nullif(c ->> 'published_on', '')::date, nullif(c ->> 'source_item_id', '')::uuid);
    n := n + 1;
  end loop;
  return n;
end;
$$;

-- Fills embeddings for chunks indexed without one (the embedder was down, or a re-embed after a model change).
create or replace function public.search_chunk_set_embeddings(p_rows jsonb, p_embed_model text)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  n integer := 0;
  r jsonb;
begin
  if not public.is_service_role() then
    raise exception 'search_chunk_set_embeddings is for the indexer job only' using errcode = '42501';
  end if;
  for r in select * from jsonb_array_elements(coalesce(p_rows, '[]'::jsonb)) loop
    update public.search_chunk
       set embedding = (r ->> 'embedding')::extensions.vector, embed_model = p_embed_model
     where id = (r ->> 'id')::uuid;
    n := n + 1;
  end loop;
  return n;
end;
$$;

-- ---------------------------------------------------------------------------
-- 2. search_chunks(): hybrid search with reciprocal rank fusion.
--    Filters (jsonb): country, account_id, kinds (array), statuses (array). Runs as the caller (RLS applies).
-- ---------------------------------------------------------------------------
create or replace function public.search_chunks(
  p_query text,
  p_embedding extensions.vector(1024) default null,
  p_filters jsonb default '{}'::jsonb,
  p_k integer default 10,
  p_full_text_weight double precision default 1,
  p_semantic_weight double precision default 1,
  p_rrf_k integer default 50
)
returns table (
  id uuid, entity_kind text, entity_id uuid, chunk_no integer, account_id uuid, country text, language text,
  title text, text text, status text, published_on date, source_item_id uuid, score double precision
)
language sql
stable
security invoker
set search_path = ''
as $$
  with params as (
    select websearch_to_tsquery('simple', public.f_unaccent(lower(coalesce(p_query, '')))) as q,
           nullif(p_filters ->> 'country', '') as country,
           nullif(p_filters ->> 'account_id', '')::uuid as account_id,
           case when p_filters ? 'kinds' then array(select jsonb_array_elements_text(p_filters -> 'kinds')) end as kinds,
           case when p_filters ? 'statuses' then array(select jsonb_array_elements_text(p_filters -> 'statuses')) end as statuses,
           least(greatest(coalesce(p_k, 10), 1), 50) as k
  ),
  candidates as (
    select c.* from public.search_chunk c, params p
     where (p.country is null or c.country = p.country)
       and (p.account_id is null or c.account_id = p.account_id)
       and (p.kinds is null or c.entity_kind = any (p.kinds))
       and (p.statuses is null or c.status = any (p.statuses))
  ),
  full_text as (
    select c.id, row_number() over (order by ts_rank_cd(c.tsv, p.q) desc) as rank_ix
      from candidates c, params p
     where c.tsv @@ p.q
     order by rank_ix
     limit (select k * 4 from params)
  ),
  semantic as (
    select c.id, row_number() over (order by c.embedding operator(extensions.<=>) p_embedding) as rank_ix
      from candidates c
     where p_embedding is not null and c.embedding is not null
     order by rank_ix
     limit (select k * 4 from params)
  ),
  fused as (
    select coalesce(f.id, s.id) as id,
           coalesce(1.0 / (p_rrf_k + f.rank_ix), 0.0) * p_full_text_weight
         + coalesce(1.0 / (p_rrf_k + s.rank_ix), 0.0) * p_semantic_weight as score
      from full_text f full outer join semantic s on f.id = s.id
  )
  select c.id, c.entity_kind, c.entity_id, c.chunk_no, c.account_id, c.country, c.language, c.title, c.text,
         c.status, c.published_on, c.source_item_id, fused.score
    from fused join public.search_chunk c on c.id = fused.id
   order by fused.score desc
   limit (select k from params);
$$;
revoke execute on function public.search_chunks(text, extensions.vector, jsonb, integer, double precision, double precision, integer) from public, anon;
grant execute on function public.search_chunks(text, extensions.vector, jsonb, integer, double precision, double precision, integer) to authenticated, service_role;
revoke execute on function public.search_chunk_replace(text, uuid, jsonb) from public, anon, authenticated;
grant execute on function public.search_chunk_replace(text, uuid, jsonb) to service_role;
revoke execute on function public.search_chunk_set_embeddings(jsonb, text) from public, anon, authenticated;
grant execute on function public.search_chunk_set_embeddings(jsonb, text) to service_role;

-- ---------------------------------------------------------------------------
-- 3. agent_skill
-- ---------------------------------------------------------------------------
create table public.agent_skill (
  id uuid primary key default gen_random_uuid(),
  name text not null check (name ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and length(name) <= 64),
  version integer not null check (version >= 1),
  description text not null check (length(btrim(description)) between 1 and 1024),
  body_md text not null check (length(btrim(body_md)) > 0 and length(body_md) <= 40000),
  status text not null default 'draft' check (status in ('draft', 'live', 'retired')),
  origin text not null check (origin in ('seed', 'created', 'installed', 'manual')),
  source_url text,
  created_by uuid references public.app_user (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (name, version)
);
comment on table public.agent_skill is
  'S-local-50: Researcher skills (instructions only; they never add tools or change approvals). One live version per name.';
create unique index agent_skill_one_live on public.agent_skill (name) where status = 'live';
create trigger agent_skill_set_updated_at before update on public.agent_skill
  for each row execute function public.set_updated_at();
alter table public.agent_skill enable row level security;
revoke all on public.agent_skill from anon;
revoke insert, update, delete, truncate on public.agent_skill from authenticated;
grant select on public.agent_skill to authenticated;
create policy agent_skill_read on public.agent_skill for select to authenticated
  using ((select public.authorize('evidence.write')));

-- Saves a new version of a skill (a person's edit, an approved create or install, or a seed by the service role).
-- p_live = true makes it the live version (the previous live one is retired).
create or replace function public.save_agent_skill(
  p_name text,
  p_description text,
  p_body_md text,
  p_origin text,
  p_source_url text default null,
  p_live boolean default false,
  p_reason text default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
  v_version integer;
  v_uid uuid := (select auth.uid());
  v_actor text := 'ui';
begin
  if public.is_service_role() then
    v_actor := 'job';
  else
    perform public.require_permission('evidence.write');
  end if;
  select coalesce(max(version), 0) + 1 into v_version from public.agent_skill where name = p_name;
  if p_live then
    update public.agent_skill set status = 'retired' where name = p_name and status = 'live';
  end if;
  insert into public.agent_skill (name, version, description, body_md, status, origin, source_url, created_by)
  values (p_name, v_version, p_description, p_body_md, case when p_live then 'live' else 'draft' end, p_origin,
          p_source_url, v_uid)
  returning id into v_id;
  perform public.write_audit('agent_skill', v_id, 'version', null,
    jsonb_build_object('name', p_name, 'version', v_version, 'live', p_live, 'origin', p_origin, 'source_url', p_source_url),
    v_actor, p_reason, null);
  return v_id;
end;
$$;

create or replace function public.set_agent_skill_status(p_id uuid, p_status text, p_reason text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_old text;
  v_name text;
begin
  perform public.require_permission('evidence.write');
  if p_status not in ('draft', 'live', 'retired') then
    raise exception 'unknown skill status %', p_status using errcode = '22023';
  end if;
  select status, name into v_old, v_name from public.agent_skill where id = p_id for update;
  if v_old is null then
    raise exception 'skill not found' using errcode = 'P0002';
  end if;
  if p_status = 'live' then
    update public.agent_skill set status = 'retired' where name = v_name and status = 'live' and id <> p_id;
  end if;
  update public.agent_skill set status = p_status where id = p_id;
  perform public.write_audit('agent_skill', p_id, 'status', to_jsonb(v_old), to_jsonb(p_status), 'ui', p_reason, null);
end;
$$;
revoke execute on function public.save_agent_skill(text, text, text, text, text, boolean, text) from public, anon;
grant execute on function public.save_agent_skill(text, text, text, text, text, boolean, text) to authenticated, service_role;
revoke execute on function public.set_agent_skill_status(uuid, text, text) from public, anon;
grant execute on function public.set_agent_skill_status(uuid, text, text) to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- 4. Auto-approve radar searches for one conversation (owner, 12 Nov 2026). Record changes always ask per click.
-- ---------------------------------------------------------------------------
alter table public.chat_thread add column auto_approve_radar boolean not null default false;

create or replace function public.set_thread_auto_approve(p_thread_id uuid, p_on boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_owner uuid;
  v_old boolean;
begin
  perform public.require_permission('evidence.write');
  select created_by, auto_approve_radar into v_owner, v_old from public.chat_thread where id = p_thread_id for update;
  if v_owner is null then
    raise exception 'conversation not found' using errcode = 'P0002';
  end if;
  if v_owner <> (select auth.uid()) then
    raise exception 'only the person who started this conversation can change it' using errcode = '42501';
  end if;
  update public.chat_thread set auto_approve_radar = p_on where id = p_thread_id;
  perform public.write_audit('chat_thread', p_thread_id, 'auto_approve_radar', to_jsonb(v_old), to_jsonb(p_on), 'ui', null, null);
end;
$$;
revoke execute on function public.set_thread_auto_approve(uuid, boolean) from public, anon;
grant execute on function public.set_thread_auto_approve(uuid, boolean) to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- Switch and parameters
-- ---------------------------------------------------------------------------
insert into public.job_switch (job, note)
values ('search_index', 'Indexes the database for the Researcher (S-local-50): new pages, facts, accounts, people, events, tenders')
on conflict (job) do nothing;

-- 'search' joins the rule names (same pattern as 20261112100000_radar_schedule.sql).
do $$
declare
  v_def text;
  v_vals text[];
begin
  select pg_get_constraintdef(oid) into v_def from pg_constraint where conname = 'rule_version_rule_check' and conrelid = 'public.rule_version'::regclass;
  if v_def like '%{%' then
    v_vals := string_to_array(substring(v_def from '\{([^}]*)\}'), ',');
  else
    select array_agg(m[1]) into v_vals from regexp_matches(v_def, '''([a-z_]+)''', 'g') as m;
  end if;
  if v_vals is null or array_length(v_vals, 1) < 10 then
    raise exception 'could not read rule_version_rule_check: %', v_def;
  end if;
  if not ('search' = any (v_vals)) then
    v_vals := array_append(v_vals, 'search'::text);
    execute 'alter table public.rule_version drop constraint rule_version_rule_check';
    execute format('alter table public.rule_version add constraint rule_version_rule_check check (rule = any (%L::text[]))', v_vals);
  end if;
end;
$$;

insert into public.rule_version (rule, program, version, params, reason)
select 'search', 'dfr', coalesce(max(version), 0) + 1,
       jsonb_build_object('rrfK', 50, 'fullTextWeight', 1, 'semanticWeight', 1, 'k', 10,
                          'embedModel', 'bge-m3', 'dimensions', 1024, 'chunkChars', 3200, 'overlapChars', 400),
       'Owner decision 22 (12 Nov 2026): hybrid search for the Researcher; Supabase hybrid-search defaults'
  from public.rule_version where rule = 'search' and program = 'dfr';

notify pgrst, 'reload schema';
