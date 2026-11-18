-- S-local-72: rule 9.1 v2, the tier and origin a saved page gets (remediation plan Phase 3 item 3, owner-approved
-- 18 Nov 2026 with the Phase 3 plan). "Count copies of the same page once; treat an agency's own website as the
-- strongest source; stop chat and research pages always counting as strong."
-- Owner module: evidence (source_item). Rule text: docs/rules.md 9.1; pure twin evidence/rules/source-tier.ts.
--
-- 1. rule_version 'source_tiers' v2 (read for the first time): rank (unchanged), vendorTier, vendorHosts,
--    notOwnDomains, ownDomainKinds, copyMinBytes, copyMaxUrls. Defaults = DEFAULT_SOURCE_TIER_PARAMS (parity test).
-- 2. source_url_host(), host_suffixes(), source_tier_decision(): the page's host (a Wayback copy → the address it
--    archived); vendor host → vendorTier (Weak); an agency's own domain (account.domain, kind in ownDomainKinds, not in
--    notOwnDomains, sub-domains included) → Primary; otherwise the tier the save path asked for.
-- 3. source_copy_root(): a new web page / pasted text / file whose cleaned text hash equals an earlier item's at another
--    address is a copy of that item's root (derivation 'copy'), when its stored text has ≥ copyMinBytes and fewer than
--    copyMaxUrls addresses share the text (more = a cookie wall, a login wall or a site shell, not one publication).
-- 4. add_source_item v5 (same signature): every save path (feeds, radar, research agent, Researcher chat tools, a
--    person's save, media) goes through 2 and 3, so the tier and origin are right at insert time. A video embedded in a
--    page (p_parent_item_id) takes the page's origin root (derivation 'summary'), like its images: one publication.
-- 5. source_item_guard: tier may change only inside correct_source_items (transaction-local setting), never otherwise.
-- 6. set_item_origin v3: an item's images, frames and embedded videos (derivation 'summary', through parent_item_id)
--    follow it, at any depth.
-- 7. correct_source_items(p_dry default true, p_reason): the clean-up for rows saved before this rule. Dry run reports
--    tier changes, new origins and every fact whose label would change; the write (approver/admin or service role,
--    reason required) changes tiers and origins, audits each row and recomputes each affected fact's confidence.
--    NOT run here: the owner reviews the dry run first.

-- ===========================================================================================================
-- 1. rule_version 'source_tiers' v2
-- ===========================================================================================================
update public.rule_version set valid_to = now()
 where rule = 'source_tiers' and program = 'dfr' and valid_to is null;
insert into public.rule_version (rule, program, version, params, reason)
values ('source_tiers', 'dfr', 2, $json${
  "rank": {"primary": 3, "strong": 2, "weak": 1},
  "vendorTier": "weak",
  "vendorHosts": ["dji.com", "dji.de", "dji.nl", "skydio.com", "flocksafety.com", "brincdrones.com", "axon.com", "parrot.com",
    "autelrobotics.com", "percepto.co", "percepto.com", "azurdrones.com", "flytbase.com", "coptrz.com", "heliguy.com",
    "drone-parts-center.com", "dronshop.ro", "dronenerds.com", "advexure.com", "citymesh.com", "droniq.de",
    "greyarro.ws", "drone-malin.com", "drone-consult.com", "smartpatrol.nl", "skydata.fi", "overfly.me", "helivr.com",
    "milestonesys.com", "securiton.de", "hygglo.se", "sokfotograf.se", "carigon.se", "grupoacre.es"],
  "notOwnDomains": ["gov.ie", "gov.pl", "gov.uk", "gov.si", "gov.cy", "gov.gr", "gouv.fr", "service-public.fr", "overheid.nl",
    "facebook.com", "instagram.com", "linkedin.com", "youtube.com", "x.com", "twitter.com", "wikipedia.org",
    "google.com", "mynewsdesk.com", "presseportal.de", "web.archive.org"],
  "ownDomainKinds": ["agency"],
  "copyMinBytes": 600,
  "copyMaxUrls": 10
}$json$::jsonb,
  'S-local-72, rule 9.1 v2: an agency''s own site is Primary; vendor and service-provider pages never prove alone (vendorTier); every other page keeps the tier its save path asked for; a page with the same text as an earlier one at another address is its copy (one origin).');

-- ===========================================================================================================
-- 2. Host and tier decision
-- ===========================================================================================================
create or replace function public.source_url_host(p_url text)
returns text
language plpgsql
immutable
set search_path = ''
as $$
declare
  v text := btrim(coalesce(p_url, ''));
  m text[];
begin
  m := regexp_match(v, '^https?://(?:www\.)?web\.archive\.org/web/[0-9]+[a-z_]*/(.+)$', 'i');
  if m is not null then
    v := regexp_replace(m[1], '^(https?):/(?!/)', '\1://', 'i');
    if v !~* '^[a-z][a-z0-9+.-]*://' then
      v := 'http://' || v;
    end if;
  end if;
  m := regexp_match(v, '^https?://(?:[^/@]*@)?([^/:?#]+)', 'i');
  if m is null then
    return null;
  end if;
  return nullif(regexp_replace(regexp_replace(lower(m[1]), '\.$', ''), '^www\.', ''), '');
end;
$$;
comment on function public.source_url_host(text) is 'S-local-72: the host a page speaks for (lower case, no www., no port); a Wayback Machine copy → the archived address''s host. TS twin: evidence/rules/source-tier.ts › sourceHost.';

create or replace function public.host_suffixes(p_host text)
returns text[]
language sql
immutable
set search_path = ''
as $$
  select coalesce(array_agg(array_to_string(x.p[i:], '.') order by i), '{}'::text[])
  from (select string_to_array(p_host, '.') as p) x
  cross join lateral generate_series(1, greatest(coalesce(array_length(x.p, 1), 0) - 1, 0)) as i;
$$;
comment on function public.host_suffixes(text) is 'S-local-72: a.b.police.hu → {a.b.police.hu, b.police.hu, police.hu}; never the bare top-level domain.';

create or replace function public.source_tier_decision(p_url text, p_kind text, p_requested text, p_params jsonb default null)
returns table (tier text, reason text)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_params jsonb := p_params;
  v_host text;
  v_suffixes text[];
begin
  if v_params is null then
    select rv.params into v_params from public.rule_version rv
    where rv.rule = 'source_tiers' and rv.program = 'dfr' and rv.valid_to is null;
  end if;
  v_params := coalesce(v_params, '{}'::jsonb);
  if coalesce(p_kind, 'web') not in ('web', 'video') then
    return query select p_requested, 'requested'::text;
    return;
  end if;
  v_host := public.source_url_host(p_url);
  if v_host is null then
    return query select p_requested, 'requested'::text;
    return;
  end if;
  v_suffixes := public.host_suffixes(v_host);

  if exists (select 1 from jsonb_array_elements_text(coalesce(v_params -> 'vendorHosts', '[]'::jsonb)) h(v)
             where lower(h.v) = any (v_suffixes)) then
    return query select coalesce(v_params ->> 'vendorTier', 'weak'), 'vendor'::text;
    return;
  end if;

  if exists (
    select 1 from public.account a
    where lower(a.domain) = any (v_suffixes)
      and a.merged_into_id is null
      and a.kind in (select k.v from jsonb_array_elements_text(coalesce(v_params -> 'ownDomainKinds', '["agency"]'::jsonb)) k(v))
      and lower(a.domain) not in (select lower(n.v) from jsonb_array_elements_text(coalesce(v_params -> 'notOwnDomains', '[]'::jsonb)) n(v))
  ) then
    return query select 'primary'::text, 'own_site'::text;
    return;
  end if;

  return query select p_requested, 'requested'::text;
end;
$$;
comment on function public.source_tier_decision(text, text, text, jsonb) is 'S-local-72, rule 9.1 v2: the tier a saved web page or video gets (vendor → vendorTier; agency''s own domain → primary; else the requested tier). Params from rule_version source_tiers unless p_params is given (parity test). TS twin: decideSourceTier.';
revoke all on function public.source_tier_decision(text, text, text, jsonb) from public, anon, authenticated;
grant execute on function public.source_tier_decision(text, text, text, jsonb) to service_role;

-- ===========================================================================================================
-- 3. Copy root for a new item
-- ===========================================================================================================
create or replace function public.source_copy_root(p_content_hash text, p_normalized_url text, p_snapshot_path text, p_params jsonb default null)
returns uuid
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_params jsonb := p_params;
  v_bytes bigint;
  v_urls integer;
  v_root uuid;
begin
  if p_snapshot_path is null or p_content_hash is null then
    return null;
  end if;
  if v_params is null then
    select rv.params into v_params from public.rule_version rv
    where rv.rule = 'source_tiers' and rv.program = 'dfr' and rv.valid_to is null;
  end if;
  v_params := coalesce(v_params, '{}'::jsonb);

  select (o.metadata ->> 'size')::bigint into v_bytes
  from storage.objects o where o.bucket_id = 'snapshots' and o.name = p_snapshot_path;
  if v_bytes is null or v_bytes < coalesce((v_params ->> 'copyMinBytes')::integer, 600) then
    return null;
  end if;

  select count(distinct si.normalized_url) into v_urls
  from public.source_item si
  where si.content_hash = p_content_hash and si.normalized_url <> p_normalized_url
    and si.capture_kind in ('web', 'pasted_text', 'file');
  if v_urls < 1 or v_urls >= coalesce((v_params ->> 'copyMaxUrls')::integer, 10) then
    return null;
  end if;

  select coalesce(si.origin_item_id, si.id) into v_root
  from public.source_item si
  where si.content_hash = p_content_hash and si.normalized_url <> p_normalized_url
    and si.capture_kind in ('web', 'pasted_text', 'file')
  order by si.fetched_at, si.id
  limit 1;
  return v_root;
end;
$$;
comment on function public.source_copy_root(text, text, text, jsonb) is 'S-local-72, rule 9.1 v2: the root of the earliest item with the same cleaned text at another address, when the text is long enough (copyMinBytes, from the stored snapshot''s size) and shared by fewer than copyMaxUrls addresses; else null. TS twin: isCopyCandidate.';
revoke all on function public.source_copy_root(text, text, text, jsonb) from public, anon, authenticated;
grant execute on function public.source_copy_root(text, text, text, jsonb) to service_role;

-- ===========================================================================================================
-- 4. add_source_item v5 (same signature as v4, S-local-53)
-- ===========================================================================================================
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
  p_file_type text default null,
  p_parent_item_id uuid default null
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
  v_tier_reason text := 'requested';
  v_primary boolean := coalesce(p_is_primary_publisher, false);
  v_writer uuid;
  v_block uuid;
  v_strength text;
  v_parent public.source_item;
  v_origin uuid;
  v_derivation text;
begin
  if not public.is_service_role() then
    perform public.require_permission('evidence.write');
  end if;
  if v_kind not in ('web', 'image', 'video') and p_url <> format('secura://%s/%s', v_kind, p_content_hash) then
    raise exception 'a % source must use its internal address', v_kind using errcode = '22023';
  end if;
  if v_kind in ('image', 'video') and p_url !~ '^https?://' then
    raise exception 'an image or video keeps its public address' using errcode = '22023';
  end if;
  if v_kind = 'team_note' then
    v_tier := 'weak';
    v_tier_reason := 'team_note';
    v_primary := false;
    v_writer := (select auth.uid());
    if v_writer is null then
      raise exception 'a team note needs a signed-in author' using errcode = '42501';
    end if;
  end if;

  if p_parent_item_id is not null then
    select * into v_parent from public.source_item si where si.id = p_parent_item_id;
    if not found then
      raise exception 'the parent page was not found' using errcode = 'P0002';
    end if;
    if v_parent.capture_kind = 'image' then
      raise exception 'an image cannot be a parent' using errcode = '22023';
    end if;
    if v_kind not in ('image', 'video') then
      raise exception 'only an image or a video has a parent page' using errcode = '22023';
    end if;
  end if;

  if v_kind = 'image' then
    if p_parent_item_id is null or p_file_path is null or p_file_type is null then
      raise exception 'an image needs its page and its stored file' using errcode = '22023';
    end if;
    if p_normalized_url <> format('secura://image/%s', p_content_hash) then
      raise exception 'an image is keyed by secura://image/<content hash>' using errcode = '22023';
    end if;
    -- Rule 9.1: an image is part of its page's publication, never a second origin.
    v_tier := v_parent.tier;
    v_tier_reason := 'parent';
    v_primary := v_parent.is_primary_publisher;
    v_origin := coalesce(v_parent.origin_item_id, v_parent.id);
    v_derivation := 'summary';
  end if;

  select si.id into v_existing
  from public.source_item si
  where si.normalized_url = p_normalized_url and si.content_hash = p_content_hash;
  if v_existing is not null then
    return query select v_existing, false;
    return;
  end if;

  -- S-local-72, rule 9.1 v2: the tier of a public page is decided by its address (vendor → Weak, agency's own
  -- site → Primary, else as asked); the origin of a copy is the root of the earlier item with the same text.
  if v_kind in ('web', 'video') then
    select d.tier, d.reason into v_tier, v_tier_reason
    from public.source_tier_decision(p_url, v_kind, p_tier) d;
    if v_tier_reason = 'own_site' then
      v_primary := true;
    elsif v_tier_reason = 'vendor' then
      v_primary := false;
    end if;
  end if;
  if v_kind = 'video' and p_parent_item_id is not null then
    -- A video embedded in a page is part of that publication, like its images.
    v_origin := coalesce(v_parent.origin_item_id, v_parent.id);
    v_derivation := 'summary';
  elsif v_kind in ('web', 'pasted_text', 'file') then
    v_origin := public.source_copy_root(p_content_hash, p_normalized_url, p_snapshot_path);
    if v_origin is not null then
      v_derivation := 'copy';
    end if;
  end if;

  if v_kind in ('web', 'video') then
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
    capture_kind, captured_from, file_path, file_type, written_by,
    parent_item_id, origin_item_id, derivation)
  values (
    p_source_id, p_url, p_normalized_url, p_title, p_publisher, p_publish_date, p_language, v_tier,
    v_primary, v_previous, p_content_hash, p_snapshot_path,
    v_kind, nullif(trim(p_captured_from), ''), p_file_path, p_file_type, v_writer,
    p_parent_item_id, v_origin, v_derivation)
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
    jsonb_build_object('url', p_url, 'tier', v_tier, 'requested_tier', p_tier, 'tier_reason', v_tier_reason,
      'supersedes', v_previous, 'capture_kind', v_kind, 'parent', p_parent_item_id, 'origin', v_origin, 'derivation', v_derivation),
    case when public.is_service_role() then 'job' else 'ui' end, null, v_id);
  return query select v_id, true;
end;
$$;

revoke execute on function public.add_source_item(text, text, text, text, text, text, text, date, text, uuid, boolean, text, text, text, text, uuid) from public, anon;
grant execute on function public.add_source_item(text, text, text, text, text, text, text, date, text, uuid, boolean, text, text, text, text, uuid) to authenticated, service_role;

-- ===========================================================================================================
-- 5. G.4 guard: tier changes only inside correct_source_items
-- ===========================================================================================================
create or replace function public.source_item_guard()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'UPDATE' then
    if (new.url, new.normalized_url, new.content_hash, new.snapshot_path,
        new.source_id, new.supersedes_item_id, new.fetched_at, new.publish_date, new.title, new.publisher, new.language,
        new.capture_kind, new.captured_from, new.file_path, new.file_type, new.written_by, new.parent_item_id)
       is distinct from
       (old.url, old.normalized_url, old.content_hash, old.snapshot_path,
        old.source_id, old.supersedes_item_id, old.fetched_at, old.publish_date, old.title, old.publisher, old.language,
        old.capture_kind, old.captured_from, old.file_path, old.file_type, old.written_by, old.parent_item_id)
       or (new.tier is distinct from old.tier
           and coalesce(current_setting('secura.source_correction', true), '') <> 'on') then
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

-- ===========================================================================================================
-- 6. set_item_origin v3: images, frames and embedded videos follow their page at any depth
-- ===========================================================================================================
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
  v_kind text;
begin
  perform public.require_permission('evidence.write');
  select si.origin_item_id, si.capture_kind into v_old, v_kind from public.source_item si where si.id = p_item_id for update;
  if not found then
    raise exception 'source item not found' using errcode = 'P0002';
  end if;
  if v_kind = 'image' then
    raise exception 'an image''s origin follows its page; mark the page instead' using errcode = '22023';
  end if;

  create temporary table if not exists pg_temp._origin_family (id uuid primary key) on commit drop;
  truncate pg_temp._origin_family;
  insert into pg_temp._origin_family (id)
  with recursive fam as (
    select c.id from public.source_item c where c.parent_item_id = p_item_id
    union
    select c.id from public.source_item c join fam f on c.parent_item_id = f.id
  )
  select s.id from public.source_item s
  where s.id in (select fam.id from fam)
    and s.derivation = 'summary'
    and s.origin_item_id is not distinct from coalesce(v_old, p_item_id);

  if p_origin_item_id is not null then
    -- The family first (to the new root), so the G.4 trigger does not see them as copies of this item.
    update public.source_item set origin_item_id = p_origin_item_id
     where id in (select f.id from pg_temp._origin_family f);
    update public.source_item
       set origin_item_id = p_origin_item_id,
           derivation = p_derivation
     where id = p_item_id;
  else
    update public.source_item
       set origin_item_id = null,
           derivation = null
     where id = p_item_id;
    update public.source_item set origin_item_id = p_item_id
     where id in (select f.id from pg_temp._origin_family f);
  end if;
  perform public.write_audit('source_item', p_item_id, 'origin_item_id',
    to_jsonb(v_old), jsonb_build_object('origin', p_origin_item_id, 'derivation', p_derivation), 'ui', null, p_item_id);
end;
$$;

-- ===========================================================================================================
-- 7. correct_source_items: the clean-up for rows saved before rule 9.1 v2 (dry run by default)
-- ===========================================================================================================
create or replace function public.confidence_label_of(p_sup_primary integer, p_sup_strong integer, p_best_sup integer, p_best_con integer, p_strong_needed integer)
returns text
language sql
immutable
set search_path = ''
as $$
  select case
    when p_best_con is not null and (p_best_sup is null or p_best_con >= p_best_sup) then 'sources_disagree'
    when coalesce(p_sup_primary, 0) > 0 then 'verified'
    when coalesce(p_sup_strong, 0) >= p_strong_needed then 'verified'
    when coalesce(p_sup_strong, 0) >= 1 then 'likely'
    else 'single_weak_source'
  end;
$$;
comment on function public.confidence_label_of(integer, integer, integer, integer, integer) is 'S-local-72: the label step of recompute_confidence (rules 9.1 / 9.2), for the dry run of correct_source_items.';

create or replace function public.correct_source_items_run(p_dry boolean, p_reason text, p_examples integer default 20)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_params jsonb;
  v_min_bytes integer;
  v_max_urls integer;
  v_strong_needed integer;
  v_reason text := coalesce(nullif(btrim(p_reason), ''), 'S-local-72: rule 9.1 v2 clean-up');
  v_result jsonb;
  v_claim uuid;
begin
  select rv.params into v_params from public.rule_version rv
  where rv.rule = 'source_tiers' and rv.program = 'dfr' and rv.valid_to is null;
  v_params := coalesce(v_params, '{}'::jsonb);
  v_min_bytes := coalesce((v_params ->> 'copyMinBytes')::integer, 600);
  v_max_urls := coalesce((v_params ->> 'copyMaxUrls')::integer, 10);
  select coalesce((rv.params ->> 'strongOriginsToConfirm')::integer, 2) into v_strong_needed
  from public.rule_version rv where rv.rule = 'confidence' and rv.program = 'dfr' and rv.valid_to is null;
  v_strong_needed := coalesce(v_strong_needed, 2);

  -- Tiers: web pages and videos judged by their address (requested = the tier they were saved with).
  create temporary table if not exists pg_temp._fix_tier (id uuid primary key, old_tier text, new_tier text, why text, host text) on commit drop;
  truncate pg_temp._fix_tier;
  insert into pg_temp._fix_tier (id, old_tier, new_tier, why, host)
  select si.id, si.tier, d.tier, d.reason, public.source_url_host(si.url)
  from public.source_item si
  cross join lateral public.source_tier_decision(si.url, si.capture_kind, si.tier, v_params) d
  where si.capture_kind in ('web', 'video') and d.reason <> 'requested' and d.tier <> si.tier;
  -- Images take their page's tier.
  insert into pg_temp._fix_tier (id, old_tier, new_tier, why, host)
  select c.id, c.tier, t.new_tier, 'parent', t.host
  from public.source_item c join pg_temp._fix_tier t on t.id = c.parent_item_id
  where c.capture_kind = 'image' and c.tier <> t.new_tier
  on conflict (id) do nothing;

  -- Origins: same cleaned text at other addresses (the earliest item is the root).
  create temporary table if not exists pg_temp._fix_origin (id uuid primary key, old_origin uuid, new_origin uuid, derivation text, why text) on commit drop;
  truncate pg_temp._fix_origin;
  insert into pg_temp._fix_origin (id, old_origin, new_origin, derivation, why)
  with x as (
    select si.id, si.content_hash, si.normalized_url, si.fetched_at, si.origin_item_id, (o.metadata ->> 'size')::bigint as sz
    from public.source_item si
    left join storage.objects o on o.bucket_id = 'snapshots' and o.name = si.snapshot_path
    where si.capture_kind in ('web', 'pasted_text', 'file')
  ),
  g as (
    select x.content_hash from x group by x.content_hash
    having count(distinct x.normalized_url) between 2 and v_max_urls and max(x.sz) >= v_min_bytes
  ),
  r as (
    select distinct on (x.content_hash) x.content_hash, coalesce(x.origin_item_id, x.id) as root
    from x where x.content_hash in (select g.content_hash from g)
    order by x.content_hash, x.fetched_at, x.id
  )
  select x.id, x.origin_item_id, r.root, 'copy', 'same_text'
  from x join r on r.content_hash = x.content_hash
  where x.origin_item_id is null and x.id <> r.root
    and not exists (select 1 from public.source_item c where c.origin_item_id = x.id and c.derivation is distinct from 'summary');
  -- Embedded videos: the page's root (after the copies above).
  insert into pg_temp._fix_origin (id, old_origin, new_origin, derivation, why)
  select v.id, v.origin_item_id, coalesce(fp.new_origin, p.origin_item_id, p.id), 'summary', 'embedded_video'
  from public.source_item v
  join public.source_item p on p.id = v.parent_item_id
  left join pg_temp._fix_origin fp on fp.id = p.id
  where v.capture_kind = 'video' and v.origin_item_id is null
    and not exists (select 1 from public.source_item c where c.origin_item_id = v.id and c.derivation is distinct from 'summary')
  on conflict (id) do nothing;
  -- Their images, frames and embedded videos follow (any depth).
  insert into pg_temp._fix_origin (id, old_origin, new_origin, derivation, why)
  with recursive fam as (
    select c.id, f.new_origin, coalesce(f.old_origin, f.id) as follows
    from public.source_item c join pg_temp._fix_origin f on c.parent_item_id = f.id
    union
    select c.id, fam.new_origin, fam.follows
    from public.source_item c join fam on c.parent_item_id = fam.id
  )
  select s.id, s.origin_item_id, fam.new_origin, 'summary', 'follows_parent'
  from fam join public.source_item s on s.id = fam.id
  where s.derivation = 'summary' and s.origin_item_id is not distinct from fam.follows
  on conflict (id) do nothing;

  -- Facts whose evidence touches a changed item (or a new root): labels before and after.
  create temporary table if not exists pg_temp._fix_claim (claim_id uuid primary key, stored text, override text, old_calc text, new_calc text) on commit drop;
  truncate pg_temp._fix_claim;
  insert into pg_temp._fix_claim (claim_id, stored, override, old_calc, new_calc)
  with touched as (
    select t.id from pg_temp._fix_tier t
    union select f.id from pg_temp._fix_origin f
    union select f.new_origin from pg_temp._fix_origin f
  ),
  cl as (
    select distinct e.claim_id from public.claim_evidence e where e.source_item_id in (select touched.id from touched)
  ),
  ev as (
    select e.claim_id, e.stance,
           coalesce(si.origin_item_id, si.id) as old_origin,
           coalesce(fo.new_origin, si.origin_item_id, si.id) as new_origin,
           case si.tier when 'primary' then 3 when 'strong' then 2 else 1 end as old_rank,
           case coalesce(ft.new_tier, si.tier) when 'primary' then 3 when 'strong' then 2 else 1 end as new_rank
    from public.claim_evidence e
    join public.source_item si on si.id = e.source_item_id
    left join pg_temp._fix_tier ft on ft.id = si.id
    left join pg_temp._fix_origin fo on fo.id = si.id
    where e.claim_id in (select cl.claim_id from cl) and length(trim(e.quote)) > 0
  ),
  old_po as (select ev.claim_id, ev.stance, ev.old_origin, max(ev.old_rank) as rk from ev group by 1, 2, 3),
  new_po as (select ev.claim_id, ev.stance, ev.new_origin, max(ev.new_rank) as rk from ev group by 1, 2, 3),
  old_l as (
    select o.claim_id, public.confidence_label_of(
      (count(*) filter (where o.stance = 'supports' and o.rk = 3))::integer,
      (count(*) filter (where o.stance = 'supports' and o.rk = 2))::integer,
      max(o.rk) filter (where o.stance = 'supports'),
      max(o.rk) filter (where o.stance = 'contradicts'), v_strong_needed) as label
    from old_po o group by o.claim_id
  ),
  new_l as (
    select n.claim_id, public.confidence_label_of(
      (count(*) filter (where n.stance = 'supports' and n.rk = 3))::integer,
      (count(*) filter (where n.stance = 'supports' and n.rk = 2))::integer,
      max(n.rk) filter (where n.stance = 'supports'),
      max(n.rk) filter (where n.stance = 'contradicts'), v_strong_needed) as label
    from new_po n group by n.claim_id
  )
  select c.id, c.confidence, c.confidence_override, o.label, n.label
  from public.claim c
  join old_l o on o.claim_id = c.id
  join new_l n on n.claim_id = c.id;

  v_result := jsonb_build_object(
    'dry', p_dry,
    'rule_version', (select rv.id from public.rule_version rv where rv.rule = 'source_tiers' and rv.program = 'dfr' and rv.valid_to is null),
    'items_tier', jsonb_build_object(
      'total', (select count(*) from pg_temp._fix_tier),
      'by_change', coalesce((select jsonb_object_agg(k, n) from (
          select t.old_tier || '→' || t.new_tier || ' (' || t.why || ')' as k, count(*) as n from pg_temp._fix_tier t group by 1) s), '{}'::jsonb),
      'top_hosts', coalesce((select jsonb_agg(jsonb_build_object('host', s.host, 'change', s.k, 'items', s.n) order by s.n desc) from (
          select t.host, t.old_tier || '→' || t.new_tier as k, count(*) as n from pg_temp._fix_tier t group by 1, 2 order by 3 desc limit 25) s), '[]'::jsonb)),
    'items_origin', jsonb_build_object(
      'total', (select count(*) from pg_temp._fix_origin),
      'by_reason', coalesce((select jsonb_object_agg(s.why, s.n) from (select f.why, count(*) as n from pg_temp._fix_origin f group by 1) s), '{}'::jsonb),
      'roots', (select count(distinct f.new_origin) from pg_temp._fix_origin f where f.why = 'same_text'),
      'examples', coalesce((select jsonb_agg(e) from (
          select jsonb_build_object('copy', left(c.url, 160), 'copy_title', left(c.title, 100), 'root', left(r.url, 160), 'root_title', left(r.title, 100)) as e
          from pg_temp._fix_origin f join public.source_item c on c.id = f.id join public.source_item r on r.id = f.new_origin
          where f.why = 'same_text' and exists (select 1 from public.claim_evidence ce where ce.source_item_id in (f.id, f.new_origin))
          order by c.fetched_at desc limit 10) s), '[]'::jsonb)),
    'facts', jsonb_build_object(
      'touched', (select count(*) from pg_temp._fix_claim),
      'label_changes', coalesce((select jsonb_object_agg(s.k, s.n) from (
          select c.old_calc || '→' || c.new_calc as k, count(*) as n from pg_temp._fix_claim c where c.old_calc <> c.new_calc group by 1) s), '{}'::jsonb),
      'shown_label_changes', (select count(*) from pg_temp._fix_claim c where c.old_calc <> c.new_calc and c.override is null),
      'held_by_override', (select count(*) from pg_temp._fix_claim c where c.old_calc <> c.new_calc and c.override is not null),
      'stored_already_stale', (select count(*) from pg_temp._fix_claim c where c.stored is distinct from c.old_calc),
      'dji_dock_verified_lost', (select count(*) from pg_temp._fix_claim c join public.claim cl on cl.id = c.claim_id
          where cl.claim_type = 'dock_deployment' and lower(coalesce(cl.value ->> 'vendor', '')) = 'dji'
            and c.old_calc = 'verified' and c.new_calc <> 'verified' and c.override is null),
      'dji_dock_verified_gained', (select count(*) from pg_temp._fix_claim c join public.claim cl on cl.id = c.claim_id
          where cl.claim_type = 'dock_deployment' and lower(coalesce(cl.value ->> 'vendor', '')) = 'dji'
            and c.old_calc <> 'verified' and c.new_calc = 'verified' and c.override is null),
      'examples', coalesce((select jsonb_agg(e) from (
          select jsonb_build_object(
            'claim_id', c.claim_id, 'account', a.canonical_name, 'country', a.country_code, 'fact', cl.claim_type,
            'vendor', cl.value ->> 'vendor', 'from', c.old_calc, 'to', c.new_calc, 'override', c.override,
            'changed_pages', (select jsonb_agg(jsonb_build_object('url', left(si.url, 140),
                  'tier', case when ft.id is not null then ft.old_tier || '→' || ft.new_tier || ' (' || ft.why || ')' end,
                  'copy_of', case when fo.id is not null then left(r.url, 140) end))
                from public.claim_evidence ce join public.source_item si on si.id = ce.source_item_id
                left join pg_temp._fix_tier ft on ft.id = si.id
                left join pg_temp._fix_origin fo on fo.id = si.id
                left join public.source_item r on r.id = fo.new_origin
                where ce.claim_id = c.claim_id and (ft.id is not null or fo.id is not null))) as e
          from pg_temp._fix_claim c
          join public.claim cl on cl.id = c.claim_id
          left join public.account a on a.id = cl.subject_account_id
          where c.old_calc <> c.new_calc
          order by (cl.claim_type = 'dock_deployment') desc, (c.old_calc = 'verified') desc, a.canonical_name
          limit greatest(coalesce(p_examples, 20), 0)) s), '[]'::jsonb)));

  if p_dry then
    return v_result;
  end if;

  -- The write: tiers, then origins (followers first, so the G.4 trigger never sees a root with copies), audited per
  -- row, then every touched fact recomputed (rule 9.1 / 9.2).
  perform set_config('secura.source_correction', 'on', true);
  update public.source_item si set tier = t.new_tier,
         is_primary_publisher = case when t.why = 'own_site' then true when t.why = 'vendor' then false else si.is_primary_publisher end
    from pg_temp._fix_tier t where t.id = si.id;
  perform set_config('secura.source_correction', 'off', true);
  insert into public.audit_log (entity_table, entity_id, field, old_value, new_value, actor_user_id, actor_source, reason, source_item_id)
  select 'source_item', t.id, 'tier', to_jsonb(t.old_tier), jsonb_build_object('tier', t.new_tier, 'why', t.why), (select auth.uid()), 'job', v_reason, t.id
  from pg_temp._fix_tier t;

  update public.source_item si set origin_item_id = f.new_origin
    from pg_temp._fix_origin f where f.id = si.id and f.why = 'follows_parent';
  update public.source_item si set origin_item_id = f.new_origin, derivation = f.derivation
    from pg_temp._fix_origin f where f.id = si.id and f.why <> 'follows_parent';
  insert into public.audit_log (entity_table, entity_id, field, old_value, new_value, actor_user_id, actor_source, reason, source_item_id)
  select 'source_item', f.id, 'origin_item_id', to_jsonb(f.old_origin), jsonb_build_object('origin', f.new_origin, 'derivation', f.derivation, 'why', f.why), (select auth.uid()), 'job', v_reason, f.id
  from pg_temp._fix_origin f;

  for v_claim in select c.claim_id from pg_temp._fix_claim c loop
    perform public.recompute_confidence(v_claim);
  end loop;

  return v_result || jsonb_build_object('written', true);
end;
$$;
comment on function public.correct_source_items_run(boolean, text, integer) is 'S-local-72: internal body of correct_source_items; not callable by clients.';
revoke all on function public.correct_source_items_run(boolean, text, integer) from public, anon, authenticated;

create or replace function public.correct_source_items(p_dry boolean default true, p_reason text default null, p_examples integer default 20)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_service_role() then
    if coalesce(p_dry, true) then
      perform public.require_permission('collector.manage');
    else
      perform public.require_permission('confidence.override');
    end if;
  end if;
  if not coalesce(p_dry, true) and nullif(btrim(p_reason), '') is null then
    raise exception 'the clean-up needs a reason' using errcode = '22023';
  end if;
  return public.correct_source_items_run(coalesce(p_dry, true), p_reason, p_examples);
end;
$$;
comment on function public.correct_source_items(boolean, text, integer) is 'S-local-72: re-tiers and links copies of source items saved before rule 9.1 v2, then recomputes the touched facts. Dry run by default (collector.manage); the write needs confidence.override (approver/admin) or the service role, and a reason. Audited per row.';
revoke all on function public.correct_source_items(boolean, text, integer) from public, anon;
grant execute on function public.correct_source_items(boolean, text, integer) to authenticated, service_role;
