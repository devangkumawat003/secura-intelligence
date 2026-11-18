-- S-local-72 part 6 (same rule, faster): source_tier_decide_many with joins instead of IN-subqueries inside an
-- aggregate (64 s → about 1 s over 28k pages). Same inputs, same outputs; parity test unchanged.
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
    select x.ord, x.req,
           case when coalesce(x.kind, 'web') in ('web', 'video') then public.source_url_host(x.url) end as h
    from unnest(p_urls, p_kinds, p_requested) with ordinality as x(url, kind, req, ord)
  ),
  suf as materialized (
    select hosts.ord, s.s from hosts cross join lateral unnest(public.host_suffixes(hosts.h)) as s(s) where hosts.h is not null
  ),
  flags as (
    select suf.ord, bool_or(v.v is not null) as is_vendor, bool_or(o.d is not null) as is_own
    from suf
    left join vendor v on v.v = suf.s
    left join own o on o.d = suf.s
    group by suf.ord
  )
  select hosts.ord,
         case when coalesce(flags.is_vendor, false) then coalesce((select params.p ->> 'vendorTier' from params), 'weak')
              when coalesce(flags.is_own, false) then 'primary'
              else hosts.req end,
         case when coalesce(flags.is_vendor, false) then 'vendor' when coalesce(flags.is_own, false) then 'own_site' else 'requested' end
  from hosts left join flags on flags.ord = hosts.ord
  order by hosts.ord;
$$;
