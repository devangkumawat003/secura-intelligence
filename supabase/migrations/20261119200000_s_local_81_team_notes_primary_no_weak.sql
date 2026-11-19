-- S-local-81 (owner decision 19 Nov 2026, replaces owner decision 9 "team notes are always Weak and never prove a fact
-- on their own"; pre-approved for dev with the remediation plan). Owner module: evidence (source_item). Rule text:
-- docs/rules.md 9.1 v4 / 9.2; pure twin evidence/rules/source-tier.ts (decideSourceTier).
--
-- 1. rule_version 'source_tiers' v4 = v3 + weakHosts [] (the only way a page is Weak: a host the owner lists).
-- 2. source_tier_decide_many v3 (one definition, source_tier_decision wraps it): weakHosts → Weak; vendor →
--    vendorTier; agency's own site → Primary; team note → Primary; CRM carrier → Weak (CRM rows stay out of proof,
--    as before: Weak never verifies, never read by the AI, never indexed); image → as asked (its page's tier); any
--    other requested Weak → Strong ('floor').
-- 3. CHECK source_item_team_note_weak → source_item_team_note_signed (written_by required, never the agency's own
--    page) + source_item_team_note_primary (tier = primary), NOT VALID until correct_source_items has re-tiered the
--    existing Weak team notes; the write validates it.
-- 4. add_source_item v7 (same signature): every kind but images goes through the decision, so no save path stores
--    Weak unless the owner listed the host.
-- 5. correct_source_items_run v5: the tier step covers web, video, pasted text, files, team notes and CRM (was web and
--    video); the dry run adds counts by capture kind, proofs touched, label changes by fact type and every changed
--    fact. The tier is still immutable outside correct_source_items (source_item_guard, S-local-72, unchanged).
--    NOT run here: dry run only; the write is the main session's (owner's go).

-- 1. ---------------------------------------------------------------------------------------------------------------
update public.rule_version set valid_to = now()
 where rule = 'source_tiers' and program = 'dfr' and valid_to is null;
insert into public.rule_version (rule, program, version, params, reason)
select 'source_tiers', 'dfr', 4, rv.params || jsonb_build_object('weakHosts', '[]'::jsonb),
  'S-local-81, owner 19 Nov 2026: team notes are Primary; nothing is Weak by default (a requested Weak is Strong); Weak only for a host the owner adds to weakHosts. CRM carriers stay Weak.'
from public.rule_version rv
where rv.rule = 'source_tiers' and rv.program = 'dfr' and rv.version = 3;

-- 2. ---------------------------------------------------------------------------------------------------------------
create or replace function public.source_tier_decide_many(p_urls text[], p_kinds text[], p_requested text[], p_params jsonb default null)
returns table (ord bigint, tier text, reason text)
language sql
stable
security definer
set search_path = ''
as $$
  with params as (
    select coalesce(p_params,
      (select rv.params from public.rule_version rv where rv.rule = 'source_tiers' and rv.program = 'dfr' and rv.valid_to is null),
      '{}'::jsonb) as p
  ),
  weak_h as (select distinct lower(v.v) as v from params, jsonb_array_elements_text(coalesce(params.p -> 'weakHosts', '[]'::jsonb)) v(v)),
  vendor as (select distinct lower(v.v) as v from params, jsonb_array_elements_text(coalesce(params.p -> 'vendorHosts', '[]'::jsonb)) v(v)),
  not_own as (select lower(v.v) as v from params, jsonb_array_elements_text(coalesce(params.p -> 'notOwnDomains', '[]'::jsonb)) v(v)),
  kinds as (select v.v from params, jsonb_array_elements_text(coalesce(params.p -> 'ownDomainKinds', '["agency"]'::jsonb)) v(v)),
  own as (
    select distinct lower(a.domain) as d from public.account a
    where a.merged_into_id is null and a.domain is not null
      and a.kind in (select kinds.v from kinds)
      and lower(a.domain) not in (select not_own.v from not_own)
  ),
  hosts as materialized (
    select x.ord, x.req, coalesce(x.kind, 'web') as kind,
           case when coalesce(x.kind, 'web') in ('web', 'video') then public.source_url_host(x.url) end as h
    from unnest(p_urls, p_kinds, p_requested) with ordinality as x(url, kind, req, ord)
  ),
  suf as materialized (
    select hosts.ord, s.s from hosts cross join lateral unnest(public.host_suffixes(hosts.h)) as s(s) where hosts.h is not null
  ),
  flags as (
    select suf.ord, bool_or(w.v is not null) as is_weak, bool_or(v.v is not null) as is_vendor, bool_or(o.d is not null) as is_own
    from suf
    left join weak_h w on w.v = suf.s
    left join vendor v on v.v = suf.s
    left join own o on o.d = suf.s
    group by suf.ord
  ),
  decided as (
    select hosts.ord, hosts.req,
           case when hosts.kind = 'team_note' then 'team_note'
                when hosts.kind = 'crm' then 'crm'
                when hosts.kind = 'image' then 'requested'
                when coalesce(flags.is_weak, false) then 'weak_host'
                when coalesce(flags.is_vendor, false) then 'vendor'
                when coalesce(flags.is_own, false) then 'own_site'
                when hosts.req = 'weak' then 'floor'
                else 'requested' end as reason
    from hosts left join flags on flags.ord = hosts.ord
  )
  select decided.ord,
         case decided.reason
           when 'team_note' then 'primary'
           when 'crm' then 'weak'
           when 'weak_host' then 'weak'
           when 'vendor' then coalesce((select params.p ->> 'vendorTier' from params), 'strong')
           when 'own_site' then 'primary'
           when 'floor' then 'strong'
           else decided.req end,
         decided.reason
  from decided
  order by decided.ord;
$$;
comment on function public.source_tier_decide_many(text[], text[], text[], jsonb) is 'Rule 9.1 v4 (S-local-72, S-local-81): the tier of each saved item. weakHosts → weak; vendor → vendorTier; agency own site → primary; team note → primary; CRM → weak; image → as asked; requested weak → strong (floor). TS twin decideSourceTier.';

-- 3. ---------------------------------------------------------------------------------------------------------------
alter table public.source_item drop constraint source_item_team_note_weak;
alter table public.source_item add constraint source_item_team_note_signed check (
  capture_kind <> 'team_note' or (written_by is not null and not is_primary_publisher));
alter table public.source_item add constraint source_item_team_note_primary check (
  capture_kind <> 'team_note' or tier = 'primary') not valid;
comment on constraint source_item_team_note_primary on public.source_item is
  'S-local-81: a team note is Primary. NOT VALID until correct_source_items re-tiers the team notes saved Weak before; its write validates it.';

-- 4. ---------------------------------------------------------------------------------------------------------------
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
    -- S-local-81 (owner, 19 Nov 2026): a signed team note is Primary (the tier comes from source_tier_decision);
    -- it still needs its signed-in author and is never "the agency's own page".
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

  -- Rule 9.1 v4 (S-local-72, S-local-81): one decision for every kind but images. A public page by its address
  -- (owner's weak list → Weak, vendor → vendorTier, agency's own site → Primary); a team note → Primary; CRM → Weak;
  -- otherwise the requested tier, never below Strong.
  if v_kind <> 'image' then
    select d.tier, d.reason into v_tier, v_tier_reason
    from public.source_tier_decision(p_url, v_kind, p_tier) d;
    if v_tier_reason = 'own_site' then
      v_primary := true;
    elsif v_tier_reason in ('vendor', 'weak_host', 'team_note', 'crm') then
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

-- 5. ---------------------------------------------------------------------------------------------------------------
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
  v_reason text := coalesce(nullif(btrim(p_reason), ''), 'S-local-81: rule 9.1 v4 clean-up (team notes Primary, no Weak by default)');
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

  -- Tiers (S-local-81): every kind but images judged again (requested = the tier it was saved with): web pages and
  -- videos by their address, a team note → Primary, CRM stays Weak, a Weak pasted text / file / page → Strong unless
  -- its host is in weakHosts. Images follow their page (below).
  create temporary table if not exists pg_temp._fix_tier (id uuid primary key, old_tier text, new_tier text, why text, host text, kind text) on commit drop;
  truncate pg_temp._fix_tier;
  insert into pg_temp._fix_tier (id, old_tier, new_tier, why, host, kind)
  with src as (
    select si.id, si.url, si.capture_kind, si.tier, row_number() over (order by si.id) as ord
    from public.source_item si where si.capture_kind in ('web', 'video', 'pasted_text', 'file', 'team_note', 'crm')
  ),
  d as (
    select * from public.source_tier_decide_many(
      (select array_agg(src.url order by src.ord) from src),
      (select array_agg(src.capture_kind order by src.ord) from src),
      (select array_agg(src.tier order by src.ord) from src),
      v_params)
  )
  select src.id, src.tier, d.tier, d.reason,
         case when src.capture_kind in ('web', 'video') then public.source_url_host(src.url) end, src.capture_kind
  from src join d on d.ord = src.ord
  where d.reason <> 'requested' and d.tier <> src.tier;
  -- Images take their page's tier.
  insert into pg_temp._fix_tier (id, old_tier, new_tier, why, host, kind)
  select c.id, c.tier, t.new_tier, 'parent', t.host, 'image'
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
  update pg_temp._pub set label = ord where true;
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
      'by_kind', coalesce((select jsonb_object_agg(s.kind, s.changes) from (
          select k.kind, jsonb_object_agg(k.k, k.n) as changes from (
            select t.kind, t.old_tier || '→' || t.new_tier || ' (' || t.why || ')' as k, count(*) as n
            from pg_temp._fix_tier t group by 1, 2) k group by k.kind) s), '{}'::jsonb),
      'with_proof', (select count(*) from pg_temp._fix_tier t where exists (select 1 from public.claim_evidence ce where ce.source_item_id = t.id)),
      'top_hosts', coalesce((select jsonb_agg(jsonb_build_object('host', s.host, 'kind', s.kind, 'change', s.k, 'items', s.n, 'with_proof', s.p) order by s.n desc) from (
          select coalesce(t.host, '(' || t.kind || ')') as host, t.kind, t.old_tier || '→' || t.new_tier as k, count(*) as n,
                 count(*) filter (where exists (select 1 from public.claim_evidence ce where ce.source_item_id = t.id)) as p
          from pg_temp._fix_tier t group by 1, 2, 3 order by 4 desc limit 60) s), '[]'::jsonb)),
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
      'label_changes_by_type', coalesce((select jsonb_object_agg(s.claim_type, s.changes) from (
          select k.claim_type, jsonb_object_agg(k.k, k.n) as changes from (
            select cl.claim_type, c.old_calc || '→' || c.new_calc as k, count(*) as n
            from pg_temp._fix_claim c join public.claim cl on cl.id = c.claim_id
            where c.old_calc <> c.new_calc group by 1, 2) k group by k.claim_type) s), '{}'::jsonb),
      -- Every changed fact (S-local-81: the owner reviews each one on a DJI dock or lead-board account).
      'changed', coalesce((select jsonb_agg(jsonb_build_object(
            'claim_id', c.claim_id, 'account_id', cl.subject_account_id, 'account', a.canonical_name, 'country', a.country_code,
            'person_id', cl.subject_person_id, 'fact', cl.claim_type, 'stage', cl.stage, 'vendor', cl.value ->> 'vendor',
            'status', cl.status, 'from', c.old_calc, 'to', c.new_calc, 'stored', c.stored, 'override', c.override)
            order by a.canonical_name, cl.claim_type)
          from pg_temp._fix_claim c join public.claim cl on cl.id = c.claim_id
          left join public.account a on a.id = cl.subject_account_id
          where c.old_calc <> c.new_calc), '[]'::jsonb),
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
         is_primary_publisher = case when t.why = 'own_site' then true
                                     when t.why in ('vendor', 'weak_host', 'team_note', 'crm') then false
                                     else si.is_primary_publisher end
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

  -- S-local-81: once no team note is Weak, the "team note = Primary" CHECK holds for every row; validate it.
  if not exists (select 1 from public.source_item si where si.capture_kind = 'team_note' and si.tier <> 'primary') then
    alter table public.source_item validate constraint source_item_team_note_primary;
  end if;

  return v_result || jsonb_build_object('written', true);
end;
$$;

comment on function public.correct_source_items_run(boolean, text, integer) is 'S-local-72 / S-local-81: internal body of correct_source_items; not callable by clients.';
revoke all on function public.correct_source_items_run(boolean, text, integer) from public, anon, authenticated;
comment on function public.correct_source_items(boolean, text, integer) is 'S-local-72 / S-local-81: re-tiers (rule 9.1 v4: team notes Primary, Weak only from weakHosts, CRM Weak) and links copies of source items saved before, then recomputes the touched facts. Dry run by default (collector.manage); the write needs confidence.override (approver/admin) or the service role, and a reason. Audited per row.';
