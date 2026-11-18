-- S-local-72 part 5 (same rule, faster): the tier decision becomes one set-based SQL function,
-- source_tier_decide_many(urls[], kinds[], requested[], params), so the clean-up's dry run fits in an API call's
-- statement timeout (the per-row plpgsql call took ~4 s over 28k pages). source_tier_decision() (one page; called by
-- add_source_item) is now a thin wrapper over it, so there is still one definition of the rule.
-- correct_source_items_run v4 = v3 with the tier step set-based. No behaviour change.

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
  vendor as (select lower(v.v) as v from params, jsonb_array_elements_text(coalesce(params.p -> 'vendorHosts', '[]'::jsonb)) v(v)),
  not_own as (select lower(v.v) as v from params, jsonb_array_elements_text(coalesce(params.p -> 'notOwnDomains', '[]'::jsonb)) v(v)),
  kinds as (select v.v from params, jsonb_array_elements_text(coalesce(params.p -> 'ownDomainKinds', '["agency"]'::jsonb)) v(v)),
  own as (
    select distinct lower(a.domain) as d from public.account a
    where a.merged_into_id is null and a.domain is not null
      and a.kind in (select kinds.v from kinds)
      and lower(a.domain) not in (select not_own.v from not_own)
  ),
  hosts as (
    select x.ord, x.req,
           case when coalesce(x.kind, 'web') in ('web', 'video') then public.source_url_host(x.url) end as h
    from unnest(p_urls, p_kinds, p_requested) with ordinality as x(url, kind, req, ord)
  ),
  suf as (
    select hosts.ord, s.s from hosts cross join lateral unnest(public.host_suffixes(hosts.h)) as s(s) where hosts.h is not null
  ),
  flags as (
    select hosts.ord,
           coalesce(bool_or(suf.s in (select vendor.v from vendor)), false) as is_vendor,
           coalesce(bool_or(suf.s in (select own.d from own)), false) as is_own
    from hosts left join suf on suf.ord = hosts.ord
    group by hosts.ord
  )
  select hosts.ord,
         case when flags.is_vendor then coalesce((select params.p ->> 'vendorTier' from params), 'weak')
              when flags.is_own then 'primary'
              else hosts.req end,
         case when flags.is_vendor then 'vendor' when flags.is_own then 'own_site' else 'requested' end
  from hosts join flags on flags.ord = hosts.ord
  order by hosts.ord;
$$;
comment on function public.source_tier_decide_many(text[], text[], text[], jsonb) is 'S-local-72, rule 9.1 v2 (the one definition): per page, vendor host → vendorTier; agency''s own domain → primary; else the requested tier. Arrays are read in step (unnest … with ordinality). TS twin: decideSourceTier.';
revoke all on function public.source_tier_decide_many(text[], text[], text[], jsonb) from public, anon, authenticated;
grant execute on function public.source_tier_decide_many(text[], text[], text[], jsonb) to service_role;

create or replace function public.source_tier_decision(p_url text, p_kind text, p_requested text, p_params jsonb default null)
returns table (tier text, reason text)
language sql
stable
security definer
set search_path = ''
as $$
  select d.tier, d.reason from public.source_tier_decide_many(array[p_url], array[p_kind], array[p_requested], p_params) d;
$$;
revoke all on function public.source_tier_decision(text, text, text, jsonb) from public, anon, authenticated;
grant execute on function public.source_tier_decision(text, text, text, jsonb) to service_role;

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
  with src as (
    select si.id, si.url, si.capture_kind, si.tier, row_number() over (order by si.id) as ord
    from public.source_item si where si.capture_kind in ('web', 'video')
  ),
  d as (
    select * from public.source_tier_decide_many(
      (select array_agg(src.url order by src.ord) from src),
      (select array_agg(src.capture_kind order by src.ord) from src),
      (select array_agg(src.tier order by src.ord) from src),
      v_params)
  )
  select src.id, src.tier, d.tier, d.reason, public.source_url_host(src.url)
  from src join d on d.ord = src.ord
  where d.reason <> 'requested' and d.tier <> src.tier;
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
