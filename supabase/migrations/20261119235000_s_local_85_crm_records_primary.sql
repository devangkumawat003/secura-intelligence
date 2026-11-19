-- S-local-85 (owner decision 19 Nov 2026: "one FlytForce record is enough, it makes a fact verified"). Replaces
-- S-local-82's "Strong": a FlytForce call or note (capture_kind crm_call | crm_note) is PRIMARY. Still never "the
-- agency's own page" (is_primary_publisher false), unsigned, at secura://crm-call|crm-note/<record id>. The old 'crm'
-- carrier rows are unchanged (Weak, out of proof). Owner module: evidence. Rule text: docs/rules.md 9.1.
--
-- 1. CHECK source_item_crm_record_strong → source_item_crm_record_primary (NOT VALID until the saved items are
--    re-tiered; correct_crm_record_tiers validates it).
-- 2. add_source_item v9 = v8 (S-local-82, on S-local-81's v7) with the crm branch saving Primary. Every other branch
--    is unchanged.
-- 3. source_tier_decide_many v4 (TS twin decideSourceTier): crm_call / crm_note → primary (reason crm_record), so any
--    later re-judge agrees with the save path.
-- 4. correct_crm_record_tiers(p_dry default true, p_reason): the audited correction for the items saved Strong under
--    S-local-82, in correct_source_items' pattern (tier changes only under secura.source_correction, one audit row
--    per item, every fact citing them recomputed, before → after labels returned). Dry run: collector.manage or the
--    service role; the write: confidence.override + a reason, or the service role.

-- 1. ---------------------------------------------------------------------------------------------------------------
alter table public.source_item drop constraint source_item_crm_record_strong;
alter table public.source_item add constraint source_item_crm_record_primary check (
  capture_kind not in ('crm_call', 'crm_note')
  or (tier = 'primary'
      and not is_primary_publisher
      and written_by is null
      and normalized_url = url
      and url ~ ('^secura://' || replace(capture_kind, '_', '-') || '/[A-Za-z0-9_:.-]{1,128}$'))) not valid;
comment on constraint source_item_crm_record_primary on public.source_item is
  'S-local-85 (owner, 19 Nov 2026): a FlytForce call or note is Primary, never the agency''s own page, unsigned, at secura://crm-call|crm-note/<record id>. NOT VALID until correct_crm_record_tiers re-tiers the S-local-82 rows.';

-- 2. ---------------------------------------------------------------------------------------------------------------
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
  if v_kind in ('crm_call', 'crm_note') then
    -- S-local-82: a CRM record keeps its own address (one per record id), so an edited record is a new version.
    if p_url !~ ('^secura://' || replace(v_kind, '_', '-') || '/[A-Za-z0-9_:.-]{1,128}$') or p_normalized_url <> p_url then
      raise exception 'a % source must use secura://%/<record id>', v_kind, replace(v_kind, '_', '-') using errcode = '22023';
    end if;
  elsif v_kind not in ('web', 'image', 'video') and p_url <> format('secura://%s/%s', v_kind, p_content_hash) then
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
  -- otherwise the requested tier, never below Strong. S-local-82/85: a FlytForce call or note is always Primary.
  if v_kind in ('crm_call', 'crm_note') then
    -- S-local-85 (owner, 19 Nov 2026): one FlytForce record is enough, it makes a fact Verified: Primary. Never "the
    -- agency's own page" (is_primary_publisher stays false), unsigned.
    v_tier := 'primary';
    v_tier_reason := 'crm_record';
    v_primary := false;
  elsif v_kind <> 'image' then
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
  end if;
  if v_kind in ('web', 'video', 'crm_call', 'crm_note') then
    select si.id into v_previous
    from public.source_item si
    where si.normalized_url = p_normalized_url
    order by si.fetched_at desc
    limit 1;
  end if;

  -- S-local-72: the same publication saved again (same text elsewhere, a new version of this address, the same
  -- document at another query string) counts as one origin.
  if v_kind in ('crm_call', 'crm_note') and v_previous is not null then
    -- S-local-82: an edited CRM record is the same publication as its earlier version (one origin, rule 9.1).
    select coalesce(prev.origin_item_id, prev.id) into v_origin from public.source_item prev where prev.id = v_previous;
    v_derivation := 'copy';
    v_origin_why := 'earlier_version';
  end if;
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


-- 3. ---------------------------------------------------------------------------------------------------------------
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
                when hosts.kind in ('crm_call', 'crm_note') then 'crm_record'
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
           when 'crm_record' then 'primary'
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
comment on function public.source_tier_decide_many(text[], text[], text[], jsonb) is 'Rule 9.1 v4 (S-local-72, S-local-81, S-local-85): the tier of each saved item. weakHosts → weak; vendor → vendorTier; agency own site → primary; team note → primary; FlytForce call / note → primary; CRM carrier → weak; image → as asked; requested weak → strong (floor). TS twin decideSourceTier.';


-- 4. ---------------------------------------------------------------------------------------------------------------
create or replace function public.correct_crm_record_tiers(p_dry boolean default true, p_reason text default null)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_reason text := nullif(btrim(coalesce(p_reason, '')), '');
  v_result jsonb;
  v_claim uuid;
begin
  if p_dry then
    if not public.is_service_role() then
      perform public.require_permission('collector.manage');
    end if;
  else
    if not public.is_service_role() then
      perform public.require_permission('confidence.override');
    end if;
    if v_reason is null or length(v_reason) < 3 then
      raise exception 'a reason is needed' using errcode = '22023';
    end if;
  end if;

  create temporary table if not exists pg_temp._crm_tier (id uuid primary key, old_tier text) on commit drop;
  truncate pg_temp._crm_tier;
  insert into pg_temp._crm_tier (id, old_tier)
  select si.id, si.tier from public.source_item si
  where si.capture_kind in ('crm_call', 'crm_note') and si.tier <> 'primary';

  create temporary table if not exists pg_temp._crm_claim (claim_id uuid primary key, before text, after text) on commit drop;
  truncate pg_temp._crm_claim;
  insert into pg_temp._crm_claim (claim_id, before)
  select distinct e.claim_id, c.confidence
  from public.claim_evidence e join public.claim c on c.id = e.claim_id
  where e.source_item_id in (select t.id from pg_temp._crm_tier t);

  if not p_dry then
    perform set_config('secura.source_correction', 'on', true);
    update public.source_item si set tier = 'primary', is_primary_publisher = false
      from pg_temp._crm_tier t where t.id = si.id;
    perform set_config('secura.source_correction', 'off', true);
    insert into public.audit_log (entity_table, entity_id, field, old_value, new_value, actor_user_id, actor_source, reason, source_item_id)
    select 'source_item', t.id, 'tier', to_jsonb(t.old_tier), jsonb_build_object('tier', 'primary', 'why', 'crm_record'),
           (select auth.uid()), case when public.is_service_role() then 'job' else 'ui' end, v_reason, t.id
    from pg_temp._crm_tier t;
    for v_claim in select c.claim_id from pg_temp._crm_claim c loop
      perform public.recompute_confidence(v_claim);
    end loop;
    update pg_temp._crm_claim cc set after = c.confidence from public.claim c where c.id = cc.claim_id;
    if not exists (select 1 from public.source_item si where si.capture_kind in ('crm_call', 'crm_note') and si.tier <> 'primary') then
      alter table public.source_item validate constraint source_item_crm_record_primary;
    end if;
  end if;

  v_result := jsonb_build_object(
    'dry', p_dry,
    'items', (select count(*) from pg_temp._crm_tier),
    'items_by_change', coalesce((select jsonb_object_agg(k, n) from (select t.old_tier || '→primary' as k, count(*) as n from pg_temp._crm_tier t group by 1) s), '{}'::jsonb),
    'facts_touched', (select count(*) from pg_temp._crm_claim),
    'facts', coalesce((select jsonb_agg(jsonb_build_object(
          'claim_id', cc.claim_id, 'account_id', cl.subject_account_id, 'account', a.canonical_name, 'country', a.country_code,
          'fact', cl.claim_type, 'stage', cl.stage, 'vendor', cl.value ->> 'vendor', 'override', cl.confidence_override,
          'before', cc.before, 'after', cc.after) order by a.canonical_name, cl.claim_type)
        from pg_temp._crm_claim cc join public.claim cl on cl.id = cc.claim_id
        left join public.account a on a.id = cl.subject_account_id), '[]'::jsonb),
    'written', not p_dry);
  return v_result;
end;
$$;
revoke execute on function public.correct_crm_record_tiers(boolean, text) from public, anon;
grant execute on function public.correct_crm_record_tiers(boolean, text) to authenticated, service_role;
comment on function public.correct_crm_record_tiers(boolean, text) is
  'S-local-85: re-tier FlytForce calls / notes saved Strong (S-local-82) to Primary, audited per item, recompute the facts that cite them, return before → after labels. Dry run by default (collector.manage); the write needs confidence.override (approver/admin) or the service role, and a reason.';
