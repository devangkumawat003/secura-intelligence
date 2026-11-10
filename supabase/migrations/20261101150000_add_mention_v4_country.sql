-- add_mention v4 (owner, 1 Nov 2026: "Politiet alone: which agency is it?").
-- The reader now gives every agency a country (its own, else the website's country
-- ending) and marks its mentions with context.source = 'ai'. An AI-read name that
-- still has no country never auto-links by alias: the same spelling is a different
-- agency in another country. It waits in Match review with its best match. An exact
-- website match still links. Names a person marks are unchanged.
-- Body otherwise copied from 20261030190000_p6c_crm_warm_paths.sql.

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
  v_from_ai boolean := coalesce(p_context ->> 'source', '') = 'ai';
  v_target uuid;
  v_hits integer;
  v_score real;
  v_resolution text := 'proposed';
  v_id uuid;
  v_block uuid;
  v_strength text;
begin
  if not public.is_service_role() then
    perform public.require_permission('evidence.write');
  end if;
  if coalesce(trim(p_raw_text), '') = '' then
    raise exception 'a mention needs text' using errcode = 'P0001';
  end if;

  if p_entity_kind = 'account' then
    if v_domain is not null then
      select min(a.id::text)::uuid, count(*) into v_target, v_hits
      from public.account a where a.merged_into_id is null and lower(a.domain) = v_domain;
    end if;
    -- v4: an AI-read name with no country never links by spelling alone ("Politiet" is the
    -- police of Norway and of Denmark); it waits in Match review with its best match.
    if coalesce(v_hits, 0) <> 1 and not (v_from_ai and v_country is null) then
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
  from public.find_mention_block(p_entity_kind, p_raw_text, v_target, v_country) fb;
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
      values (v_block, v_id, p_source_item_id, trim(p_raw_text), case when p_import_row_id is not null then 'import' when public.is_service_role() then 'collector' else 'ui' end);
    end if;
  end if;

  perform public.write_audit('mention', v_id, 'resolution', null, to_jsonb(v_resolution),
    case when public.is_service_role() then 'job' else 'ui' end,
    case when v_block is not null then 'blocked (' || v_strength || ')' end, p_source_item_id);
  return query select v_id, v_resolution, v_target, coalesce(v_score, 0);
end;
$$;
