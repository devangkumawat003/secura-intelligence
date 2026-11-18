-- S-local-72 part 2 (remediation plan Phase 3 item 3, owner-approved 18 Nov 2026 with the Phase 3 plan): the same
-- publication saved more than once counts as one origin, beyond the exact same text of part 1.
-- Found in the part 1 dry run: the Midt-Norge DJI dock fact was Verified from one conference PDF saved at
-- ...dronekonference-2026.pdf and ...dronekonference-2026.pdf?v=260903 (different extracted text, so different
-- hashes), and every new version of an address (supersedes_item_id) counted as a new origin (835 versions; 29 facts
-- cite two versions of one address).
--
-- 1. source_document_key(normalized_url): a document address (path ending .pdf .doc .docx .odt .rtf .xls .xlsx .ppt
--    .pptx) without its query and fragment; expression index. TS twin: evidence/rules/source-tier.ts › documentKey.
-- 2. source_publication_root(hash, normalized_url, snapshot_path, previous): the root of (a) the earliest item with the
--    same text at another address (part 1 guards), else (b) the earlier version of this address, else (c) the earliest
--    item with the same document key at another address. Reason 'same_text' | 'earlier_version' | 'same_document'.
-- 3. add_source_item v6 (same signature): uses 2 for web pages, pasted text and files (after the version lookup).
-- 4. correct_source_items_run v2: joins items by all three links at once (label propagation), so a PDF saved at two
--    query strings and re-fetched later ends with one root. Still dry run by default; NOT run here.

create or replace function public.source_document_key(p_normalized_url text)
returns text
language sql
immutable
set search_path = ''
as $$
  select case
    when lower(split_part(split_part(p_normalized_url, '#', 1), '?', 1)) ~ '^https?://[^/]+/.*\.(pdf|docx?|odt|rtf|xlsx?|pptx?)$'
      then lower(split_part(split_part(p_normalized_url, '#', 1), '?', 1))
  end;
$$;
comment on function public.source_document_key(text) is 'S-local-72: a document address without its query and fragment (same file at ?v=… is the same document); null for other addresses. TS twin: documentKey.';

create index if not exists source_item_document_key_idx on public.source_item (public.source_document_key(normalized_url))
  where public.source_document_key(normalized_url) is not null;

create or replace function public.source_publication_root(p_content_hash text, p_normalized_url text, p_snapshot_path text, p_previous uuid default null, p_params jsonb default null)
returns table (root uuid, why text)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_root uuid;
  v_key text;
begin
  v_root := public.source_copy_root(p_content_hash, p_normalized_url, p_snapshot_path, p_params);
  if v_root is not null then
    return query select v_root, 'same_text'::text;
    return;
  end if;
  if p_previous is not null then
    select coalesce(si.origin_item_id, si.id) into v_root from public.source_item si where si.id = p_previous;
    if v_root is not null then
      return query select v_root, 'earlier_version'::text;
      return;
    end if;
  end if;
  v_key := public.source_document_key(p_normalized_url);
  if v_key is not null then
    select coalesce(si.origin_item_id, si.id) into v_root
    from public.source_item si
    where public.source_document_key(si.normalized_url) = v_key and si.normalized_url <> p_normalized_url
      and si.capture_kind = 'web'
    order by si.fetched_at, si.id
    limit 1;
    if v_root is not null then
      return query select v_root, 'same_document'::text;
      return;
    end if;
  end if;
end;
$$;
comment on function public.source_publication_root(text, text, text, uuid, jsonb) is 'S-local-72, rule 9.1 v2: the origin root of a new item that is the same publication as an earlier one (same text / earlier version / same document), with the reason; no row when it is a new publication.';
revoke all on function public.source_publication_root(text, text, text, uuid, jsonb) from public, anon, authenticated;
grant execute on function public.source_publication_root(text, text, text, uuid, jsonb) to service_role;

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
  v_origin_why text;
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

  -- S-local-72: the same publication saved again (same text elsewhere, a new version of this address, the same
  -- document at another query string) counts as one origin.
  if v_origin is null and v_kind in ('web', 'pasted_text', 'file') then
    select pr.root, pr.why into v_origin, v_origin_why
    from public.source_publication_root(p_content_hash, p_normalized_url, p_snapshot_path, v_previous) pr;
    if v_origin is not null then
      v_derivation := 'copy';
    end if;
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
      'supersedes', v_previous, 'capture_kind', v_kind, 'parent', p_parent_item_id, 'origin', v_origin, 'origin_why', v_origin_why, 'derivation', v_derivation),
    case when public.is_service_role() then 'job' else 'ui' end, null, v_id);
  return query select v_id, true;
end;
$$;

revoke execute on function public.add_source_item(text, text, text, text, text, text, text, date, text, uuid, boolean, text, text, text, text, uuid) from public, anon;
grant execute on function public.add_source_item(text, text, text, text, text, text, text, date, text, uuid, boolean, text, text, text, text, uuid) to authenticated, service_role;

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
  v_i integer;
  v_n1 integer;
  v_n2 integer;
  v_n3 integer;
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

  -- Origins: one publication saved more than once. Items are joined when they share the same cleaned text (long
  -- enough, few enough addresses), the same address (earlier versions) or the same document path (query ignored);
  -- each group's earliest item is the root (label propagation until nothing changes).
  create temporary table if not exists pg_temp._pub (id uuid primary key, ord bigint not null, nurl text, dockey text, hash text, hash_ok boolean not null default false, label bigint not null) on commit drop;
  truncate pg_temp._pub;
  insert into pg_temp._pub (id, ord, nurl, dockey, hash, label)
  select si.id, row_number() over (order by si.fetched_at, si.id), si.normalized_url, public.source_document_key(si.normalized_url), si.content_hash, 0
  from public.source_item si
  where si.capture_kind in ('web', 'pasted_text', 'file') and si.origin_item_id is null
    and not exists (select 1 from public.source_item c where c.origin_item_id = si.id and c.derivation is distinct from 'summary');
  update pg_temp._pub set label = ord;
  create index if not exists _pub_ord on pg_temp._pub (ord);
  update pg_temp._pub p set hash_ok = true
  where p.hash in (
    select q.hash from pg_temp._pub q
    join public.source_item si on si.id = q.id
    left join storage.objects o on o.bucket_id = 'snapshots' and o.name = si.snapshot_path
    group by q.hash
    having count(distinct q.nurl) between 2 and v_max_urls and max((o.metadata ->> 'size')::bigint) >= v_min_bytes);
  for v_i in 1..60 loop
    update pg_temp._pub p set label = m.l
      from (select q.id, min(q.label) over (partition by q.nurl) as l from pg_temp._pub q) m
     where m.id = p.id and m.l < p.label;
    get diagnostics v_n1 = row_count;
    update pg_temp._pub p set label = m.l
      from (select q.id, min(q.label) over (partition by q.dockey) as l from pg_temp._pub q where q.dockey is not null) m
     where m.id = p.id and m.l < p.label;
    get diagnostics v_n2 = row_count;
    update pg_temp._pub p set label = m.l
      from (select q.id, min(q.label) over (partition by q.hash) as l from pg_temp._pub q where q.hash_ok) m
     where m.id = p.id and m.l < p.label;
    get diagnostics v_n3 = row_count;
    exit when v_n1 + v_n2 + v_n3 = 0;
  end loop;

  create temporary table if not exists pg_temp._fix_origin (id uuid primary key, old_origin uuid, new_origin uuid, derivation text, why text) on commit drop;
  truncate pg_temp._fix_origin;
  insert into pg_temp._fix_origin (id, old_origin, new_origin, derivation, why)
  select p.id, null, r.id, 'copy',
         case when p.hash = r.hash and p.hash_ok then 'same_text'
              when p.nurl = r.nurl then 'earlier_version'
              when p.dockey = r.dockey then 'same_document'
              else 'same_publication' end
  from pg_temp._pub p join pg_temp._pub r on r.ord = p.label
  where p.label <> p.ord;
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
      'roots', (select count(distinct f.new_origin) from pg_temp._fix_origin f where f.derivation = 'copy'),
      'examples', coalesce((select jsonb_agg(e) from (
          select jsonb_build_object('why', f.why, 'copy', left(c.url, 160), 'copy_title', left(c.title, 100), 'root', left(r.url, 160), 'root_title', left(r.title, 100)) as e
          from pg_temp._fix_origin f join public.source_item c on c.id = f.id join public.source_item r on r.id = f.new_origin
          where f.derivation = 'copy' and exists (select 1 from public.claim_evidence ce where ce.source_item_id in (f.id, f.new_origin))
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
