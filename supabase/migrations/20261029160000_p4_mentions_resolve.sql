-- P4: mentions, resolve and events.
-- PRD refs: 6.6 steps 2–5, 10.4 (mention → resolve → record), FR-SRC-9,
-- FR-ACCT-1/7/9, FR-EVT-1/2/4, FR-AIC-1 (manual mark-up), G.5 (matching
-- thresholds: exact links automatically; 0.4–0.6 review; below 0.4 new).

-- ---------------------------------------------------------------------------
-- Matching helpers
-- ---------------------------------------------------------------------------

-- People: name similarity, boosted context (current job at the given account).
create or replace function public.top_person_matches(
  p_name text,
  p_account_id uuid default null,
  p_limit integer default 3
)
returns table (person_id uuid, full_name text, current_title text, current_account text, score real)
language sql
stable
security definer
set search_path = ''
as $$
  select p.id,
         p.full_name,
         e.title,
         a.canonical_name,
         least(1.0,
           extensions.similarity(public.f_unaccent(lower(p.full_name)), public.f_unaccent(lower(p_name)))
           + case when p_account_id is not null and e.account_id = p_account_id then 0.2 else 0 end)::real as score
  from public.person p
  left join public.employment e on e.person_id = p.id and e.end_date is null
  left join public.account a on a.id = e.account_id
  where p.merged_into_id is null
    and public.authorize('evidence.write')
  order by score desc
  limit greatest(p_limit, 1);
$$;

-- Events: series by name or alias, plus the edition for a year when it exists.
create or replace function public.top_event_matches(
  p_name text,
  p_year integer default null,
  p_limit integer default 3
)
returns table (series_id uuid, series_name text, edition_id uuid, edition_label text, score real)
language sql
stable
security definer
set search_path = ''
as $$
  with scored as (
    select s.id, s.name,
           greatest(
             extensions.similarity(public.f_unaccent(lower(s.name)), public.f_unaccent(lower(p_name))),
             coalesce((select max(extensions.similarity(public.f_unaccent(lower(al)), public.f_unaccent(lower(p_name))))
                       from unnest(s.aliases) al), 0)
           )::real as score
    from public.event_series s
    where public.authorize('evidence.write')
  )
  select sc.id, sc.name, ed.id, ed.edition_label, sc.score
  from scored sc
  left join lateral (
    select e.id, e.edition_label from public.event_edition e
    where e.series_id = sc.id and p_year is not null and (e.year = p_year or e.edition_label = p_year::text)
    order by e.start_date nulls last limit 1
  ) ed on true
  order by sc.score desc
  limit greatest(p_limit, 1);
$$;

-- ---------------------------------------------------------------------------
-- add_mention (10.4 step 2): record a name exactly as written, then try to
-- resolve it. Exact alias/domain (accounts) or exact email (people) or exact
-- series + year (events) links automatically; a best score of 0.4 or more
-- goes to review; anything lower waits as "proposed" (shown as new).
-- ---------------------------------------------------------------------------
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
begin
  perform public.require_permission('evidence.write');
  if coalesce(trim(p_raw_text), '') = '' then
    raise exception 'a mention needs text' using errcode = 'P0001';
  end if;

  if p_entity_kind = 'account' then
    -- Exact: one live account with this domain, or one with this exact alias (in country when given).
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

  insert into public.mention (source_item_id, import_row_id, entity_kind, raw_text, text_prefix, text_suffix,
    normalised_text, context, resolution, match_score,
    resolved_account_id, resolved_person_id, resolved_edition_id, resolved_by)
  values (p_source_item_id, p_import_row_id, p_entity_kind, trim(p_raw_text), p_text_prefix, p_text_suffix,
    v_norm, coalesce(p_context, '{}'::jsonb), v_resolution, round(coalesce(v_score, 0)::numeric, 3),
    case when p_entity_kind = 'account' then v_target end,
    case when p_entity_kind = 'person' then v_target end,
    case when p_entity_kind = 'event' then v_target end,
    case when v_target is not null then (select auth.uid()) end)
  returning id into v_id;

  perform public.write_audit('mention', v_id, 'resolution', null, to_jsonb(v_resolution), 'ui', null, p_source_item_id);
  return query select v_id, v_resolution, v_target, coalesce(v_score, 0);
end;
$$;

-- ---------------------------------------------------------------------------
-- link_mention (10.4 step 3): a person confirms a match. For organisations
-- the text as written becomes an alias (6.6 step 3: "the English name is
-- added as an alias"). Also used to re-link an auto-linked mention.
-- ---------------------------------------------------------------------------
create or replace function public.link_mention(
  p_mention_id uuid,
  p_target_id uuid,
  p_add_alias boolean default true
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_m public.mention%rowtype;
  v_live uuid;
begin
  perform public.require_permission('evidence.write');
  select * into v_m from public.mention m where m.id = p_mention_id for update;
  if not found then
    raise exception 'mention not found' using errcode = 'P0002';
  end if;

  if v_m.entity_kind = 'account' then
    -- Follow merges so links always land on the surviving record.
    select coalesce(a.merged_into_id, a.id) into v_live from public.account a where a.id = p_target_id;
    if v_live is null then raise exception 'account not found' using errcode = 'P0002'; end if;
    update public.mention set resolution = 'linked', resolved_account_id = v_live,
           resolved_by = (select auth.uid()) where id = p_mention_id;
    if p_add_alias then
      insert into public.account_alias (account_id, alias, alias_type, source_item_id)
      values (v_live, trim(v_m.raw_text), 'as_written', v_m.source_item_id)
      on conflict do nothing;
    end if;
  elsif v_m.entity_kind = 'person' then
    select coalesce(p.merged_into_id, p.id) into v_live from public.person p where p.id = p_target_id;
    if v_live is null then raise exception 'person not found' using errcode = 'P0002'; end if;
    update public.mention set resolution = 'linked', resolved_person_id = v_live,
           resolved_by = (select auth.uid()) where id = p_mention_id;
  else
    select e.id into v_live from public.event_edition e where e.id = p_target_id;
    if v_live is null then raise exception 'event edition not found' using errcode = 'P0002'; end if;
    update public.mention set resolution = 'linked', resolved_edition_id = v_live,
           resolved_by = (select auth.uid()) where id = p_mention_id;
  end if;

  perform public.write_audit('mention', p_mention_id, 'resolution', to_jsonb(v_m.resolution),
    jsonb_build_object('linked', v_live), 'ui', null, v_m.source_item_id);
end;
$$;

create or replace function public.dismiss_mention(p_mention_id uuid, p_reason text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_old text;
  v_item uuid;
begin
  perform public.require_permission('evidence.write');
  select m.resolution, m.source_item_id into v_old, v_item from public.mention m where m.id = p_mention_id for update;
  if not found then
    raise exception 'mention not found' using errcode = 'P0002';
  end if;
  update public.mention set resolution = 'dismissed', resolved_account_id = null, resolved_person_id = null,
         resolved_edition_id = null, resolved_by = (select auth.uid())
   where id = p_mention_id;
  perform public.write_audit('mention', p_mention_id, 'resolution', to_jsonb(v_old), to_jsonb('dismissed'::text),
    'ui', p_reason, v_item);
end;
$$;

-- ---------------------------------------------------------------------------
-- Events (FR-EVT-1/2/4, G.5): series and editions are created only here.
-- An edition created from its series copies the usual city/country/month.
-- ---------------------------------------------------------------------------
create or replace function public.create_event_series(
  p_name text,
  p_cadence text default 'annual',
  p_event_type text default null,
  p_usual_month smallint default null,
  p_usual_city text default null,
  p_usual_country_code text default null,
  p_website text default null,
  p_aliases text[] default '{}'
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
  insert into public.event_series (name, cadence, event_type, usual_month, usual_city, usual_country_code, website, aliases)
  values (trim(p_name), coalesce(p_cadence, 'annual'), p_event_type, p_usual_month, p_usual_city,
    p_usual_country_code, p_website, coalesce(p_aliases, '{}'))
  returning id into v_id;
  perform public.write_audit('event_series', v_id, null, null, jsonb_build_object('name', p_name), 'ui', null, null);
  return v_id;
end;
$$;

create or replace function public.create_edition(
  p_series_id uuid,
  p_edition_label text,
  p_year smallint default null,
  p_start_date date default null,
  p_end_date date default null,
  p_city text default null,
  p_country_code text default null,
  p_url text default null,
  p_status text default null,
  p_mention_id uuid default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_s public.event_series%rowtype;
  v_id uuid;
  v_item uuid;
begin
  perform public.require_permission('evidence.write');
  select * into v_s from public.event_series s where s.id = p_series_id;
  if not found then
    raise exception 'event series not found' using errcode = 'P0002';
  end if;

  insert into public.event_edition (series_id, edition_label, year, start_date, end_date, date_precision,
    city, country_code, status, url)
  values (p_series_id, trim(p_edition_label), p_year, p_start_date, p_end_date,
    case when p_start_date is not null then 'day'
         when v_s.usual_month is not null then 'month' end,
    coalesce(p_city, v_s.usual_city), coalesce(p_country_code, v_s.usual_country_code),
    coalesce(p_status, case when p_start_date is not null then 'confirmed' else 'expected' end), p_url)
  returning id into v_id;

  if p_mention_id is not null then
    select m.source_item_id into v_item from public.mention m where m.id = p_mention_id and m.entity_kind = 'event';
    update public.mention set resolution = 'created', resolved_edition_id = v_id, resolved_by = (select auth.uid())
     where id = p_mention_id and entity_kind = 'event';
  end if;

  perform public.write_audit('event_edition', v_id, null, null,
    jsonb_build_object('series', p_series_id, 'label', p_edition_label, 'mention', p_mention_id), 'ui', null, v_item);
  return v_id;
end;
$$;

-- ---------------------------------------------------------------------------
-- Queues
-- ---------------------------------------------------------------------------

-- v_resolve_queue (G.2): mentions waiting for a decision, oldest first.
-- Candidates are fetched per row with top_*_matches().
create view public.v_resolve_queue
with (security_invoker = true) as
select m.id as mention_id,
       m.entity_kind,
       m.raw_text,
       m.text_prefix,
       m.text_suffix,
       m.context,
       m.resolution,
       m.match_score,
       m.created_at,
       m.source_item_id,
       si.title as source_title,
       si.url as source_url,
       si.publisher as source_publisher,
       m.import_row_id
from public.mention m
left join public.source_item si on si.id = m.source_item_id
where m.resolution in ('review', 'proposed')
order by m.created_at;

-- v_unread_pages: saved pages with nothing marked yet (no mentions, no
-- evidence). Becomes the Review queue's Unread tab (FR-AIC-2, P10).
create view public.v_unread_pages
with (security_invoker = true) as
select si.id as source_item_id,
       si.title,
       si.url,
       si.publisher,
       si.publish_date,
       si.tier,
       si.fetched_at,
       si.language
from public.source_item si
where not exists (select 1 from public.mention m where m.source_item_id = si.id)
  and not exists (select 1 from public.claim_evidence e where e.source_item_id = si.id)
  and not exists (select 1 from public.source_item newer where newer.supersedes_item_id = si.id)
order by si.fetched_at desc;

revoke all on public.v_resolve_queue, public.v_unread_pages from anon;
grant select on public.v_resolve_queue, public.v_unread_pages to authenticated;

do $$
declare
  f text;
begin
  foreach f in array array[
    'public.top_person_matches(text, uuid, integer)',
    'public.top_event_matches(text, integer, integer)',
    'public.add_mention(text, text, uuid, uuid, text, text, jsonb)',
    'public.link_mention(uuid, uuid, boolean)',
    'public.dismiss_mention(uuid, text)',
    'public.create_event_series(text, text, text, smallint, text, text, text, text[])',
    'public.create_edition(uuid, text, smallint, date, date, text, text, text, text, uuid)'
  ] loop
    execute format('revoke execute on function %s from public, anon', f);
    execute format('grant execute on function %s to authenticated, service_role', f);
  end loop;
end;
$$;
