-- S-local-109 (owner, 20 Nov 2026; drafted as S-local-108): services, customers and competitors for SSP accounts.
--
-- Owner, for ABM: per security company "revenue, clients they serve, services they provide, is drone a service, is
-- docked drone a service, is autonomous drone a service … in the same region find companies who have drones / docks …
-- call them competitors for one account … make sure all this data per SSP account page is available now".
--
--   1. Claim types service_offered ({ service }) and client_served ({ client_name, sector, drone_service }). Value
--      schemas and the closed lists live in TS (claims/rules/claim-types.ts, vocab.ts SERVICES / CLIENT_SECTORS).
--   2. v_ssp_competitors: for each SSP company, the other SSP companies in the same country that offer drones, docked
--      drones or autonomous drones (a Verified or Likely service_offered fact) or have a Verified dock_deployment, with
--      the proof fact. A company never competes with its own group or its own branches.

alter table public.claim drop constraint claim_claim_type_check;
alter table public.claim add constraint claim_claim_type_check check (claim_type in (
    'stage', 'tender', 'grant', 'initiative', 'dock_deployment', 'person_role',
    'appearance', 'membership', 'waiver', 'company_revenue', 'service_offered', 'client_served',
    'kundali.statement', 'kundali.past_work', 'kundali.team', 'kundali.network_path'));

create or replace view public.v_ssp_competitors with (security_invoker = true) as
with ssp as (
  select a.id, a.canonical_name, a.country_code, a.parent_account_id
    from public.account a
   where a.merged_into_id is null and a.segment = 'ssp' and a.kind = 'enterprise'
), proof as (
  -- Strength: a Verified dock 4, docked drones 3, autonomous drones 2, drones 1. The strongest proof per company.
  select distinct on (x.account_id) x.account_id, x.reason, x.claim_id, x.is_dji, x.strength
    from (
      select c.subject_account_id as account_id, 'dock_deployment'::text as reason, c.id as claim_id,
             lower(btrim(coalesce(c.value ->> 'vendor', ''))) like 'dji%' as is_dji, 4 as strength, c.updated_at
        from public.claim c
       where c.claim_type = 'dock_deployment' and c.status <> 'archived'
         and coalesce(c.confidence_override, c.confidence) = 'verified'
      union all
      select c.subject_account_id, c.value ->> 'service', c.id, false,
             case c.value ->> 'service' when 'docked_drones' then 3 when 'autonomous_drones' then 2 else 1 end, c.updated_at
        from public.claim c
       where c.claim_type = 'service_offered' and c.status <> 'archived'
         and c.value ->> 'service' in ('drones', 'docked_drones', 'autonomous_drones')
         and coalesce(c.confidence_override, c.confidence) in ('verified', 'likely')
    ) x
   where x.account_id is not null
   order by x.account_id, x.strength desc, x.updated_at desc
)
select me.id as account_id,
       them.id as competitor_account_id,
       them.canonical_name as competitor_name,
       them.country_code,
       p.reason,
       p.is_dji,
       p.claim_id as proof_claim_id,
       p.strength
  from ssp me
  join ssp them on them.country_code = me.country_code and them.id <> me.id
  join proof p on p.account_id = them.id
 where them.id is distinct from me.parent_account_id
   and them.parent_account_id is distinct from me.id
   and (me.parent_account_id is null or them.parent_account_id is distinct from me.parent_account_id);
grant select on public.v_ssp_competitors to authenticated;
comment on view public.v_ssp_competitors is
  'S-local-109: per SSP company, other SSP companies in the same country with drones / docked drones / autonomous drones (Verified or Likely service_offered) or a Verified dock; never its own group, branches or sister companies; proof_claim_id is the fact behind it.';
