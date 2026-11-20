-- S-local-102 (owner decision 27, 19 Nov 2026; approved 19 Nov 2026): private security firms are accounts too.
-- Plan: ~/.claude/plans/private-security-accounts.md. TS: accounts/rules/agency-type.ts (PRIVATE_SECURITY_TYPES),
-- accounts/rules/fit-intent.ts (segment points), claims/rules/claim-types.ts (company_revenue).
--   1. Seven private security types on account_dfr_profile and rank_ladder (existing values unchanged).
--   2. A country operating company is kind 'enterprise' and gets the same profile (score, tier, lead gate); its group
--      is kind 'parent_body' (parent_account_id). Private security types only on 'enterprise', public types never.
--   3. Claim type company_revenue: { amount, currency, fiscal_year, scope }, proof = an official filing or the firm's
--      own annual report. Not a signal.
--   4. rule_version 'universe' v1 (revenue above EUR 10M, drone security operators exempt), 'source_tiers' v5 (own site of a
--      company) and 'scoring' v3 (segment
--      points for the seven types).
--   5. The three European security firms already held (CRM rows) become enterprise accounts with a type, audited.

-- ===========================================================================
-- 1. Types
-- ===========================================================================
alter table public.account_dfr_profile drop constraint if exists account_dfr_profile_agency_type_check;
alter table public.account_dfr_profile add constraint account_dfr_profile_agency_type_check check (agency_type in (
  'police_local', 'police_national', 'ministry_of_interior', 'fire', 'ministry_of_defence',
  'emergency_management', 'search_and_rescue', 'corrections', 'campus_public_safety', 'ems',
  'border_guard', 'coast_guard', 'customs', 'military_police', 'port_authority', 'airport_operator',
  'municipality', 'regional_government', 'environment_agency', 'forestry',
  'security_guarding', 'security_monitoring', 'security_integrator', 'drone_security_operator', 'aviation_security', 'close_protection', 'fire_and_security'));

alter table public.rank_ladder drop constraint if exists rank_ladder_agency_type_check;
alter table public.rank_ladder add constraint rank_ladder_agency_type_check check (agency_type in (
  'police_local', 'police_national', 'ministry_of_interior', 'fire', 'ministry_of_defence',
  'emergency_management', 'search_and_rescue', 'corrections', 'campus_public_safety', 'ems',
  'border_guard', 'coast_guard', 'customs', 'military_police', 'port_authority', 'airport_operator',
  'municipality', 'regional_government', 'environment_agency', 'forestry',
  'security_guarding', 'security_monitoring', 'security_integrator', 'drone_security_operator', 'aviation_security', 'close_protection', 'fire_and_security'));

-- ===========================================================================
-- 2. Profiles for country operating companies
-- ===========================================================================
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
  v_private boolean := p_agency_type in ('security_guarding', 'security_monitoring', 'security_integrator', 'drone_security_operator', 'aviation_security', 'close_protection', 'fire_and_security');
begin
  perform public.require_permission('evidence.write');
  select a.kind into v_kind from public.account a where a.id = p_account_id and a.merged_into_id is null;
  if v_kind is null then
    raise exception 'account not found' using errcode = 'P0002';
  end if;
  if v_kind not in ('agency', 'parent_body', 'enterprise') then
    raise exception 'a profile is only for agencies, parent bodies and private security companies' using errcode = 'P0001';
  end if;
  -- S-local-102: a private security type only on a company, a public-safety type only on an agency or parent body.
  if v_kind = 'enterprise' and not coalesce(v_private, false) then
    raise exception 'a company account takes a private security type' using errcode = 'P0001', hint = 'type_kind';
  end if;
  if v_kind <> 'enterprise' and coalesce(v_private, false) then
    raise exception 'a private security type is only for a company account' using errcode = 'P0001', hint = 'type_kind';
  end if;
  select to_jsonb(p) into v_old from public.account_dfr_profile p where p.account_id = p_account_id;
  insert into public.account_dfr_profile (account_id, agency_type, size_band)
  values (p_account_id, p_agency_type, p_size_band)
  on conflict (account_id) do update set agency_type = excluded.agency_type, size_band = excluded.size_band;
  perform public.write_audit('account_dfr_profile', p_account_id, null, v_old,
    jsonb_build_object('agency_type', p_agency_type, 'size_band', p_size_band), 'ui', null, null);
end;
$$;

create or replace function public.create_accounts_from_mentions(p_rows jsonb, p_reason text default null)
returns table (mention_id uuid, outcome text, account_id uuid, detail text)
language plpgsql
security definer
set search_path = ''
as $$
declare
  r jsonb;
  v_m public.mention%rowtype;
  v_id uuid;
  v_best real;
  v_best_name text;
  v_country text;
  v_type text;
  v_kind text;
  v_name_en text;
  v_canonical text;
  v_native text;
begin
  perform public.require_permission('evidence.write');
  for r in select * from jsonb_array_elements(coalesce(p_rows, '[]'::jsonb)) loop
    mention_id := (r ->> 'mention_id')::uuid;
    account_id := null;
    detail := null;
    select * into v_m from public.mention m where m.id = mention_id;
    if not found or v_m.entity_kind <> 'account' then
      outcome := 'not_found'; return next; continue;
    end if;
    if v_m.resolution in ('auto_linked', 'linked', 'created') then
      outcome := 'already_resolved'; account_id := v_m.resolved_account_id; return next; continue;
    end if;
    if v_m.resolution = 'dismissed' then
      outcome := 'dismissed'; return next; continue;
    end if;
    v_country := nullif(upper(trim(coalesce(v_m.context ->> 'country', ''))), '');
    v_name_en := nullif(trim(coalesce(v_m.context ->> 'nameEnglish', '')), '');
    -- The universe convention: the canonical name is the English one when the reader gave it; the spelling on the page stays as the native name and an alias.
    v_canonical := coalesce(v_name_en, trim(v_m.raw_text));
    v_native := case when v_name_en is not null and lower(v_name_en) <> lower(trim(v_m.raw_text)) then trim(v_m.raw_text) else null end;
    select m.score, m.canonical_name into v_best, v_best_name from public.top_account_matches(trim(v_m.raw_text), v_country, 1) m;
    if coalesce(v_best, 0) <= 0.6 and v_name_en is not null then
      select m.score, m.canonical_name into v_best, v_best_name from public.top_account_matches(v_name_en, v_country, 1) m;
    end if;
    if coalesce(v_best, 0) > 0.6 then
      outcome := 'needs_review'; detail := format('looks like %s (%s%%)', v_best_name, round(v_best * 100)); return next; continue;
    end if;
    v_kind := coalesce(nullif(r ->> 'kind', ''), 'agency');
    v_type := coalesce(nullif(r ->> 'agency_type', ''), nullif(v_m.context ->> 'agencyType', ''));
    -- S-local-102: a private security type with no kind given makes a company account.
    if nullif(r ->> 'kind', '') is null and v_type in ('security_guarding', 'security_monitoring', 'security_integrator', 'drone_security_operator', 'aviation_security', 'close_protection', 'fire_and_security') then
      v_kind := 'enterprise';
    end if;
    begin
      v_id := public.create_account(v_kind, v_canonical, v_country, v_native, null, nullif(v_m.context ->> 'domain', ''), null, mention_id, null, p_reason);
      if v_type is not null and v_kind in ('agency', 'parent_body', 'enterprise') then
        perform public.set_dfr_profile(v_id, v_type);
      end if;
      outcome := 'created'; account_id := v_id;
    exception when others then
      outcome := 'failed'; detail := left(sqlerrm, 200);
    end;
    return next;
  end loop;
end;
$$;



create or replace function public.disqualify_account(p_account_id uuid, p_reason text, p_note text default null)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_note text := nullif(trim(coalesce(p_note, '')), '');
  v_kind text;
  v_merged uuid;
  v_id uuid;
begin
  perform public.require_permission('lead.qualify');
  if public.is_auto_accept_user() then
    raise exception 'only a person disqualifies an agency' using errcode = '42501';
  end if;
  if p_reason is null or p_reason not in ('wrong_unit', 'dock_decommissioned', 'champion_unreachable', 'existing_relationship', 'other') then
    raise exception 'pick a disqualify reason' using errcode = '22023', hint = 'reason';
  end if;
  if p_reason = 'other' and v_note is null then
    raise exception 'say why when the reason is Other' using errcode = '22023', hint = 'note';
  end if;
  -- Lock the account so two clicks cannot write two rows.
  select a.kind, a.merged_into_id into v_kind, v_merged from public.account a where a.id = p_account_id for update;
  if not found then
    raise exception 'account not found' using errcode = 'P0002';
  end if;
  if v_merged is not null then
    raise exception 'this account was merged into another' using errcode = 'P0001', hint = 'merged';
  end if;
  if v_kind not in ('agency', 'parent_body', 'enterprise') then
    raise exception 'only an agency or a private security company can be disqualified' using errcode = 'P0001', hint = 'not_agency';
  end if;

  -- An open MQL: close it (same RPC, same audit row as the Leads page).
  select l.id into v_id from public.lead l
   where l.account_id = p_account_id and l.program = 'dfr' and l.status <> 'disqualified';
  if found then
    perform public.disqualify_lead(v_id, p_reason, v_note);
    return v_id;
  end if;

  -- A person's disqualification already in force: keep it (the first decision stands).
  select l.id into v_id from public.lead l
   where l.account_id = p_account_id and l.program = 'dfr' and l.status = 'disqualified'
     and l.disqualify_undone_at is null and l.disqualify_reason <> 'undone'
   order by coalesce(l.disqualified_at, l.qualified_at) desc
   limit 1;
  if found then
    return v_id;
  end if;

  insert into public.lead (account_id, status, disqualify_reason, disqualify_note, disqualified_by, disqualified_at, qualified_on)
  values (p_account_id, 'disqualified', p_reason, v_note, (select auth.uid()), now(), jsonb_build_object('mql', false))
  returning id into v_id;
  perform public.write_audit('lead', v_id, 'status', null, to_jsonb('disqualified'::text), 'ui',
    p_reason || coalesce(': ' || v_note, ''), null);
  return v_id;
end;
$$;

-- ===========================================================================
-- 3. Claim type company_revenue
-- ===========================================================================
alter table public.claim drop constraint claim_claim_type_check;
alter table public.claim add constraint claim_claim_type_check check (claim_type in (
    'stage', 'tender', 'grant', 'initiative', 'dock_deployment', 'person_role',
    'appearance', 'membership', 'waiver', 'company_revenue',
    'kundali.statement', 'kundali.past_work', 'kundali.team', 'kundali.network_path'));

-- ===========================================================================
-- 4. Rules
-- ===========================================================================
create or replace function pg_temp.extend_check(p_table regclass, p_like text, p_name text, p_col text, p_add text[])
returns void language plpgsql as $$
declare
  r record;
  v_vals text[] := '{}';
  v_more text[];
  v_data text[];
begin
  for r in select conname, pg_get_constraintdef(oid) as def from pg_constraint
           where conrelid = p_table and contype = 'c' and pg_get_constraintdef(oid) like p_like
  loop
    select coalesce(array_agg(t.m[1]), '{}') into v_more from regexp_matches(r.def, '''([^'']+)''', 'g') as t(m);
    v_vals := v_vals || v_more;
    execute format('alter table %s drop constraint %I', p_table, r.conname);
  end loop;
  execute format('select coalesce(array_agg(distinct %I::text), ''{}'') from %s where %I is not null', p_col, p_table, p_col) into v_data;
  select array_agg(distinct v) into v_vals from unnest(v_vals || v_data || p_add) as v;
  execute format('alter table %s add constraint %I check (%I = any (%L::text[]))', p_table, p_name, p_col, v_vals);
end $$;

select pg_temp.extend_check('public.rule_version'::regclass, '%rule = ANY%', 'rule_version_rule_check', 'rule', array['universe']);
insert into public.rule_version (rule, program, version, params, reason)
select 'universe', 'dfr', 1,
       jsonb_build_object(
         'privateSecurityRevenueFloorEur', 10000000,
         'floorExemptTypes', jsonb_build_array('drone_security_operator'),
         'maxFilingAgeYears', 3,
         'fx', 'ECB reference rate at the fiscal year end'),
       'Owner, 19 Nov 2026 (S-local-102, decision 27): a private security company is loaded only with revenue above EUR 10M stated on an official filing or its own annual report; drone security operators are exempt.'
where not exists (select 1 from public.rule_version where rule = 'universe' and program = 'dfr');

update public.rule_version set valid_to = now()
 where rule = 'scoring' and program = 'dfr' and valid_to is null;
insert into public.rule_version (rule, program, version, params, reason)
select 'scoring', 'dfr', v.version + 1,
       jsonb_set(v.params, '{segmentPoints}', coalesce(v.params -> 'segmentPoints', '{}'::jsonb) || jsonb_build_object(
         'security_guarding', 35, 'security_monitoring', 35, 'drone_security_operator', 35,
         'security_integrator', 25, 'aviation_security', 25, 'fire_and_security', 20, 'close_protection', 15)),
       'Owner, 19 Nov 2026 (S-local-102): segment points for the seven private security types. Other weights unchanged.'
  from public.rule_version v
 where v.rule = 'scoring' and v.program = 'dfr'
 order by v.version desc
 limit 1;

-- A private security company's own site speaks for it, like an agency's (source tier: own publisher).
update public.rule_version set valid_to = now()
 where rule = 'source_tiers' and program = 'dfr' and valid_to is null;
insert into public.rule_version (rule, program, version, params, reason)
select 'source_tiers', 'dfr', v.version + 1,
       jsonb_set(v.params, '{ownDomainKinds}', '["agency", "enterprise"]'::jsonb),
       'Owner, 19 Nov 2026 (S-local-102): a private security company''s own website is its own publisher, like an agency''s. Other params unchanged.'
  from public.rule_version v
 where v.rule = 'source_tiers' and v.program = 'dfr'
 order by v.version desc
 limit 1;

-- ===========================================================================
-- 5. Security firms already held become company accounts (audited; partner rows and CRM links stay)
-- ===========================================================================
do $$
declare
  r record;
  a record;
begin
  for r in
    select * from (values
      ('LUGN Security', 'NL', 'drone_security_operator'),
      ('Ambos Security', 'DE', 'drone_security_operator'),
      ('Securitas Spain', 'ES', 'security_guarding')
    ) as t(name, cc, typ)
  loop
    for a in
      select x.id, x.kind from public.account x
       where x.canonical_name = r.name and x.country_code = r.cc and x.merged_into_id is null and x.kind <> 'enterprise'
    loop
      update public.account set kind = 'enterprise' where id = a.id;
      insert into public.account_dfr_profile (account_id, agency_type) values (a.id, r.typ)
      on conflict (account_id) do nothing;
      perform public.write_audit('account', a.id, 'kind', to_jsonb(a.kind),
        jsonb_build_object('kind', 'enterprise', 'agency_type', r.typ), 'job',
        'S-local-102 (owner, 19 Nov 2026): a private security firm is a company account with a type', null);
    end loop;
  end loop;
end $$;
