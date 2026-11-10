-- P3 data spine 5/6: write RPCs. Every write goes through one of these:
-- security definer, fixed search_path, authorize() check, audit_log row.
-- PRD refs: 10.1 (#5), 14.3, FR-SRC-5/6, FR-ACCT-1/5/6/7/9, FR-SIG-1/2/3, G.4, G.5.

-- ---------------------------------------------------------------------------
-- add_source_item (FR-SRC-5): idempotent on (normalized_url, content_hash);
-- the same URL with new content becomes a new item that supersedes the latest.
-- Normalisation and hashing are done by the app (evidence/rules) before the call.
-- ---------------------------------------------------------------------------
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
  p_is_primary_publisher boolean default false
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
begin
  if not public.is_service_role() then
    perform public.require_permission('evidence.write');
  end if;

  select si.id into v_existing
  from public.source_item si
  where si.normalized_url = p_normalized_url and si.content_hash = p_content_hash;
  if v_existing is not null then
    return query select v_existing, false;
    return;
  end if;

  select si.id into v_previous
  from public.source_item si
  where si.normalized_url = p_normalized_url
  order by si.fetched_at desc
  limit 1;

  insert into public.source_item (
    source_id, url, normalized_url, title, publisher, publish_date, language, tier,
    is_primary_publisher, supersedes_item_id, content_hash, snapshot_path)
  values (
    p_source_id, p_url, p_normalized_url, p_title, p_publisher, p_publish_date, p_language, p_tier,
    coalesce(p_is_primary_publisher, false), v_previous, p_content_hash, p_snapshot_path)
  on conflict (normalized_url, content_hash) do nothing
  returning id into v_id;

  if v_id is null then -- lost a race with an identical insert
    select si.id into v_id from public.source_item si
    where si.normalized_url = p_normalized_url and si.content_hash = p_content_hash;
    return query select v_id, false;
    return;
  end if;

  perform public.write_audit('source_item', v_id, null, null,
    jsonb_build_object('url', p_url, 'tier', p_tier, 'supersedes', v_previous),
    case when public.is_service_role() then 'job' else 'ui' end, null, v_id);
  return query select v_id, true;
end;
$$;

-- ---------------------------------------------------------------------------
-- set_item_origin (FR-SRC-6): mark a page as a copy/translation/summary of a
-- root original (or clear it). The guard trigger enforces "root only".
-- ---------------------------------------------------------------------------
create or replace function public.set_item_origin(
  p_item_id uuid,
  p_origin_item_id uuid,
  p_derivation text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_old uuid;
begin
  perform public.require_permission('evidence.write');
  select si.origin_item_id into v_old from public.source_item si where si.id = p_item_id for update;
  if not found then
    raise exception 'source item not found' using errcode = 'P0002';
  end if;
  update public.source_item
     set origin_item_id = p_origin_item_id,
         derivation = case when p_origin_item_id is null then null else p_derivation end
   where id = p_item_id;
  perform public.write_audit('source_item', p_item_id, 'origin_item_id',
    to_jsonb(v_old), jsonb_build_object('origin', p_origin_item_id, 'derivation', p_derivation), 'ui', null, p_item_id);
end;
$$;

-- ---------------------------------------------------------------------------
-- Best existing account match for a name within a country (FR-ACCT-1/9).
-- ---------------------------------------------------------------------------
create or replace function public.top_account_matches(
  p_name text,
  p_country_code text default null,
  p_limit integer default 3
)
returns table (account_id uuid, canonical_name text, matched_alias text, score real)
language sql
stable
security definer
set search_path = ''
as $$
  select a.id, a.canonical_name, al.alias,
         max(extensions.similarity(public.f_unaccent(lower(al.alias)), public.f_unaccent(lower(p_name)))) as score
  from public.account_alias al
  join public.account a on a.id = al.account_id
  where a.merged_into_id is null
    and (p_country_code is null or a.country_code is null or a.country_code = p_country_code)
    and public.authorize('evidence.write')
  group by a.id, a.canonical_name, al.alias
  order by score desc
  limit greatest(p_limit, 1);
$$;

-- ---------------------------------------------------------------------------
-- create_account (FR-ACCT-7, FR-ACCT-9): only from a mention or an approved
-- import row; otherwise admin-only with an audited reason. Creating while a
-- candidate scores above 0.6 needs a reason.
-- ---------------------------------------------------------------------------
create or replace function public.create_account(
  p_kind text,
  p_canonical_name text,
  p_country_code text default null,
  p_native_name text default null,
  p_region text default null,
  p_domain text default null,
  p_parent_account_id uuid default null,
  p_mention_id uuid default null,
  p_import_row_id uuid default null,
  p_reason text default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_mention public.mention%rowtype;
  v_item uuid;
  v_import uuid := p_import_row_id;
  v_best real;
  v_best_name text;
  v_id uuid;
begin
  perform public.require_permission('evidence.write');

  if p_mention_id is not null then
    select * into v_mention from public.mention m where m.id = p_mention_id for update;
    if not found or v_mention.entity_kind <> 'account' then
      raise exception 'mention not found or not an organisation' using errcode = 'P0002';
    end if;
    if v_mention.resolution in ('auto_linked', 'linked', 'created') then
      raise exception 'mention is already resolved' using errcode = 'P0001';
    end if;
    v_item := v_mention.source_item_id;
    v_import := coalesce(v_import, v_mention.import_row_id);
  elsif p_import_row_id is null then
    if not public.authorize('record.create_unsourced') or coalesce(trim(p_reason), '') = '' then
      raise exception 'an account needs a mention or import row; admins may create one with a reason'
        using errcode = '42501';
    end if;
  end if;

  select m.score, m.canonical_name into v_best, v_best_name
  from public.top_account_matches(p_canonical_name, p_country_code, 1) m;
  if coalesce(v_best, 0) > 0.6 and coalesce(trim(p_reason), '') = '' then
    raise exception 'strong existing match "%" (score %); give a reason to create anyway', v_best_name, round(v_best::numeric, 2)
      using errcode = 'P0001', hint = 'strong_match';
  end if;

  insert into public.account (kind, canonical_name, native_name, country_code, region, domain,
    parent_account_id, created_from_item_id, created_from_import_row_id)
  values (p_kind, trim(p_canonical_name), p_native_name, p_country_code, p_region, lower(nullif(trim(p_domain), '')),
    p_parent_account_id, v_item, v_import)
  returning id into v_id;

  insert into public.account_alias (account_id, alias, alias_type, source_item_id)
  values (v_id, trim(p_canonical_name), 'canonical', v_item);
  if p_native_name is not null and trim(p_native_name) <> '' then
    insert into public.account_alias (account_id, alias, alias_type, source_item_id)
    values (v_id, trim(p_native_name), 'native', v_item) on conflict do nothing;
  end if;
  if p_mention_id is not null then
    insert into public.account_alias (account_id, alias, alias_type, source_item_id)
    values (v_id, trim(v_mention.raw_text), 'as_written', v_item) on conflict do nothing;
    update public.mention
       set resolution = 'created', resolved_account_id = v_id, resolved_by = (select auth.uid())
     where id = p_mention_id;
  end if;

  perform public.write_audit('account', v_id, null, null,
    jsonb_build_object('name', p_canonical_name, 'kind', p_kind, 'mention', p_mention_id, 'import_row', v_import,
                       'best_match', v_best_name, 'best_score', v_best),
    'ui', p_reason, v_item);
  return v_id;
end;
$$;

-- ---------------------------------------------------------------------------
-- create_person (FR-CHAMP-1, G.5): from a mention or import row, or with a reason.
-- ---------------------------------------------------------------------------
create or replace function public.create_person(
  p_full_name text,
  p_native_name text default null,
  p_country_code text default null,
  p_linkedin_url text default null,
  p_mention_id uuid default null,
  p_import_row_id uuid default null,
  p_reason text default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_mention public.mention%rowtype;
  v_id uuid;
begin
  perform public.require_permission('evidence.write');

  if p_mention_id is not null then
    select * into v_mention from public.mention m where m.id = p_mention_id for update;
    if not found or v_mention.entity_kind <> 'person' then
      raise exception 'mention not found or not a person' using errcode = 'P0002';
    end if;
    if v_mention.resolution in ('auto_linked', 'linked', 'created') then
      raise exception 'mention is already resolved' using errcode = 'P0001';
    end if;
  elsif p_import_row_id is null and coalesce(trim(p_reason), '') = '' then
    raise exception 'a person needs a mention, an import row or a reason' using errcode = '42501';
  end if;

  insert into public.person (full_name, native_name, country_code, linkedin_url)
  values (trim(p_full_name), p_native_name, p_country_code, nullif(trim(p_linkedin_url), ''))
  returning id into v_id;

  if p_mention_id is not null then
    update public.mention
       set resolution = 'created', resolved_person_id = v_id, resolved_by = (select auth.uid())
     where id = p_mention_id;
  end if;

  perform public.write_audit('person', v_id, null, null,
    jsonb_build_object('name', p_full_name, 'mention', p_mention_id, 'import_row', p_import_row_id),
    'ui', p_reason, v_mention.source_item_id);
  return v_id;
end;
$$;

-- ---------------------------------------------------------------------------
-- add_employment (FR-CHAMP-1): a dated job at an organisation.
-- ---------------------------------------------------------------------------
create or replace function public.add_employment(
  p_person_id uuid,
  p_account_id uuid,
  p_title text default null,
  p_title_native text default null,
  p_unit text default null,
  p_start_date date default null,
  p_last_verified_at timestamptz default null,
  p_verified_by_claim_id uuid default null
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
  insert into public.employment (person_id, account_id, title, title_native, unit, start_date,
    last_verified_at, verified_by_claim_id)
  values (p_person_id, p_account_id, p_title, p_title_native, p_unit, p_start_date,
    p_last_verified_at, p_verified_by_claim_id)
  returning id into v_id;
  perform public.write_audit('employment', v_id, null, null,
    jsonb_build_object('person', p_person_id, 'account', p_account_id, 'title', p_title), 'ui', null, null);
  return v_id;
end;
$$;

-- ---------------------------------------------------------------------------
-- create_claim (FR-SIG-1). Confidence starts Unverified and is computed.
-- ---------------------------------------------------------------------------
create or replace function public.create_claim(
  p_claim_type text,
  p_subject_account_id uuid default null,
  p_subject_person_id uuid default null,
  p_value jsonb default '{}'::jsonb,
  p_stage text default null,
  p_event_date date default null,
  p_date_precision text default null,
  p_program text default 'dfr',
  p_owner_user_id uuid default null,
  p_next_action text default null,
  p_due_date date default null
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
  insert into public.claim (claim_type, program, subject_account_id, subject_person_id, value, stage,
    event_date, date_precision, owner_user_id, next_action, due_date)
  values (p_claim_type, coalesce(p_program, 'dfr'), p_subject_account_id, p_subject_person_id,
    coalesce(p_value, '{}'::jsonb), p_stage, p_event_date,
    coalesce(p_date_precision, case when p_event_date is not null then 'day' end),
    p_owner_user_id, p_next_action, p_due_date)
  returning id into v_id;
  perform public.recompute_confidence(v_id);
  perform public.write_audit('claim', v_id, null, null,
    jsonb_build_object('type', p_claim_type, 'account', p_subject_account_id, 'person', p_subject_person_id,
                       'stage', p_stage, 'event_date', p_event_date), 'ui', null, null);
  return v_id;
end;
$$;

-- ---------------------------------------------------------------------------
-- add_evidence (FR-SIG-2). The trigger recomputes confidence.
-- AI quotes are checked against the snapshot by the app (extraction/rules
-- quote-check) before this call, because snapshots live in Storage.
-- ---------------------------------------------------------------------------
create or replace function public.add_evidence(
  p_claim_id uuid,
  p_source_item_id uuid,
  p_quote text,
  p_stance text default 'supports',
  p_quote_prefix text default null,
  p_quote_suffix text default null,
  p_quote_translation text default null,
  p_captured_via text default 'manual'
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
  insert into public.claim_evidence (claim_id, source_item_id, quote, quote_prefix, quote_suffix,
    quote_translation, stance, captured_via)
  values (p_claim_id, p_source_item_id, p_quote, p_quote_prefix, p_quote_suffix,
    p_quote_translation, coalesce(p_stance, 'supports'), coalesce(p_captured_via, 'manual'))
  returning id into v_id;
  perform public.write_audit('claim_evidence', v_id, null, null,
    jsonb_build_object('claim', p_claim_id, 'stance', p_stance, 'via', p_captured_via), 'ui', null, p_source_item_id);
  return v_id;
end;
$$;

-- ---------------------------------------------------------------------------
-- set_confidence_override (FR-SIG-3): lead/admin only, stored separately,
-- audited with a reason. Null clears the override.
-- ---------------------------------------------------------------------------
create or replace function public.set_confidence_override(
  p_claim_id uuid,
  p_override text,
  p_reason text default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_old text;
begin
  perform public.require_permission('confidence.override');
  if p_override is not null and coalesce(trim(p_reason), '') = '' then
    raise exception 'an override needs a reason' using errcode = 'P0001';
  end if;
  select c.confidence_override into v_old from public.claim c where c.id = p_claim_id for update;
  if not found then
    raise exception 'claim not found' using errcode = 'P0002';
  end if;
  update public.claim set confidence_override = p_override where id = p_claim_id;
  perform public.write_audit('claim', p_claim_id, 'confidence_override', to_jsonb(v_old), to_jsonb(p_override),
    'ui', p_reason, null);
end;
$$;

-- ---------------------------------------------------------------------------
-- set_dfr_profile (FR-UNIV-2, FR-ACCT-3): agency type (owner-confirmed) and size.
-- Score and tier are written by the score recompute (P6), not here.
-- ---------------------------------------------------------------------------
create or replace function public.set_dfr_profile(
  p_account_id uuid,
  p_agency_type text,
  p_size_band text default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_kind text;
  v_old jsonb;
begin
  perform public.require_permission('evidence.write');
  select a.kind into v_kind from public.account a where a.id = p_account_id and a.merged_into_id is null;
  if v_kind is null then
    raise exception 'account not found' using errcode = 'P0002';
  end if;
  if v_kind not in ('agency', 'parent_body') then
    raise exception 'a DFR profile is only for agencies and parent bodies' using errcode = 'P0001';
  end if;
  select to_jsonb(p) into v_old from public.account_dfr_profile p where p.account_id = p_account_id;
  insert into public.account_dfr_profile (account_id, agency_type, size_band)
  values (p_account_id, p_agency_type, p_size_band)
  on conflict (account_id) do update set agency_type = excluded.agency_type, size_band = excluded.size_band;
  perform public.write_audit('account_dfr_profile', p_account_id, null, v_old,
    jsonb_build_object('agency_type', p_agency_type, 'size_band', p_size_band), 'ui', null, null);
end;
$$;

-- ---------------------------------------------------------------------------
-- merge_account / merge_person (FR-ACCT-6, G.5): the loser gets
-- merged_into_id, every reference is re-pointed in one transaction, the
-- loser row is kept. lead/admin only.
-- ---------------------------------------------------------------------------
create or replace function public.merge_account(p_loser uuid, p_winner uuid, p_reason text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.require_permission('record.merge');
  if p_loser = p_winner then
    raise exception 'cannot merge an account into itself' using errcode = 'P0001';
  end if;
  if coalesce(trim(p_reason), '') = '' then
    raise exception 'a merge needs a reason' using errcode = 'P0001';
  end if;
  if exists (select 1 from public.account where id in (p_loser, p_winner) and merged_into_id is not null) then
    raise exception 'one of the accounts is already merged' using errcode = 'P0001';
  end if;

  -- Hierarchy: children of the loser move to the winner; a winner that hung under the loser takes the loser's parent.
  update public.account set parent_account_id = (select parent_account_id from public.account where id = p_loser)
   where id = p_winner and parent_account_id = p_loser;
  update public.account set parent_account_id = p_winner where parent_account_id = p_loser and id <> p_winner;

  -- Aliases move unless the winner already has the same name.
  update public.account_alias al set account_id = p_winner
   where al.account_id = p_loser
     and not exists (select 1 from public.account_alias w
                     where w.account_id = p_winner
                       and public.f_unaccent(lower(w.alias)) = public.f_unaccent(lower(al.alias)));

  update public.account_relationship set from_account_id = p_winner
   where from_account_id = p_loser and to_account_id <> p_winner;
  update public.account_relationship set to_account_id = p_winner
   where to_account_id = p_loser and from_account_id <> p_winner;
  update public.suppression set account_id = p_winner where account_id = p_loser;
  update public.employment set account_id = p_winner where account_id = p_loser;
  update public.claim set subject_account_id = p_winner where subject_account_id = p_loser;
  update public.mention set resolved_account_id = p_winner where resolved_account_id = p_loser;
  update public.event_series set organiser_account_id = p_winner where organiser_account_id = p_loser;
  update public.account set merged_into_id = p_winner where merged_into_id = p_loser;
  update public.account set merged_into_id = p_winner where id = p_loser;

  perform public.write_audit('account', p_loser, 'merged_into_id', null, to_jsonb(p_winner), 'ui', p_reason, null);
end;
$$;

create or replace function public.merge_person(p_loser uuid, p_winner uuid, p_reason text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.require_permission('record.merge');
  if p_loser = p_winner then
    raise exception 'cannot merge a person into themselves' using errcode = 'P0001';
  end if;
  if coalesce(trim(p_reason), '') = '' then
    raise exception 'a merge needs a reason' using errcode = 'P0001';
  end if;
  if exists (select 1 from public.person where id in (p_loser, p_winner) and merged_into_id is not null) then
    raise exception 'one of the people is already merged' using errcode = 'P0001';
  end if;

  update public.person_email set person_id = p_winner where person_id = p_loser;
  update public.employment set person_id = p_winner where person_id = p_loser;
  update public.claim set subject_person_id = p_winner where subject_person_id = p_loser;
  update public.mention set resolved_person_id = p_winner where resolved_person_id = p_loser;
  update public.person set merged_into_id = p_winner where merged_into_id = p_loser;
  update public.person set merged_into_id = p_winner where id = p_loser;

  perform public.write_audit('person', p_loser, 'merged_into_id', null, to_jsonb(p_winner), 'ui', p_reason, null);
end;
$$;

-- RPC privileges: signed-in users may call (each checks its own permission).
do $$
declare
  f text;
begin
  foreach f in array array[
    'public.add_source_item(text, text, text, text, text, text, text, date, text, uuid, boolean)',
    'public.set_item_origin(uuid, uuid, text)',
    'public.top_account_matches(text, text, integer)',
    'public.create_account(text, text, text, text, text, text, uuid, uuid, uuid, text)',
    'public.create_person(text, text, text, text, uuid, uuid, text)',
    'public.add_employment(uuid, uuid, text, text, text, date, timestamptz, uuid)',
    'public.create_claim(text, uuid, uuid, jsonb, text, date, text, text, uuid, text, date)',
    'public.add_evidence(uuid, uuid, text, text, text, text, text, text)',
    'public.set_confidence_override(uuid, text, text)',
    'public.set_dfr_profile(uuid, text, text)',
    'public.merge_account(uuid, uuid, text)',
    'public.merge_person(uuid, uuid, text)'
  ] loop
    execute format('revoke execute on function %s from public, anon', f);
    execute format('grant execute on function %s to authenticated, service_role', f);
  end loop;
end;
$$;
