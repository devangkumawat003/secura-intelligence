-- P6b: SCUBA scoring (S-local-9) and blocking with Block / Never (S-local-8,
-- approved with changes 30 Oct 2026). Owner decisions 6 and 7 in CLAUDE.md.

-- ===========================================================================
-- SCUBA (rule 9.7 as replaced by owner decision 7)
-- Parts: scale, clarity, urgency, budget, authority; each 0–3
-- (Low / Med / Med-High / High). Total 0–15, tier from tier_cutoffs.
-- The app (accounts/rules/scuba.ts) suggests each part from facts with a
-- reason and saves it with save_scuba_suggestion(); a person can set any part
-- (manual wins, never overwritten by automation).
-- ===========================================================================

alter table public.account_dfr_profile
  add column scuba_manual jsonb not null default '{}'::jsonb,
  add column path_in text check (path_in is null or length(path_in) <= 500),
  add column next_step text check (next_step is null or length(next_step) <= 300),
  add column scored_at timestamptz;
comment on column public.account_dfr_profile.score_breakdown is
  'SCUBA suggestion from facts: {"scale":{"value":0-3,"reason":"…"}, …} (S-local-9).';
comment on column public.account_dfr_profile.scuba_manual is
  'SCUBA parts set by hand: {"budget":{"value":0-3,"reason":"…","by":uuid,"at":ts}}. Manual wins.';

-- Close score_weights v1 (PRD 9.7 parts) and open v2 (SCUBA).
update public.rule_version set valid_to = now()
 where rule = 'score_weights' and program = 'dfr' and valid_to is null;
insert into public.rule_version (rule, program, version, params, reason, valid_from)
values ('score_weights', 'dfr', 2,
  '{"parts": ["scale", "clarity", "urgency", "budget", "authority"],
    "ratings": {"high": 3, "med_high": 2, "med": 1, "low": 0},
    "urgencyHighMonths": 6, "urgencyMedHighMonths": 12, "urgencyMedMonths": 18}',
  'Owner decision 7 (30 Oct 2026): SCUBA replaces the PRD 9.7 parts (S-local-9)',
  now() + interval '1 millisecond');

-- Recompute score/tier from the stored suggestion + manual parts (manual wins).
create or replace function public.scuba_recalc(p_account_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_p public.account_dfr_profile%rowtype;
  v_total integer := 0;
  v_part text;
  v_val integer;
  v_cut jsonb;
  v_complete boolean := true;
begin
  select * into v_p from public.account_dfr_profile where account_id = p_account_id for update;
  if not found then
    return;
  end if;
  foreach v_part in array array['scale', 'clarity', 'urgency', 'budget', 'authority'] loop
    v_val := coalesce((v_p.scuba_manual -> v_part ->> 'value')::integer, (v_p.score_breakdown -> v_part ->> 'value')::integer);
    if v_val is null then
      v_complete := false;
    else
      v_total := v_total + v_val;
    end if;
  end loop;
  if not v_complete then
    update public.account_dfr_profile set score = null, tier = null where account_id = p_account_id;
    return;
  end if;
  select params into v_cut from public.rule_version
   where rule = 'tier_cutoffs' and program = 'dfr' and valid_from <= now() and (valid_to is null or valid_to > now())
   order by version desc limit 1;
  update public.account_dfr_profile
     set score = v_total,
         tier = case
           when v_total >= coalesce((v_cut ->> 'tier1Min')::integer, 11) then 1
           when v_total >= coalesce((v_cut ->> 'tier2Min')::integer, 7) then 2
           else 3 end
   where account_id = p_account_id;
end;
$$;
revoke execute on function public.scuba_recalc(uuid) from public, anon, authenticated;

-- Save the app's suggestion (all five parts with reasons). Never touches manual parts.
create or replace function public.save_scuba_suggestion(p_account_id uuid, p_breakdown jsonb, p_rule_version_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_part text;
  v_old_tier smallint;
  v_new public.account_dfr_profile%rowtype;
begin
  perform public.require_permission('evidence.write');
  foreach v_part in array array['scale', 'clarity', 'urgency', 'budget', 'authority'] loop
    if jsonb_typeof(p_breakdown -> v_part -> 'value') <> 'number'
       or (p_breakdown -> v_part ->> 'value')::integer not between 0 and 3 then
      raise exception 'SCUBA part % needs a value 0–3', v_part using errcode = '22023';
    end if;
  end loop;
  if not exists (select 1 from public.rule_version where id = p_rule_version_id and rule = 'score_weights') then
    raise exception 'unknown rule version' using errcode = '22023';
  end if;
  select tier into v_old_tier from public.account_dfr_profile where account_id = p_account_id for update;
  if not found then
    raise exception 'set the agency type first' using errcode = 'P0001', hint = 'no_profile';
  end if;
  update public.account_dfr_profile
     set score_breakdown = p_breakdown, score_rule_version = p_rule_version_id::text, scored_at = now()
   where account_id = p_account_id;
  perform public.scuba_recalc(p_account_id);
  select * into v_new from public.account_dfr_profile where account_id = p_account_id;
  if v_new.tier is distinct from v_old_tier then
    perform public.write_audit('account_dfr_profile', p_account_id, 'tier', to_jsonb(v_old_tier), to_jsonb(v_new.tier),
      'ui', 'SCUBA suggestion from facts', null);
  end if;
  return jsonb_build_object('score', v_new.score, 'tier', v_new.tier);
end;
$$;

-- A person sets (or clears with null) one SCUBA part. Reason required when setting.
create or replace function public.set_scuba_part(p_account_id uuid, p_part text, p_value smallint, p_reason text default null)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_old jsonb;
  v_new public.account_dfr_profile%rowtype;
begin
  perform public.require_permission('evidence.write');
  if p_part not in ('scale', 'clarity', 'urgency', 'budget', 'authority') then
    raise exception 'unknown SCUBA part %', p_part using errcode = '22023';
  end if;
  if p_value is not null and p_value not between 0 and 3 then
    raise exception 'a SCUBA part is 0–3' using errcode = '22023';
  end if;
  if p_value is not null and coalesce(trim(p_reason), '') = '' then
    raise exception 'say why you set it' using errcode = 'P0001';
  end if;
  select scuba_manual -> p_part into v_old from public.account_dfr_profile where account_id = p_account_id for update;
  if not found then
    raise exception 'set the agency type first' using errcode = 'P0001', hint = 'no_profile';
  end if;
  update public.account_dfr_profile
     set scuba_manual = case
       when p_value is null then scuba_manual - p_part
       else scuba_manual || jsonb_build_object(p_part, jsonb_build_object(
         'value', p_value, 'reason', trim(p_reason), 'by', (select auth.uid()), 'at', now())) end
   where account_id = p_account_id;
  perform public.scuba_recalc(p_account_id);
  select * into v_new from public.account_dfr_profile where account_id = p_account_id;
  perform public.write_audit('account_dfr_profile', p_account_id, 'scuba.' || p_part, v_old,
    case when p_value is null then null else to_jsonb(p_value) end, 'ui', p_reason, null);
  return jsonb_build_object('score', v_new.score, 'tier', v_new.tier);
end;
$$;

-- Way in and next step (path_in feeds Champion Brief Q5; never set by automation).
create or replace function public.set_way_in(p_account_id uuid, p_path_in text, p_next_step text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_old jsonb;
begin
  perform public.require_permission('evidence.write');
  select jsonb_build_object('path_in', path_in, 'next_step', next_step) into v_old
  from public.account_dfr_profile where account_id = p_account_id for update;
  if v_old is null then
    raise exception 'set the agency type first' using errcode = 'P0001', hint = 'no_profile';
  end if;
  update public.account_dfr_profile
     set path_in = nullif(trim(p_path_in), ''), next_step = nullif(trim(p_next_step), '')
   where account_id = p_account_id;
  perform public.write_audit('account_dfr_profile', p_account_id, 'way_in', v_old,
    jsonb_build_object('path_in', p_path_in, 'next_step', p_next_step), 'ui', null, null);
end;
$$;

-- ===========================================================================
-- Blocking (S-local-8 as approved with changes)
-- Two strengths: block (soft: a thing that comes back waits in To do › Came
-- back) and never (hard: silently dropped, only counted). Blockable: people,
-- organisations, name spellings, websites. Anyone can block or unblock; every
-- change is audited. A block is never deleted; undo stamps undone_*.
-- ===========================================================================

create or replace function public.f_block_norm(p_text text)
returns text
language sql
immutable
set search_path = ''
as $$
  select nullif(regexp_replace(public.f_unaccent(lower(btrim(coalesce(p_text, '')))), '\s+', ' ', 'g'), '');
$$;

-- Host of a URL (or a bare domain), lower case, without "www.".
create or replace function public.f_block_domain(p_text text)
returns text
language sql
immutable
set search_path = ''
as $$
  select nullif(regexp_replace(
    coalesce(substring(lower(btrim(p_text)) from '^[a-z][a-z0-9+.-]*://([^/:?#@]+)'),
             substring(lower(btrim(p_text)) from '^([^/:?#@\s]+)')),
    '^www\.', ''), '');
$$;

create table public.block_list (
  id uuid primary key default gen_random_uuid(),
  target_kind text not null check (target_kind in ('person', 'account', 'name_spelling', 'website')),
  strength text not null check (strength in ('block', 'never')),
  person_id uuid references public.person (id),
  account_id uuid references public.account (id),
  entity_kind text check (entity_kind in ('account', 'person', 'event')),
  key_norm text not null check (length(key_norm) > 0),
  label text not null,
  reason text not null check (reason in ('wrong_entity', 'not_relevant', 'duplicate', 'competitor', 'removed_from_agency', 'other')),
  note text,
  blocked_by uuid not null references public.app_user (id),
  blocked_at timestamptz not null default now(),
  undone_by uuid references public.app_user (id),
  undone_at timestamptz,
  hit_count integer not null default 0,
  last_hit_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check ((target_kind = 'person') = (person_id is not null)),
  check ((target_kind = 'account') = (account_id is not null)),
  check ((target_kind = 'name_spelling') = (entity_kind is not null)),
  check ((undone_at is null) = (undone_by is null))
);
create unique index block_list_active_uq
  on public.block_list (target_kind, coalesce(person_id, account_id), coalesce(entity_kind, ''), key_norm)
  where undone_at is null;
create index block_list_key_idx on public.block_list (key_norm) where undone_at is null;
create trigger block_list_set_updated_at before update on public.block_list
  for each row execute function public.set_updated_at();

-- A soft-blocked thing that came back, waiting for a person (To do › Came back).
create table public.block_hit (
  id uuid primary key default gen_random_uuid(),
  block_id uuid not null references public.block_list (id),
  mention_id uuid references public.mention (id),
  source_item_id uuid references public.source_item (id),
  raw_text text not null,
  origin text not null default 'ui' check (origin in ('ui', 'import', 'ai', 'collector')),
  status text not null default 'waiting' check (status in ('waiting', 'kept_blocked', 'let_through')),
  decided_by uuid references public.app_user (id),
  decided_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (num_nonnulls(mention_id, source_item_id) >= 1),
  check ((status = 'waiting') = (decided_at is null))
);
create index block_hit_waiting_idx on public.block_hit (created_at) where status = 'waiting';
create trigger block_hit_set_updated_at before update on public.block_hit
  for each row execute function public.set_updated_at();

alter table public.mention add column blocked_by_id uuid references public.block_list (id);

-- The active block (never first) that a mention matches, or null.
create or replace function public.find_mention_block(p_entity_kind text, p_raw_text text, p_target uuid)
returns table (block_id uuid, strength text)
language sql
stable
security definer
set search_path = ''
as $$
  select b.id, b.strength
  from public.block_list b
  where b.undone_at is null
    and (
      (b.target_kind = 'name_spelling' and b.entity_kind = p_entity_kind and b.key_norm = public.f_block_norm(p_raw_text))
      or (p_entity_kind = 'person' and b.target_kind = 'person'
          and (b.person_id = p_target or b.key_norm = public.f_block_norm(p_raw_text)))
      or (p_entity_kind = 'account' and b.target_kind = 'account'
          and (b.account_id = p_target or b.key_norm = public.f_block_norm(p_raw_text)
               or exists (select 1 from public.account_alias al
                          where al.account_id = b.account_id and public.f_block_norm(al.alias) = public.f_block_norm(p_raw_text))))
    )
  order by (b.strength = 'never') desc, b.blocked_at
  limit 1;
$$;
revoke execute on function public.find_mention_block(text, text, uuid) from public, anon;
grant execute on function public.find_mention_block(text, text, uuid) to authenticated, service_role;

-- The active block for a web address's site (subdomains included), or null.
create or replace function public.find_website_block(p_url text)
returns table (block_id uuid, strength text)
language sql
stable
security definer
set search_path = ''
as $$
  select b.id, b.strength
  from public.block_list b
  where b.undone_at is null and b.target_kind = 'website'
    and (public.f_block_domain(p_url) = b.key_norm or public.f_block_domain(p_url) like '%.' || b.key_norm)
  order by (b.strength = 'never') desc, b.blocked_at
  limit 1;
$$;
revoke execute on function public.find_website_block(text) from public, anon;
grant execute on function public.find_website_block(text) to authenticated, service_role;

create or replace function public.block_hit_count(p_block_id uuid)
returns void
language sql
security definer
set search_path = ''
as $$
  update public.block_list set hit_count = hit_count + 1, last_hit_at = now() where id = p_block_id;
$$;
revoke execute on function public.block_hit_count(uuid) from public, anon, authenticated;

-- add_mention: same matching as P4, then the block check before insert.
-- never → stored as dismissed (silently, counted); block → stored as dismissed
-- and a Came back card waits in To do. The caller gets resolution 'dismissed'
-- and can read mention.blocked_by_id to say why.
create or replace function public.add_mention(
  p_entity_kind text,
  p_raw_text text,
  p_source_item_id uuid default null,
  p_import_row_id uuid default null,
  p_text_prefix text default null,
  p_text_suffix text default null,
  p_context jsonb default '{}'::jsonb
)
returns table (mention_id uuid, resolution text, resolved_id uuid, match_score real)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_norm text := public.f_unaccent(lower(trim(p_raw_text)));
  v_country text := nullif(p_context ->> 'country', '');
  v_domain text := lower(nullif(p_context ->> 'domain', ''));
  v_email text := lower(nullif(p_context ->> 'email', ''));
  v_year integer := nullif(p_context ->> 'year', '')::integer;
  v_target uuid;
  v_hits integer;
  v_score real;
  v_resolution text := 'proposed';
  v_id uuid;
  v_block uuid;
  v_strength text;
begin
  perform public.require_permission('evidence.write');
  if coalesce(trim(p_raw_text), '') = '' then
    raise exception 'a mention needs text' using errcode = 'P0001';
  end if;

  if p_entity_kind = 'account' then
    if v_domain is not null then
      select min(a.id::text)::uuid, count(*) into v_target, v_hits
      from public.account a where a.merged_into_id is null and lower(a.domain) = v_domain;
    end if;
    if coalesce(v_hits, 0) <> 1 then
      select min(a.id::text)::uuid, count(distinct a.id) into v_target, v_hits
      from public.account_alias al join public.account a on a.id = al.account_id
      where a.merged_into_id is null
        and public.f_unaccent(lower(al.alias)) = v_norm
        and (v_country is null or a.country_code is null or a.country_code = v_country);
    end if;
    if v_hits = 1 then
      v_resolution := 'auto_linked'; v_score := 1;
    else
      v_target := null;
      select m.score into v_score from public.top_account_matches(p_raw_text, v_country, 1) m;
    end if;

  elsif p_entity_kind = 'person' then
    if v_email is not null then
      select pe.person_id into v_target from public.person_email pe
      join public.person p on p.id = pe.person_id and p.merged_into_id is null
      where lower(pe.email) = v_email;
    end if;
    if v_target is not null then
      v_resolution := 'auto_linked'; v_score := 1;
    else
      select m.score into v_score
      from public.top_person_matches(p_raw_text, nullif(p_context ->> 'account_id', '')::uuid, 1) m;
    end if;

  elsif p_entity_kind = 'event' then
    select m.edition_id, m.score into v_target, v_score from public.top_event_matches(p_raw_text, v_year, 1) m;
    if v_target is not null and v_score >= 0.99 then
      v_resolution := 'auto_linked'; v_score := 1;
    else
      v_target := null;
    end if;
  else
    raise exception 'unknown entity kind %', p_entity_kind using errcode = '22023';
  end if;

  if v_resolution = 'proposed' and coalesce(v_score, 0) >= 0.4 then
    v_resolution := 'review';
  end if;

  -- Blocking (S-local-8): a blocked name never auto-links and never reaches the queue.
  select fb.block_id, fb.strength into v_block, v_strength
  from public.find_mention_block(p_entity_kind, p_raw_text, v_target) fb;
  if v_block is not null then
    v_resolution := 'dismissed';
    v_target := null;
  end if;

  insert into public.mention (source_item_id, import_row_id, entity_kind, raw_text, text_prefix, text_suffix,
    normalised_text, context, resolution, match_score,
    resolved_account_id, resolved_person_id, resolved_edition_id, resolved_by, blocked_by_id)
  values (p_source_item_id, p_import_row_id, p_entity_kind, trim(p_raw_text), p_text_prefix, p_text_suffix,
    v_norm, coalesce(p_context, '{}'::jsonb), v_resolution, round(coalesce(v_score, 0)::numeric, 3),
    case when p_entity_kind = 'account' then v_target end,
    case when p_entity_kind = 'person' then v_target end,
    case when p_entity_kind = 'event' then v_target end,
    case when v_target is not null then (select auth.uid()) end,
    v_block)
  returning id into v_id;

  if v_block is not null then
    perform public.block_hit_count(v_block);
    if v_strength = 'block' then
      insert into public.block_hit (block_id, mention_id, source_item_id, raw_text, origin)
      values (v_block, v_id, p_source_item_id, trim(p_raw_text), case when p_import_row_id is not null then 'import' else 'ui' end);
    end if;
  end if;

  perform public.write_audit('mention', v_id, 'resolution', null, to_jsonb(v_resolution), 'ui',
    case when v_block is not null then 'blocked (' || v_strength || ')' end, p_source_item_id);
  return query select v_id, v_resolution, v_target, coalesce(v_score, 0);
end;
$$;

-- add_source_item v3: + website blocks for web pages.
-- never → refused with hint website_never (counted); block → saved, and a
-- Came back card waits in To do.
create or replace function public.add_source_item(
  p_url text,
  p_normalized_url text,
  p_content_hash text,
  p_tier text,
  p_snapshot_path text default null,
  p_title text default null,
  p_publisher text default null,
  p_publish_date date default null,
  p_language text default null,
  p_source_id uuid default null,
  p_is_primary_publisher boolean default false,
  p_capture_kind text default 'web',
  p_captured_from text default null,
  p_file_path text default null,
  p_file_type text default null
)
returns table (item_id uuid, created boolean)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_existing uuid;
  v_previous uuid;
  v_id uuid;
  v_kind text := coalesce(p_capture_kind, 'web');
  v_tier text := p_tier;
  v_primary boolean := coalesce(p_is_primary_publisher, false);
  v_writer uuid;
  v_block uuid;
  v_strength text;
begin
  if not public.is_service_role() then
    perform public.require_permission('evidence.write');
  end if;
  if v_kind <> 'web' and p_url <> format('secura://%s/%s', v_kind, p_content_hash) then
    raise exception 'a % source must use its internal address', v_kind using errcode = '22023';
  end if;
  if v_kind = 'team_note' then
    v_tier := 'weak';
    v_primary := false;
    v_writer := (select auth.uid());
    if v_writer is null then
      raise exception 'a team note needs a signed-in author' using errcode = '42501';
    end if;
  end if;

  select si.id into v_existing
  from public.source_item si
  where si.normalized_url = p_normalized_url and si.content_hash = p_content_hash;
  if v_existing is not null then
    return query select v_existing, false;
    return;
  end if;

  if v_kind = 'web' then
    select fb.block_id, fb.strength into v_block, v_strength from public.find_website_block(p_url) fb;
    if v_strength = 'never' then
      perform public.block_hit_count(v_block);
      raise exception 'this website is set to Never' using errcode = 'P0001', hint = 'website_never';
    end if;
    select si.id into v_previous
    from public.source_item si
    where si.normalized_url = p_normalized_url
    order by si.fetched_at desc
    limit 1;
  end if;

  insert into public.source_item (
    source_id, url, normalized_url, title, publisher, publish_date, language, tier,
    is_primary_publisher, supersedes_item_id, content_hash, snapshot_path,
    capture_kind, captured_from, file_path, file_type, written_by)
  values (
    p_source_id, p_url, p_normalized_url, p_title, p_publisher, p_publish_date, p_language, v_tier,
    v_primary, v_previous, p_content_hash, p_snapshot_path,
    v_kind, nullif(trim(p_captured_from), ''), p_file_path, p_file_type, v_writer)
  on conflict (normalized_url, content_hash) do nothing
  returning id into v_id;

  if v_id is null then
    select si.id into v_id from public.source_item si
    where si.normalized_url = p_normalized_url and si.content_hash = p_content_hash;
    return query select v_id, false;
    return;
  end if;

  if v_block is not null then
    perform public.block_hit_count(v_block);
    insert into public.block_hit (block_id, source_item_id, raw_text, origin)
    values (v_block, v_id, coalesce(p_title, p_url), case when public.is_service_role() then 'collector' else 'ui' end);
  end if;

  perform public.write_audit('source_item', v_id, null, null,
    jsonb_build_object('url', p_url, 'tier', v_tier, 'supersedes', v_previous, 'capture_kind', v_kind),
    case when public.is_service_role() then 'job' else 'ui' end, null, v_id);
  return query select v_id, true;
end;
$$;

-- block_thing: create a block, or change the strength of the active one for the same thing.
create or replace function public.block_thing(
  p_target_kind text,
  p_strength text,
  p_reason text,
  p_note text default null,
  p_person_id uuid default null,
  p_account_id uuid default null,
  p_entity_kind text default null,
  p_text text default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_key text;
  v_label text;
  v_id uuid;
  v_old text;
begin
  perform public.require_permission('evidence.write');
  if p_strength not in ('block', 'never') then
    raise exception 'unknown block strength %', p_strength using errcode = '22023';
  end if;
  if p_target_kind = 'person' then
    select public.f_block_norm(full_name), full_name into v_key, v_label from public.person where id = p_person_id;
  elsif p_target_kind = 'account' then
    select public.f_block_norm(canonical_name), canonical_name into v_key, v_label from public.account where id = p_account_id;
  elsif p_target_kind = 'name_spelling' then
    if p_entity_kind not in ('account', 'person', 'event') then
      raise exception 'say what kind of name this is' using errcode = '22023';
    end if;
    v_key := public.f_block_norm(p_text);
    v_label := btrim(p_text);
  elsif p_target_kind = 'website' then
    v_key := public.f_block_domain(p_text);
    v_label := v_key;
  else
    raise exception 'unknown block target %', p_target_kind using errcode = '22023';
  end if;
  if v_key is null then
    raise exception 'nothing to block' using errcode = 'P0002';
  end if;

  select id, strength into v_id, v_old from public.block_list
   where undone_at is null and target_kind = p_target_kind
     and coalesce(person_id, account_id) is not distinct from coalesce(p_person_id, p_account_id)
     and coalesce(entity_kind, '') = case when p_target_kind = 'name_spelling' then p_entity_kind else '' end
     and key_norm = v_key
   for update;
  if v_id is not null then
    update public.block_list set strength = p_strength, reason = p_reason, note = coalesce(nullif(trim(p_note), ''), note)
     where id = v_id;
    perform public.write_audit('block_list', v_id, 'strength', to_jsonb(v_old), to_jsonb(p_strength), 'ui', p_note, null);
    return v_id;
  end if;

  insert into public.block_list (target_kind, strength, person_id, account_id, entity_kind, key_norm, label, reason, note, blocked_by)
  values (p_target_kind, p_strength,
    case when p_target_kind = 'person' then p_person_id end,
    case when p_target_kind = 'account' then p_account_id end,
    case when p_target_kind = 'name_spelling' then p_entity_kind end,
    v_key, v_label, p_reason, nullif(trim(p_note), ''), (select auth.uid()))
  returning id into v_id;
  perform public.write_audit('block_list', v_id, 'strength', null, to_jsonb(p_strength), 'ui', p_note, null);
  return v_id;
end;
$$;

-- unblock: anyone (owner decision 6); waiting Came back cards go through.
create or replace function public.unblock(p_block_id uuid, p_note text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_hit record;
begin
  perform public.require_permission('evidence.write');
  update public.block_list set undone_by = (select auth.uid()), undone_at = now()
   where id = p_block_id and undone_at is null;
  if not found then
    raise exception 'block not found or already undone' using errcode = 'P0002';
  end if;
  for v_hit in select id, mention_id from public.block_hit where block_id = p_block_id and status = 'waiting' loop
    update public.block_hit set status = 'let_through', decided_by = (select auth.uid()), decided_at = now() where id = v_hit.id;
    if v_hit.mention_id is not null then
      update public.mention set resolution = 'review', blocked_by_id = null where id = v_hit.mention_id and resolution = 'dismissed';
    end if;
  end loop;
  perform public.write_audit('block_list', p_block_id, 'undone', null, to_jsonb(now()), 'ui', p_note, null);
end;
$$;

-- decide_block_hit: Keep blocked, or Let it through (this once).
create or replace function public.decide_block_hit(p_hit_id uuid, p_decision text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_h public.block_hit%rowtype;
begin
  perform public.require_permission('evidence.write');
  if p_decision not in ('kept_blocked', 'let_through') then
    raise exception 'unknown decision %', p_decision using errcode = '22023';
  end if;
  select * into v_h from public.block_hit where id = p_hit_id for update;
  if not found or v_h.status <> 'waiting' then
    raise exception 'this card was already decided' using errcode = 'P0002';
  end if;
  update public.block_hit set status = p_decision, decided_by = (select auth.uid()), decided_at = now() where id = p_hit_id;
  if p_decision = 'let_through' and v_h.mention_id is not null then
    update public.mention set resolution = 'review', blocked_by_id = null where id = v_h.mention_id and resolution = 'dismissed';
  end if;
  perform public.write_audit('block_hit', p_hit_id, 'status', to_jsonb('waiting'::text), to_jsonb(p_decision), 'ui', null, v_h.source_item_id);
end;
$$;

-- A blocked person cannot become a champion (unblock first).
create or replace function public.create_champion_block_guard()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if exists (select 1 from public.block_list b where b.undone_at is null and b.target_kind = 'person' and b.person_id = new.person_id) then
    raise exception 'this person is blocked; unblock them first' using errcode = 'P0001', hint = 'person_blocked';
  end if;
  return new;
end;
$$;
create trigger champion_block_guard before insert on public.champion
  for each row execute function public.create_champion_block_guard();

-- Came back cards (To do) and the badge.
create view public.v_came_back
with (security_invoker = true) as
select h.id as hit_id, h.created_at, h.raw_text, h.origin, h.mention_id, h.source_item_id,
       b.id as block_id, b.target_kind, b.strength, b.label, b.reason, b.note, b.blocked_at,
       u.display_name as blocked_by_name,
       si.title as item_title, si.url as item_url
from public.block_hit h
join public.block_list b on b.id = h.block_id
left join public.app_user u on u.id = b.blocked_by
left join public.source_item si on si.id = h.source_item_id
where h.status = 'waiting';

create or replace function public.nav_counts()
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select jsonb_build_object(
    'resolve', (select count(*) from public.v_resolve_queue),
    'signals', (select count(*) from public.v_signal_queue),
    'unread', (select count(*) from public.v_unread_pages),
    'came_back', (select count(*) from public.v_came_back)
  );
$$;

-- The account profile view exposes the SCUBA fields.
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
       coalesce(cc.candidate_count, 0)::integer as candidate_count,
       p.score_breakdown,
       p.scuba_manual,
       p.path_in,
       p.next_step,
       p.scored_at,
       (select b.strength from public.block_list b
         where b.undone_at is null and b.target_kind = 'account' and b.account_id = a.id limit 1) as block_strength
from public.account a
left join public.account_dfr_profile p on p.account_id = a.id
left join anchor an on an.subject_account_id = a.id
left join anchor_evidence ae on ae.claim_id = an.anchor_claim_id
left join claims_per_account cpa on cpa.subject_account_id = a.id
left join alias_counts ac on ac.account_id = a.id
left join champion_counts cc on cc.agency_account_id = a.id
where a.merged_into_id is null;

-- ---------------------------------------------------------------------------
-- Privileges + RLS
-- ---------------------------------------------------------------------------
do $$
declare
  t text;
begin
  foreach t in array array['block_list', 'block_hit'] loop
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
revoke all on public.v_came_back from anon;
grant select on public.v_came_back to authenticated;
revoke all on public.v_dfr_account_profile from anon;
grant select on public.v_dfr_account_profile to authenticated;

do $$
declare
  f text;
begin
  foreach f in array array[
    'public.save_scuba_suggestion(uuid, jsonb, uuid)',
    'public.set_scuba_part(uuid, text, smallint, text)',
    'public.set_way_in(uuid, text, text)',
    'public.block_thing(text, text, text, text, uuid, uuid, text, text)',
    'public.unblock(uuid, text)',
    'public.decide_block_hit(uuid, text)',
    'public.add_mention(text, text, uuid, uuid, text, text, jsonb)',
    'public.add_source_item(text, text, text, text, text, text, text, date, text, uuid, boolean, text, text, text, text)'
  ] loop
    execute format('revoke execute on function %s from public, anon', f);
    execute format('grant execute on function %s to authenticated, service_role', f);
  end loop;
end;
$$;
