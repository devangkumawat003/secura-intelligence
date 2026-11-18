-- V7-5 Markets and Countries (owner decisions 10 Nov 2026, docs/v7-build-plan.md).
-- S-local-31: countries and the country profile (country, country_fact, framework,
--             v_country_market, rule_version 'country_priority', RPCs).
-- S-local-32: resellers (account.kind 'reseller', rel_type resells_in / resells_for,
--             v_country_resellers).
-- S-local-40 (market_report only): reports built from accepted facts, files in the
--             private bucket 'market-reports'.
-- Rule 9.14 (country priority): High = 2+ accounts with a Verified DJI dock fact and
-- no binding rule blocking DJI docks; Medium = 1+ accounts with a DJI dock fact and
-- no ban for police or fire; Low otherwise. Hand-set Verified (confidence_override)
-- counts. A dock counts only at the account holding the fact (S-local-30).
-- Pure rule: src/modules/markets/rules/country-priority.ts (parity test in tests/db).

-- ===========================================================================
-- 0. Permissions: deciding country facts and setting a priority by hand are
--    approver work (9.14); editing the country list is admin work.
-- ===========================================================================
insert into public.role_permission (role, permission) values
  ('approver', 'country.decide'),
  ('admin', 'country.decide'),
  ('admin', 'country.manage')
on conflict do nothing;

-- ===========================================================================
-- 1. country
-- ===========================================================================
create table public.country (
  iso2 text primary key check (iso2 ~ '^[A-Z]{2}$'),
  -- audit_log.entity_id is a uuid; this is the country's audit identity.
  id uuid not null unique default gen_random_uuid(),
  name text not null check (length(trim(name)) > 0),
  region text,
  eu boolean not null default false,
  eea boolean not null default false,
  languages text[] not null default '{}',
  priority_override text check (priority_override in ('high', 'medium', 'low')),
  priority_override_reason text,
  priority_override_by uuid references public.app_user (id),
  priority_override_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (not eu or eea),
  check (
    (priority_override is null and priority_override_reason is null and priority_override_at is null)
    or (priority_override is not null and length(trim(coalesce(priority_override_reason, ''))) > 0 and priority_override_at is not null)
  )
);
comment on table public.country is 'S-local-31: one row per country (ISO 3166-1 alpha-2). priority_override is a person''s hand-set Priority with a reason (9.14); the computed value stays visible in v_country_market.';

alter table public.country enable row level security;
revoke all on public.country from anon;
revoke insert, update, delete, truncate on public.country from authenticated;
grant select on public.country to authenticated;
create policy country_read on public.country for select to authenticated using (true);

-- Seed: every European country on the Markets tile map plus every real country code in
-- `account` (US). Test codes (ZZ, ZY) are left out. EU/EEA as of 10 Nov 2026.
insert into public.country (iso2, name, region, eu, eea, languages) values
  ('AD', 'Andorra', 'Southern Europe', false, false, '{ca}'),
  ('AL', 'Albania', 'Southern Europe', false, false, '{sq}'),
  ('AT', 'Austria', 'Western Europe', true, true, '{de}'),
  ('BA', 'Bosnia and Herzegovina', 'Southern Europe', false, false, '{bs,hr,sr}'),
  ('BE', 'Belgium', 'Western Europe', true, true, '{nl,fr,de}'),
  ('BG', 'Bulgaria', 'Eastern Europe', true, true, '{bg}'),
  ('CH', 'Switzerland', 'Western Europe', false, false, '{de,fr,it,rm}'),
  ('CY', 'Cyprus', 'Southern Europe', true, true, '{el,tr}'),
  ('CZ', 'Czechia', 'Eastern Europe', true, true, '{cs}'),
  ('DE', 'Germany', 'Western Europe', true, true, '{de}'),
  ('DK', 'Denmark', 'Northern Europe', true, true, '{da}'),
  ('EE', 'Estonia', 'Northern Europe', true, true, '{et}'),
  ('ES', 'Spain', 'Southern Europe', true, true, '{es,ca,eu,gl}'),
  ('FI', 'Finland', 'Northern Europe', true, true, '{fi,sv}'),
  ('FR', 'France', 'Western Europe', true, true, '{fr}'),
  ('GB', 'United Kingdom', 'Northern Europe', false, false, '{en,cy,gd}'),
  ('GR', 'Greece', 'Southern Europe', true, true, '{el}'),
  ('HR', 'Croatia', 'Southern Europe', true, true, '{hr}'),
  ('HU', 'Hungary', 'Eastern Europe', true, true, '{hu}'),
  ('IE', 'Ireland', 'Northern Europe', true, true, '{en,ga}'),
  ('IS', 'Iceland', 'Northern Europe', false, true, '{is}'),
  ('IT', 'Italy', 'Southern Europe', true, true, '{it}'),
  ('LI', 'Liechtenstein', 'Western Europe', false, true, '{de}'),
  ('LT', 'Lithuania', 'Northern Europe', true, true, '{lt}'),
  ('LU', 'Luxembourg', 'Western Europe', true, true, '{lb,fr,de}'),
  ('LV', 'Latvia', 'Northern Europe', true, true, '{lv}'),
  ('MC', 'Monaco', 'Western Europe', false, false, '{fr}'),
  ('MD', 'Moldova', 'Eastern Europe', false, false, '{ro}'),
  ('ME', 'Montenegro', 'Southern Europe', false, false, '{sr,me}'),
  ('MK', 'North Macedonia', 'Southern Europe', false, false, '{mk,sq}'),
  ('MT', 'Malta', 'Southern Europe', true, true, '{mt,en}'),
  ('NL', 'Netherlands', 'Western Europe', true, true, '{nl}'),
  ('NO', 'Norway', 'Northern Europe', false, true, '{nb,nn,se}'),
  ('PL', 'Poland', 'Eastern Europe', true, true, '{pl}'),
  ('PT', 'Portugal', 'Southern Europe', true, true, '{pt}'),
  ('RO', 'Romania', 'Eastern Europe', true, true, '{ro}'),
  ('RS', 'Serbia', 'Southern Europe', false, false, '{sr}'),
  ('SE', 'Sweden', 'Northern Europe', true, true, '{sv}'),
  ('SI', 'Slovenia', 'Southern Europe', true, true, '{sl}'),
  ('SK', 'Slovakia', 'Eastern Europe', true, true, '{sk}'),
  ('SM', 'San Marino', 'Southern Europe', false, false, '{it}'),
  ('TR', 'Turkey', 'Western Asia', false, false, '{tr}'),
  ('UA', 'Ukraine', 'Eastern Europe', false, false, '{uk}'),
  ('VA', 'Vatican City', 'Southern Europe', false, false, '{it,la}'),
  ('XK', 'Kosovo', 'Southern Europe', false, false, '{sq,sr}'),
  ('US', 'United States', 'Northern America', false, false, '{en}')
on conflict (iso2) do nothing;

-- ===========================================================================
-- 2. country_fact: profile facts, each with a saved page and a quote on it.
--    The quote is checked against the page's saved text in the app before the
--    RPC is called (extraction `checkQuote`, the same check as claim evidence);
--    snapshots live in Storage, so SQL cannot read them.
-- ===========================================================================
create table public.country_fact (
  id uuid primary key default gen_random_uuid(),
  country text not null references public.country (iso2),
  section text not null check (section in ('basics', 'procurement', 'approvers', 'thresholds', 'money_band', 'flight', 'chinese_drones', 'buying_window')),
  label text not null check (length(trim(label)) > 0),
  fact text not null check (length(trim(fact)) > 0),
  means_for_us text,
  -- money_band rows: the body that decides at this band (the "Who decides" column).
  who_decides text,
  -- Rules that can block DJI docks (9.14): how binding the rule is, and whether it
  -- covers police or fire. Used by chinese_drones, flight and procurement facts.
  rule_level text check (rule_level in ('advice', 'review', 'restriction', 'ban')),
  covers_police_fire boolean,
  source_item_id uuid not null references public.source_item (id),
  quote text not null check (length(trim(quote)) > 0),
  status text not null default 'proposed' check (status in ('proposed', 'accepted', 'rejected')),
  reject_reason text check (reject_reason in ('wrong_entity', 'not_in_text', 'overstated', 'outdated', 'irrelevant', 'duplicate')),
  decided_by uuid references public.app_user (id),
  decided_at timestamptz,
  decided_note text,
  captured_via text not null default 'manual' check (captured_via in ('manual', 'ai_extract', 'import')),
  ai_run_id uuid references public.ai_run (id),
  created_at timestamptz not null default now(),
  created_by uuid references public.app_user (id),
  updated_at timestamptz not null default now(),
  check ((status = 'proposed') = (decided_at is null)),
  check ((status = 'rejected') = (reject_reason is not null))
);
create unique index country_fact_same on public.country_fact (country, section, source_item_id, md5(fact));
create index country_fact_country_idx on public.country_fact (country, section, status);
comment on table public.country_fact is 'S-local-31: a country profile fact (section, label, fact, what it means for us) with its saved page and quote. Proposals only count once a person accepts them (decide_country_fact).';

alter table public.country_fact enable row level security;
revoke all on public.country_fact from anon;
revoke insert, update, delete, truncate on public.country_fact from authenticated;
grant select on public.country_fact to authenticated;
create policy country_fact_read on public.country_fact for select to authenticated using (true);

-- ===========================================================================
-- 3. framework: framework agreements and dynamic purchasing systems per country.
-- ===========================================================================
create table public.framework (
  id uuid primary key default gen_random_uuid(),
  country text not null references public.country (iso2),
  name text not null check (length(trim(name)) > 0),
  who_can_buy text,
  value text,
  term text,
  -- Holders as the page names them; framework_holder_account_id when one is an account.
  holders text,
  framework_holder_account_id uuid references public.account (id),
  source_item_id uuid not null references public.source_item (id),
  quote text not null check (length(trim(quote)) > 0),
  status text not null default 'proposed' check (status in ('proposed', 'accepted', 'rejected')),
  reject_reason text check (reject_reason in ('wrong_entity', 'not_in_text', 'overstated', 'outdated', 'irrelevant', 'duplicate')),
  decided_by uuid references public.app_user (id),
  decided_at timestamptz,
  captured_via text not null default 'manual' check (captured_via in ('manual', 'ai_extract', 'import')),
  created_at timestamptz not null default now(),
  created_by uuid references public.app_user (id),
  check ((status = 'proposed') = (decided_at is null)),
  check ((status = 'rejected') = (reject_reason is not null))
);
create unique index framework_same on public.framework (country, md5(lower(name)), source_item_id);
comment on table public.framework is 'S-local-31: a framework agreement (who can buy, value, term, holders) with its saved page and quote; a proposal until a person accepts it.';

alter table public.framework enable row level security;
revoke all on public.framework from anon;
revoke insert, update, delete, truncate on public.framework from authenticated;
grant select on public.framework to authenticated;
create policy framework_read on public.framework for select to authenticated using (true);

-- ===========================================================================
-- 4. market_report (S-local-40, V7-5 part) + private bucket
-- ===========================================================================
create table public.market_report (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) > 0),
  covers text not null check (length(trim(covers)) > 0),
  version integer not null check (version > 0),
  built_at timestamptz,
  storage_path text,
  status text not null default 'proposed' check (status in ('ready', 'proposed')),
  changes_md text,
  created_at timestamptz not null default now(),
  created_by uuid references public.app_user (id),
  unique (name, version),
  check (status = 'proposed' or (storage_path is not null and built_at is not null))
);
comment on table public.market_report is 'S-local-40: a dated report version built from accepted facts. Ready versions hold a file in the private bucket market-reports; proposed rows are requests to build.';

alter table public.market_report enable row level security;
revoke all on public.market_report from anon;
revoke insert, update, delete, truncate on public.market_report from authenticated;
grant select on public.market_report to authenticated;
create policy market_report_read on public.market_report for select to authenticated using (true);

insert into storage.buckets (id, name, public) values ('market-reports', 'market-reports', false) on conflict (id) do nothing;
create policy market_reports_read on storage.objects
  for select to authenticated
  using (bucket_id = 'market-reports' and (select public.authorize('evidence.write')));

-- ===========================================================================
-- 5. S-local-32: resellers (keep every existing value; add the new ones)
-- ===========================================================================
do $$
declare
  v_def text;
  v_vals text[];
begin
  select pg_get_constraintdef(oid) into v_def from pg_constraint where conname = 'account_kind_check' and conrelid = 'public.account'::regclass;
  select array_agg(m[1]) into v_vals from regexp_matches(v_def, '''([a-z_]+)''', 'g') as m;
  if not ('reseller' = any (v_vals)) then
    v_vals := array_append(v_vals, 'reseller'::text);
  end if;
  execute 'alter table public.account drop constraint account_kind_check';
  execute format('alter table public.account add constraint account_kind_check check (kind = any (%L::text[]))', v_vals);

  select pg_get_constraintdef(oid) into v_def from pg_constraint where conname = 'account_relationship_rel_type_check' and conrelid = 'public.account_relationship'::regclass;
  select array_agg(m[1]) into v_vals from regexp_matches(v_def, '''([a-z_]+)''', 'g') as m;
  if not ('resells_in' = any (v_vals)) then v_vals := array_append(v_vals, 'resells_in'::text); end if;
  if not ('resells_for' = any (v_vals)) then v_vals := array_append(v_vals, 'resells_for'::text); end if;
  execute 'alter table public.account_relationship drop constraint account_relationship_rel_type_check';
  execute format('alter table public.account_relationship add constraint account_relationship_rel_type_check check (rel_type = any (%L::text[]))', v_vals);

  -- rule_version 'country_priority' (other V7 phases add their own rule names the same way).
  select pg_get_constraintdef(oid) into v_def from pg_constraint where conname = 'rule_version_rule_check' and conrelid = 'public.rule_version'::regclass;
  select array_agg(m[1]) into v_vals from regexp_matches(v_def, '''([a-z_]+)''', 'g') as m;
  if not ('country_priority' = any (v_vals)) then
    v_vals := array_append(v_vals, 'country_priority'::text);
    execute 'alter table public.rule_version drop constraint rule_version_rule_check';
    execute format('alter table public.rule_version add constraint rule_version_rule_check check (rule = any (%L::text[]))', v_vals);
  end if;
end;
$$;

insert into public.rule_version (rule, program, version, params, reason)
select 'country_priority', 'dfr', 1, '{"highMinVerifiedDji": 2, "mediumMinDji": 1}',
       'Rule 9.14 (owner decision 4, 10 Nov 2026): High = 2+ accounts with a Verified DJI dock fact and no binding rule blocking DJI docks; Medium = 1+ accounts with a DJI dock fact and no ban for police or fire; Low otherwise'
where not exists (select 1 from public.rule_version where rule = 'country_priority' and valid_to is null);

-- Resellers per country: reseller accounts in the country, and resellers linked by
-- resells_in to an account there. resells_for names the maker they sell.
create or replace view public.v_country_resellers
with (security_invoker = true) as
with links as (
  select r.id as reseller_id, r.country_code as country_code
    from public.account r
   where r.kind = 'reseller' and r.merged_into_id is null and r.country_code is not null
  union
  select r.id, t.country_code
    from public.account r
    join public.account_relationship ar on ar.from_account_id = r.id and ar.rel_type = 'resells_in'
    join public.account t on t.id = ar.to_account_id
   where r.kind = 'reseller' and r.merged_into_id is null and t.country_code is not null
     and (ar.until is null or ar.until >= current_date)
)
select l.country_code,
       r.id as account_id,
       r.canonical_name as name,
       r.domain,
       (select string_agg(v.canonical_name, ', ' order by v.canonical_name)
          from public.account_relationship rf
          join public.account v on v.id = rf.to_account_id
         where rf.from_account_id = r.id and rf.rel_type = 'resells_for'
           and (rf.until is null or rf.until >= current_date)) as resells_for
  from links l
  join public.account r on r.id = l.reseller_id;
comment on view public.v_country_resellers is 'S-local-32: resellers per country (own country, or resells_in an account there), with the makers they resell (resells_for).';
revoke all on public.v_country_resellers from anon;
grant select on public.v_country_resellers to authenticated;

-- ===========================================================================
-- 6. v_country_market: per-country counts and the computed priority (9.14)
-- ===========================================================================
create or replace view public.v_country_market
with (security_invoker = true) as
with params as (
  select coalesce((rv.params ->> 'highMinVerifiedDji')::int, 2) as high_min,
         coalesce((rv.params ->> 'mediumMinDji')::int, 1) as medium_min,
         rv.id as rule_version_id
    from (select 1) one
    left join lateral (
      select id, params from public.rule_version
       where rule = 'country_priority' and program = 'dfr' and valid_from <= now() and (valid_to is null or valid_to > now())
       order by valid_from desc limit 1
    ) rv on true
),
docks as (
  -- One row per account with a dock fact, classed by its strongest proof.
  select a.id as account_id,
         a.country_code,
         bool_or(d.is_dji and d.eff = 'verified') as dji_verified,
         bool_or(d.is_dji and d.eff = 'verified' and d.confidence_override = 'verified' and d.confidence <> 'verified') as dji_verified_by_hand_any,
         bool_or(d.is_dji and d.eff = 'verified' and not (d.confidence_override = 'verified' and d.confidence <> 'verified')) as dji_verified_computed_any,
         bool_or(d.is_dji) as dji_any,
         bool_or(d.is_competitor) as competitor_any
    from public.account a
    join lateral (
      select c.confidence, c.confidence_override,
             coalesce(c.confidence_override, c.confidence) as eff,
             lower(btrim(coalesce(c.value ->> 'vendor', ''))) like 'dji%' as is_dji,
             lower(btrim(coalesce(c.value ->> 'vendor', ''))) not in ('', 'unknown', 'not named', 'unnamed')
               and lower(btrim(coalesce(c.value ->> 'vendor', ''))) not like 'dji%' as is_competitor
        from public.claim c
       where c.claim_type = 'dock_deployment' and c.status <> 'archived' and c.subject_account_id = a.id
    ) d on true
   where a.merged_into_id is null and a.country_code is not null
   group by a.id, a.country_code
),
dock_counts as (
  select country_code,
         count(*)::int as accounts_with_dock,
         count(*) filter (where dji_verified)::int as dji_verified,
         count(*) filter (where dji_verified and not dji_verified_computed_any)::int as dji_verified_by_hand,
         count(*) filter (where dji_any and not dji_verified)::int as dji_not_verified,
         count(*) filter (where not dji_any and competitor_any)::int as competitor,
         count(*) filter (where not dji_any and not competitor_any)::int as maker_not_named
    from docks
   group by country_code
),
account_counts as (
  select country_code, count(*)::int as accounts
    from public.account
   where merged_into_id is null and country_code is not null
   group by country_code
),
tenders as (
  select r.country, count(*)::int as open_dock_tenders
    from public.register_record r
   where r.kind = 'tender'
     and r.lifecycle in ('early', 'open')
     and (r.deadline_at is null or r.deadline_at >= now())
     and jsonb_array_length(r.dock_words) > 0
     and not exists (select 1 from public.source_item n where n.supersedes_item_id = r.source_item_id)
   group by r.country
),
rules as (
  select f.country,
         bool_or(f.rule_level in ('restriction', 'ban') and coalesce(f.covers_police_fire, false)) as binding_rule,
         bool_or(f.rule_level = 'ban' and coalesce(f.covers_police_fire, false)) as police_fire_ban
    from public.country_fact f
   where f.status = 'accepted' and f.section in ('chinese_drones', 'flight', 'procurement') and f.rule_level is not null
   group by f.country
),
china as (
  -- The strongest accepted rule on Chinese drones, for the "Rules on Chinese drones" column.
  select distinct on (f.country) f.country, f.rule_level, f.label, f.covers_police_fire
    from public.country_fact f
   where f.status = 'accepted' and f.section = 'chinese_drones'
   order by f.country,
            case f.rule_level when 'ban' then 4 when 'restriction' then 3 when 'review' then 2 when 'advice' then 1 else 0 end desc,
            f.decided_at desc
),
facts as (
  select country,
         count(*) filter (where status = 'accepted')::int as accepted_facts,
         count(*) filter (where status = 'proposed')::int as proposed_facts
    from public.country_fact
   group by country
)
select co.iso2 as country_code,
       co.name,
       co.region,
       co.eu,
       co.eea,
       co.languages,
       coalesce(ac.accounts, 0) as accounts,
       coalesce(dc.accounts_with_dock, 0) as accounts_with_dock,
       coalesce(dc.dji_verified, 0) as dji_verified,
       coalesce(dc.dji_verified_by_hand, 0) as dji_verified_by_hand,
       coalesce(dc.dji_not_verified, 0) as dji_not_verified,
       coalesce(dc.maker_not_named, 0) as maker_not_named,
       coalesce(dc.competitor, 0) as competitor,
       coalesce(t.open_dock_tenders, 0) as open_dock_tenders,
       coalesce(r.binding_rule, false) as binding_rule,
       coalesce(r.police_fire_ban, false) as police_fire_ban,
       ch.rule_level as chinese_rule_level,
       ch.label as chinese_rule_label,
       coalesce(fc.accepted_facts, 0) as accepted_facts,
       coalesce(fc.proposed_facts, 0) as proposed_facts,
       case
         when coalesce(dc.dji_verified, 0) >= p.high_min and not coalesce(r.binding_rule, false) then 'high'
         when coalesce(dc.dji_verified, 0) + coalesce(dc.dji_not_verified, 0) >= p.medium_min and not coalesce(r.police_fire_ban, false) then 'medium'
         else 'low'
       end as computed_priority,
       co.priority_override,
       co.priority_override_reason,
       co.priority_override_by,
       co.priority_override_at,
       p.rule_version_id
  from public.country co
  cross join params p
  left join account_counts ac on ac.country_code = co.iso2
  left join dock_counts dc on dc.country_code = co.iso2
  left join tenders t on t.country = co.iso2
  left join rules r on r.country = co.iso2
  left join china ch on ch.country = co.iso2
  left join facts fc on fc.country = co.iso2;
comment on view public.v_country_market is 'S-local-31 / rule 9.14: per country, accounts, accounts with a dock fact (each counted once by its strongest proof: DJI Verified > DJI not Verified > competitor > maker not named), open dock tenders, the accepted rules that can block DJI docks, and computed_priority from rule_version country_priority. priority_override is a person''s value.';
revoke all on public.v_country_market from anon;
grant select on public.v_country_market to authenticated;

-- ===========================================================================
-- 7. RPCs
-- ===========================================================================
create or replace function public.propose_country_fact(
  p_country text,
  p_section text,
  p_label text,
  p_fact text,
  p_means_for_us text,
  p_source_item_id uuid,
  p_quote text,
  p_who_decides text default null,
  p_rule_level text default null,
  p_covers_police_fire boolean default null,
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
  if not exists (select 1 from public.country where iso2 = p_country) then
    raise exception 'Unknown country %', p_country using errcode = 'P0002';
  end if;
  if not exists (select 1 from public.source_item where id = p_source_item_id) then
    raise exception 'Unknown saved page' using errcode = 'P0002';
  end if;
  if p_captured_via not in ('manual', 'import') then
    raise exception 'captured_via must be manual or import here' using errcode = '22023';
  end if;
  select id into v_id from public.country_fact
   where country = p_country and section = p_section and source_item_id = p_source_item_id and md5(fact) = md5(btrim(p_fact));
  if found then
    return v_id;
  end if;
  insert into public.country_fact (country, section, label, fact, means_for_us, who_decides, rule_level, covers_police_fire,
                                   source_item_id, quote, captured_via, created_by)
  values (p_country, p_section, btrim(p_label), btrim(p_fact), nullif(btrim(coalesce(p_means_for_us, '')), ''),
          nullif(btrim(coalesce(p_who_decides, '')), ''), p_rule_level, p_covers_police_fire,
          p_source_item_id, btrim(p_quote), p_captured_via, (select auth.uid()))
  returning id into v_id;
  perform public.write_audit('country_fact', v_id, 'proposed', null,
    jsonb_build_object('country', p_country, 'section', p_section, 'label', p_label, 'captured_via', p_captured_via),
    'ui', null, p_source_item_id);
  return v_id;
end;
$$;

create or replace function public.decide_country_fact(
  p_id uuid,
  p_decision text,
  p_reason text default null,
  p_note text default null,
  p_covers_police_fire boolean default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_row public.country_fact;
begin
  perform public.require_permission('country.decide');
  if p_decision not in ('accepted', 'rejected') then
    raise exception 'decision must be accepted or rejected' using errcode = '22023';
  end if;
  if p_decision = 'rejected' and p_reason is null then
    raise exception 'A rejection needs a reason' using errcode = '22023';
  end if;
  select * into v_row from public.country_fact where id = p_id for update;
  if not found then
    raise exception 'fact not found' using errcode = 'P0002';
  end if;
  update public.country_fact
     set status = p_decision,
         reject_reason = case when p_decision = 'rejected' then p_reason end,
         decided_by = (select auth.uid()),
         decided_at = now(),
         decided_note = p_note,
         covers_police_fire = coalesce(p_covers_police_fire, covers_police_fire),
         updated_at = now()
   where id = p_id;
  perform public.write_audit('country_fact', p_id, 'status', to_jsonb(v_row.status), to_jsonb(p_decision),
    'ui', coalesce(p_reason, p_note), v_row.source_item_id);
end;
$$;

create or replace function public.set_country_priority(p_country text, p_priority text, p_reason text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_row public.country;
begin
  perform public.require_permission('country.decide');
  if p_priority is not null and p_priority not in ('high', 'medium', 'low') then
    raise exception 'priority must be high, medium or low' using errcode = '22023';
  end if;
  if length(btrim(coalesce(p_reason, ''))) = 0 then
    raise exception 'A reason is needed' using errcode = '22023';
  end if;
  select * into v_row from public.country where iso2 = p_country for update;
  if not found then
    raise exception 'Unknown country %', p_country using errcode = 'P0002';
  end if;
  update public.country
     set priority_override = p_priority,
         priority_override_reason = case when p_priority is null then null else btrim(p_reason) end,
         priority_override_by = case when p_priority is null then null else (select auth.uid()) end,
         priority_override_at = case when p_priority is null then null else now() end,
         updated_at = now()
   where iso2 = p_country;
  perform public.write_audit('country', v_row.id, 'priority_override', to_jsonb(v_row.priority_override), to_jsonb(p_priority),
    'ui', btrim(p_reason), null);
end;
$$;

create or replace function public.upsert_country(p_iso2 text, p_name text, p_region text, p_eu boolean, p_eea boolean, p_languages text[])
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
  v_old jsonb;
begin
  perform public.require_permission('country.manage');
  select id, to_jsonb(c) into v_id, v_old from public.country c where iso2 = p_iso2;
  insert into public.country (iso2, name, region, eu, eea, languages)
  values (p_iso2, btrim(p_name), p_region, coalesce(p_eu, false), coalesce(p_eea, false), coalesce(p_languages, '{}'))
  on conflict (iso2) do update
     set name = excluded.name, region = excluded.region, eu = excluded.eu, eea = excluded.eea,
         languages = excluded.languages, updated_at = now()
  returning id into v_id;
  perform public.write_audit('country', v_id, 'country', v_old,
    jsonb_build_object('iso2', p_iso2, 'name', p_name, 'region', p_region, 'eu', p_eu, 'eea', p_eea, 'languages', p_languages),
    'ui', null, null);
end;
$$;

create or replace function public.add_framework(
  p_country text,
  p_name text,
  p_who_can_buy text,
  p_value text,
  p_term text,
  p_holders text,
  p_holder_account_id uuid,
  p_source_item_id uuid,
  p_quote text,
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
  if not exists (select 1 from public.country where iso2 = p_country) then
    raise exception 'Unknown country %', p_country using errcode = 'P0002';
  end if;
  if p_captured_via not in ('manual', 'import') then
    raise exception 'captured_via must be manual or import here' using errcode = '22023';
  end if;
  select id into v_id from public.framework
   where country = p_country and md5(lower(name)) = md5(lower(btrim(p_name))) and source_item_id = p_source_item_id;
  if found then
    return v_id;
  end if;
  insert into public.framework (country, name, who_can_buy, value, term, holders, framework_holder_account_id,
                                source_item_id, quote, captured_via, created_by)
  values (p_country, btrim(p_name), nullif(btrim(coalesce(p_who_can_buy, '')), ''), nullif(btrim(coalesce(p_value, '')), ''),
          nullif(btrim(coalesce(p_term, '')), ''), nullif(btrim(coalesce(p_holders, '')), ''), p_holder_account_id,
          p_source_item_id, btrim(p_quote), p_captured_via, (select auth.uid()))
  returning id into v_id;
  perform public.write_audit('framework', v_id, 'proposed', null,
    jsonb_build_object('country', p_country, 'name', p_name, 'captured_via', p_captured_via), 'ui', null, p_source_item_id);
  return v_id;
end;
$$;

create or replace function public.decide_framework(p_id uuid, p_decision text, p_reason text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_row public.framework;
begin
  perform public.require_permission('country.decide');
  if p_decision not in ('accepted', 'rejected') then
    raise exception 'decision must be accepted or rejected' using errcode = '22023';
  end if;
  if p_decision = 'rejected' and p_reason is null then
    raise exception 'A rejection needs a reason' using errcode = '22023';
  end if;
  select * into v_row from public.framework where id = p_id for update;
  if not found then
    raise exception 'framework not found' using errcode = 'P0002';
  end if;
  update public.framework
     set status = p_decision,
         reject_reason = case when p_decision = 'rejected' then p_reason end,
         decided_by = (select auth.uid()),
         decided_at = now()
   where id = p_id;
  perform public.write_audit('framework', p_id, 'status', to_jsonb(v_row.status), to_jsonb(p_decision), 'ui', p_reason, v_row.source_item_id);
end;
$$;

-- A person asks for a build (status proposed, no file). The generator
-- (scripts/research/report-eu, service role) records a ready version with its file.
create or replace function public.record_market_report(
  p_name text,
  p_covers text,
  p_status text,
  p_storage_path text default null,
  p_changes_md text default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
  v_version int;
  v_job boolean := public.is_service_role();
begin
  if p_status = 'ready' then
    if not (v_job or public.authorize('rules.manage')) then
      raise exception 'Not allowed: only the report generator records a ready version' using errcode = '42501';
    end if;
  elsif p_status = 'proposed' then
    if not v_job then
      perform public.require_permission('evidence.write');
    end if;
  else
    raise exception 'status must be ready or proposed' using errcode = '22023';
  end if;
  select coalesce(max(version), 0) + 1 into v_version from public.market_report where name = btrim(p_name);
  insert into public.market_report (name, covers, version, built_at, storage_path, status, changes_md, created_by)
  values (btrim(p_name), btrim(p_covers), v_version, case when p_status = 'ready' then now() end,
          p_storage_path, p_status, nullif(btrim(coalesce(p_changes_md, '')), ''), (select auth.uid()))
  returning id into v_id;
  perform public.write_audit('market_report', v_id, 'status', null, to_jsonb(p_status),
    case when v_job then 'job' else 'ui' end, null, null);
  return v_id;
end;
$$;

revoke execute on function public.propose_country_fact(text, text, text, text, text, uuid, text, text, text, boolean, text) from public, anon;
grant execute on function public.propose_country_fact(text, text, text, text, text, uuid, text, text, text, boolean, text) to authenticated;
revoke execute on function public.decide_country_fact(uuid, text, text, text, boolean) from public, anon;
grant execute on function public.decide_country_fact(uuid, text, text, text, boolean) to authenticated;
revoke execute on function public.set_country_priority(text, text, text) from public, anon;
grant execute on function public.set_country_priority(text, text, text) to authenticated;
revoke execute on function public.upsert_country(text, text, text, boolean, boolean, text[]) from public, anon;
grant execute on function public.upsert_country(text, text, text, boolean, boolean, text[]) to authenticated;
revoke execute on function public.add_framework(text, text, text, text, text, text, uuid, uuid, text, text) from public, anon;
grant execute on function public.add_framework(text, text, text, text, text, text, uuid, uuid, text, text) to authenticated;
revoke execute on function public.decide_framework(uuid, text, text) from public, anon;
grant execute on function public.decide_framework(uuid, text, text) to authenticated;
revoke execute on function public.record_market_report(text, text, text, text, text) from public, anon;
grant execute on function public.record_market_report(text, text, text, text, text) to authenticated, service_role;
