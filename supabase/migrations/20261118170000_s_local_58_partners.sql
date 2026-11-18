-- S-local-58 (approved by the owner 18 Nov 2026, docs/schema-changes.md): Partners list and partner
-- event presence. Partner-led event marketing: "for all the events we are finding we also have to find
-- if our partners are also there", Milestone first.
--
-- 1. Permission 'accounts.write' (member, approver, admin; the same people who create accounts with
--    evidence.write today). add_partner() / update_partner() check it.
-- 2. partner: one row per partner account (account kind vendor / si / dsp / other), partner_type,
--    region, the saved partners page (website_item_id) and/or the CRM row (crm_link_id), notes.
--    At least one of website_item_id / crm_link_id. RLS like account: read with evidence.write,
--    write only through the RPCs. A merge of the account moves the row to the winner (trigger),
--    or keeps it on the merged record with merge_kept_on_loser when the winner is a partner already.
-- 3. RPCs add_partner (idempotent per account: an existing row only gains a missing source) and
--    update_partner. security definer, fixed search_path, authorize, write_audit.
-- 4. event_presence.role gains 'organiser' (add_event_presence passes the role to the CHECK, so it
--    accepts it with no change).
-- 5. v_event_partners: partner accounts at an edition, through event_presence (role) or through
--    people (event_appearance → current job at the partner).
-- 6. v_event_reach gains `partners` (distinct partner accounts across the series' editions). Every
--    other column is copied unchanged from the live definition (pg_get_viewdef, 18 Nov 2026).
-- Partners are never agencies: create_account() makes no account_dfr_profile for these kinds, so
-- they get no Fit + Intent score and lead_gate refuses them (it needs a Tier 1/2 profile). The
-- accounts list leaves partner kinds out by default (accounts/server/queries.ts).

-- ===========================================================================
-- 1. permission
-- ===========================================================================
insert into public.role_permission (role, permission)
values ('member', 'accounts.write'), ('approver', 'accounts.write'), ('admin', 'accounts.write')
on conflict do nothing;

-- ===========================================================================
-- 2. partner
-- ===========================================================================
create table public.partner (
  id uuid primary key default gen_random_uuid(),
  account_id uuid not null unique references public.account (id),
  partner_type text not null check (partner_type in ('technology', 'reseller', 'integrator', 'distributor', 'other')),
  region text check (region is null or length(trim(region)) between 1 and 100),
  website_item_id uuid references public.source_item (id),
  crm_link_id uuid unique references public.crm_link (id),
  notes text check (notes is null or length(notes) <= 2000),
  created_by uuid default auth.uid() references public.app_user (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (website_item_id is not null or crm_link_id is not null)
);
create index partner_website_item_idx on public.partner (website_item_id);
create trigger partner_set_updated_at before update on public.partner
  for each row execute function public.set_updated_at();
comment on table public.partner is 'S-local-58: a Secura partner (account kind vendor/si/dsp/other), from the saved partners page (website_item_id) and/or the CRM sync (crm_link_id). Never an agency, never a lead. Written only by add_partner / update_partner.';

alter table public.partner enable row level security;
revoke all on public.partner from anon;
revoke insert, update, delete, truncate on public.partner from authenticated;
grant select on public.partner to authenticated;
create policy partner_read on public.partner for select to authenticated using ((select public.authorize('evidence.write')));

-- ===========================================================================
-- 3. RPCs
-- ===========================================================================
create or replace function public.add_partner(
  p_account_id uuid,
  p_partner_type text,
  p_region text default null,
  p_website_item_id uuid default null,
  p_crm_link_id uuid default null,
  p_notes text default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_kind text;
  v_row public.partner%rowtype;
  v_link_account uuid;
  v_link_kind text;
begin
  perform public.require_permission('accounts.write');
  select kind into v_kind from public.account where id = p_account_id and merged_into_id is null;
  if not found then
    raise exception 'account not found' using errcode = 'P0002';
  end if;
  if v_kind not in ('vendor', 'si', 'dsp', 'other') then
    raise exception 'a partner must be a vendor, integrator, drone service provider or other organisation, not an agency' using errcode = 'P0001', hint = 'partner_kind';
  end if;
  if p_partner_type is null or p_partner_type not in ('technology', 'reseller', 'integrator', 'distributor', 'other') then
    raise exception 'unknown partner type' using errcode = '22023';
  end if;
  if p_website_item_id is null and p_crm_link_id is null then
    raise exception 'a partner needs the saved partners page or a CRM record' using errcode = 'P0001', hint = 'partner_source';
  end if;
  if p_website_item_id is not null and not exists (select 1 from public.source_item where id = p_website_item_id) then
    raise exception 'saved page not found' using errcode = 'P0002', hint = 'unknown_page';
  end if;
  if p_crm_link_id is not null then
    select account_id, kind into v_link_account, v_link_kind from public.crm_link where id = p_crm_link_id;
    if not found or v_link_kind = 'contact' then
      raise exception 'CRM record not found' using errcode = 'P0002';
    end if;
    if v_link_account is distinct from p_account_id then
      raise exception 'link the CRM record to this account first' using errcode = 'P0001', hint = 'crm_not_linked';
    end if;
  end if;

  select * into v_row from public.partner where account_id = p_account_id for update;
  if not found then
    insert into public.partner (account_id, partner_type, region, website_item_id, crm_link_id, notes)
    values (p_account_id, p_partner_type, nullif(trim(p_region), ''), p_website_item_id, p_crm_link_id, nullif(trim(p_notes), ''))
    returning * into v_row;
    perform public.write_audit('partner', v_row.id, null, null,
      jsonb_build_object('account', p_account_id, 'partner_type', p_partner_type, 'region', v_row.region,
                         'website_item', p_website_item_id, 'crm_link', p_crm_link_id),
      'ui', null, p_website_item_id);
    return v_row.id;
  end if;

  -- Already a partner: only fill a missing source; a person's type, region and notes stay.
  if v_row.website_item_id is null and p_website_item_id is not null then
    update public.partner set website_item_id = p_website_item_id where id = v_row.id;
    perform public.write_audit('partner', v_row.id, 'website_item_id', null, to_jsonb(p_website_item_id), 'ui', null, p_website_item_id);
  end if;
  if v_row.crm_link_id is null and p_crm_link_id is not null then
    update public.partner set crm_link_id = p_crm_link_id where id = v_row.id;
    perform public.write_audit('partner', v_row.id, 'crm_link_id', null, to_jsonb(p_crm_link_id), 'ui', null, null);
  end if;
  return v_row.id;
end;
$$;
revoke execute on function public.add_partner(uuid, text, text, uuid, uuid, text) from public, anon;
grant execute on function public.add_partner(uuid, text, text, uuid, uuid, text) to authenticated;

-- update_partner: null leaves a field as it is; an empty region or notes clears it.
create or replace function public.update_partner(
  p_partner_id uuid,
  p_partner_type text default null,
  p_region text default null,
  p_notes text default null,
  p_reason text default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_old public.partner%rowtype;
  v_new public.partner%rowtype;
begin
  perform public.require_permission('accounts.write');
  select * into v_old from public.partner where id = p_partner_id for update;
  if not found then
    raise exception 'partner not found' using errcode = 'P0002';
  end if;
  if p_partner_type is not null and p_partner_type not in ('technology', 'reseller', 'integrator', 'distributor', 'other') then
    raise exception 'unknown partner type' using errcode = '22023';
  end if;
  update public.partner
     set partner_type = coalesce(p_partner_type, partner_type),
         region = case when p_region is null then region else nullif(trim(p_region), '') end,
         notes = case when p_notes is null then notes else nullif(trim(p_notes), '') end
   where id = p_partner_id
  returning * into v_new;
  if v_new.partner_type is distinct from v_old.partner_type then
    perform public.write_audit('partner', p_partner_id, 'partner_type', to_jsonb(v_old.partner_type), to_jsonb(v_new.partner_type), 'ui', p_reason, null);
  end if;
  if v_new.region is distinct from v_old.region then
    perform public.write_audit('partner', p_partner_id, 'region', to_jsonb(v_old.region), to_jsonb(v_new.region), 'ui', p_reason, null);
  end if;
  if v_new.notes is distinct from v_old.notes then
    perform public.write_audit('partner', p_partner_id, 'notes', to_jsonb(v_old.notes), to_jsonb(v_new.notes), 'ui', p_reason, null);
  end if;
end;
$$;
revoke execute on function public.update_partner(uuid, text, text, text, text) from public, anon;
grant execute on function public.update_partner(uuid, text, text, text, text) to authenticated;

-- A merged partner account: move the row to the winner, or keep it on the loser when the winner is a
-- partner already (accounts CLAUDE.md › Merges v2: merge_kept_on_loser). A trigger so merge_account
-- itself stays unchanged.
create or replace function public.partner_follow_merge()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
begin
  select id into v_id from public.partner where account_id = new.id;
  if v_id is null then
    return new;
  end if;
  if exists (select 1 from public.partner where account_id = new.merged_into_id) then
    perform public.merge_note('partner', v_id, new.id, new.merged_into_id, null);
  else
    update public.partner set account_id = new.merged_into_id where id = v_id;
    perform public.write_audit('partner', v_id, 'account_id', to_jsonb(new.id), to_jsonb(new.merged_into_id), 'ui', 'merge', null);
  end if;
  return new;
end;
$$;
revoke execute on function public.partner_follow_merge() from public, anon, authenticated;
create trigger account_partner_follow_merge after update of merged_into_id on public.account
  for each row when (new.merged_into_id is not null and old.merged_into_id is null)
  execute function public.partner_follow_merge();

-- ===========================================================================
-- 4. event_presence.role gains 'organiser'
-- ===========================================================================
alter table public.event_presence drop constraint event_presence_role_check;
alter table public.event_presence add constraint event_presence_role_check
  check (role in ('exhibitor', 'presenter', 'delegation', 'sponsor', 'organiser'));

-- ===========================================================================
-- 5. v_event_partners
-- ===========================================================================
create or replace view public.v_event_partners
with (security_invoker = true) as
with present as (
  select pr.edition_id, pr.account_id, 'presence'::text as via, pr.role, null::uuid as person_id, null::text as person_name,
         pr.source_item_id, pr.words
    from public.event_presence pr
  union all
  select ap.edition_id, e.account_id, 'person'::text, ap.role, ap.person_id, p.full_name, null::uuid, null::text
    from public.event_appearance ap
    join public.person p on p.id = ap.person_id and p.merged_into_id is null
    join public.employment e on e.person_id = ap.person_id and e.end_date is null
)
select pr.edition_id,
       ed.series_id,
       s.name as series_name,
       ed.edition_label,
       ed.year,
       ed.start_date,
       ed.end_date,
       ed.city,
       ed.status as edition_status,
       pt.id as partner_id,
       a.id as account_id,
       a.canonical_name as partner_name,
       pt.partner_type,
       pr.via,
       pr.role,
       pr.person_id,
       pr.person_name,
       pr.source_item_id,
       pr.words
  from present pr
  join public.partner pt on pt.account_id = pr.account_id
  join public.account a on a.id = pt.account_id
  join public.event_edition ed on ed.id = pr.edition_id
  join public.event_series s on s.id = ed.series_id;
comment on view public.v_event_partners is 'S-local-58: partners at an event edition, through event_presence (role: exhibitor, presenter, delegation, sponsor, organiser) or their people (event_appearance → current job at the partner).';
revoke all on public.v_event_partners from anon;
grant select on public.v_event_partners to authenticated;

-- ===========================================================================
-- 6. v_event_reach + partners (live definition of 18 Nov 2026, one column appended)
-- ===========================================================================
create or replace view public.v_event_reach
with (security_invoker = true) as
select s.id as series_id,
       s.name,
       s.cadence,
       s.usual_month,
       s.usual_city,
       s.usual_country_code,
       s.website,
       ((select count(*) from public.event_edition e where e.series_id = s.id))::integer as editions,
       nx.id as next_edition_id,
       nx.edition_label as next_label,
       nx.start_date as next_start,
       nx.status as next_status,
       nx.year as next_year,
       lt.id as latest_edition_id,
       lt.edition_label as latest_label,
       lt.start_date as latest_start,
       lt.year as latest_year,
       (count(distinct ea.person_id) filter (where ea.is_champion))::integer as champions,
       (count(distinct ea.person_id) filter (where ea.is_champion and ea.tier = 1))::integer as tier1_champions,
       (count(distinct ea.account_id) filter (where ea.has_open_lead))::integer as leads,
       (count(distinct ea.account_id) filter (where ea.is_customer))::integer as customers,
       (count(distinct ea.account_id) filter (where ea.tier = any (array[1, 2])))::integer as target_accounts,
       (count(distinct ea.person_id))::integer as people,
       (count(distinct ea.account_id))::integer as accounts,
       ((select count(distinct vp.account_id) from public.v_event_partners vp where vp.series_id = s.id))::integer as partners
  from public.event_series s
  left join public.v_event_accounts ea on ea.series_id = s.id
  left join lateral (
    select e.id, e.edition_label, e.start_date, e.status, e.year
      from public.event_edition e
     where e.series_id = s.id and e.status = any (array['expected', 'confirmed'])
       and coalesce(e.end_date, e.start_date, make_date(coalesce(e.year::integer, 1990), 12, 31)) >= current_date
     order by coalesce(e.start_date, make_date(coalesce(e.year::integer, 2100), coalesce(s.usual_month::integer, 1), 1))
     limit 1) nx on true
  left join lateral (
    select e.id, e.edition_label, e.start_date, e.year
      from public.event_edition e
     where e.series_id = s.id and (e.status = 'past' or coalesce(e.end_date, e.start_date) < current_date)
     order by coalesce(e.start_date, make_date(coalesce(e.year::integer, 1990), 1, 1)) desc
     limit 1) lt on true
 group by s.id, nx.id, nx.edition_label, nx.start_date, nx.status, nx.year, lt.id, lt.edition_label, lt.start_date, lt.year;
comment on view public.v_event_reach is 'Per event (series), across all editions: champions (Tier 1 apart), leads, customers, target accounts (Tier 1/2), people, accounts and partners (S-local-58); next and latest edition (P9e, FR-EVT-5/7).';
revoke all on public.v_event_reach from anon;
grant select on public.v_event_reach to authenticated;
