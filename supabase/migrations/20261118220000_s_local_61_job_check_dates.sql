-- S-local-61: job checks dated by their proof, and CRM names matched by an alias key
-- (owner, 18 Nov 2026; remediation plan Phase 1, artifact 9ZquEphqb3WJxE7tR6PGLQ).
--
-- 1. verify_employment(employment, claim, reason): a job check from a fact takes the date of
--    the fact's newest supporting page (else its event date), never today (true to sources).
--    A check without a fact is dated today and needs a person's note on where they checked.
--    A check never moves last_verified_at backwards. FR-CHAMP-6, rule 9.12.
-- 2. A contact set to Champion or Decision maker gets its job checked from its own proof fact
--    (contact_has_proof), and every existing contact is back-filled the same way.
-- 3. crm_name_key + rule_version 'crm_match': "PZ Westkust" = "Politiezone Westkust",
--    "Police of Cyprus" = "Cyprus Police". match_crm_links links on a unique key in the
--    same country (step 2b) before suggesting a similar name. Owner decision 8 (read-only CRM).

-- ===========================================================================
-- 1. Job checks
-- ===========================================================================

-- The date a fact proves a job on: its newest supporting page's publish date, else its event date.
create or replace function public.job_check_date(p_claim_id uuid)
returns date
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    (select max(si.publish_date) from public.claim_evidence ce
       join public.source_item si on si.id = ce.source_item_id
      where ce.claim_id = p_claim_id and ce.stance = 'supports'),
    (select c.event_date from public.claim c where c.id = p_claim_id));
$$;
revoke execute on function public.job_check_date(uuid) from public, anon;
grant execute on function public.job_check_date(uuid) to authenticated, service_role;

-- Internal: stamp one job. No permission check (callers check). Returns the new last_verified_at,
-- or null when p_strict is false and the fact has no date.
create or replace function public.stamp_job_check(
  p_employment_id uuid, p_claim_id uuid, p_reason text, p_strict boolean, p_source text)
returns timestamptz
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_job record;
  v_claim record;
  v_day date;
  v_at timestamptz;
  v_new timestamptz;
  v_item uuid;
begin
  select id, person_id, account_id, end_date, last_verified_at into v_job
    from public.employment where id = p_employment_id;
  if not found or (v_job.end_date is not null and v_job.end_date <= current_date) then
    raise exception 'current job not found' using errcode = 'P0002', hint = 'employment_ended';
  end if;

  if p_claim_id is not null then
    select id, subject_person_id, subject_account_id, claim_type, status, coalesce(confidence_override, confidence) as conf
      into v_claim from public.claim where id = p_claim_id;
    if not found or v_claim.subject_person_id is distinct from v_job.person_id
       or v_claim.subject_account_id is distinct from v_job.account_id
       or v_claim.claim_type not in ('person_role', 'appearance') then
      raise exception 'that fact is not about this person''s job at this agency' using errcode = 'P0001', hint = 'job_check_wrong_fact';
    end if;
    if v_claim.status = 'archived' or v_claim.conf = 'sources_disagree' then
      raise exception 'that fact is archived or its sources disagree' using errcode = 'P0001', hint = 'job_check_weak_fact';
    end if;
    v_day := public.job_check_date(p_claim_id);
    if v_day is null then
      if p_strict then
        raise exception 'the proof page has no date' using errcode = 'P0001', hint = 'job_check_undated';
      end if;
      return null;
    end if;
    v_at := least(v_day::timestamp at time zone 'UTC', now());
    select ce.source_item_id into v_item from public.claim_evidence ce
      join public.source_item si on si.id = ce.source_item_id
     where ce.claim_id = p_claim_id and ce.stance = 'supports'
     order by si.publish_date desc nulls last limit 1;
  else
    v_at := now();
  end if;

  v_new := greatest(coalesce(v_job.last_verified_at, '-infinity'::timestamptz), v_at);
  if v_new is not distinct from v_job.last_verified_at then
    return v_new;  -- already checked on that day or later: nothing to change
  end if;
  update public.employment
     set last_verified_at = v_new, verified_by_claim_id = coalesce(p_claim_id, verified_by_claim_id)
   where id = p_employment_id;
  perform public.write_audit('employment', p_employment_id, 'last_verified_at',
    to_jsonb(v_job.last_verified_at), to_jsonb(v_new), p_source,
    coalesce(p_reason, case when p_claim_id is not null then 'job check from a fact' end), v_item);
  return v_new;
end;
$$;
revoke execute on function public.stamp_job_check(uuid, uuid, text, boolean, text) from public, anon, authenticated;

drop function if exists public.verify_employment(uuid, uuid);
create or replace function public.verify_employment(p_employment_id uuid, p_claim_id uuid default null, p_reason text default null)
returns timestamptz
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_job_actor boolean := public.is_service_role() or public.current_accept_batch() is not null;
  v_reason text := nullif(trim(coalesce(p_reason, '')), '');
begin
  if not public.is_service_role() then
    perform public.require_permission('evidence.write');
  end if;
  if p_claim_id is null and v_reason is null and not v_job_actor then
    raise exception 'say where you checked the job' using errcode = 'P0001', hint = 'job_check_note';
  end if;
  return public.stamp_job_check(p_employment_id, p_claim_id, v_reason, true, case when v_job_actor then 'job' else 'ui' end);
end;
$$;
revoke execute on function public.verify_employment(uuid, uuid, text) from public, anon;
grant execute on function public.verify_employment(uuid, uuid, text) to authenticated, service_role;
comment on function public.verify_employment(uuid, uuid, text) is
  'S-local-61: a job check from a fact takes the page date; without a fact it is today and needs a person''s note. Never moves backwards.';

-- The contact's job (its own employment row, else the current job at the agency), as lead_gate reads it.
create or replace function public.verify_job_from_proof(p_champion_id uuid, p_reason text default null)
returns timestamptz
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_ch record;
  v_claim uuid;
  v_job uuid;
begin
  select id, person_id, agency_account_id, employment_id into v_ch from public.champion where id = p_champion_id;
  if not found then return null; end if;
  v_claim := public.contact_has_proof(v_ch.person_id, v_ch.agency_account_id);
  if v_claim is null then return null; end if;
  select e.id into v_job from public.employment e
   where e.id = v_ch.employment_id and (e.end_date is null or e.end_date > current_date);
  if v_job is null then
    select e.id into v_job from public.employment e
     where e.person_id = v_ch.person_id and e.account_id = v_ch.agency_account_id
       and (e.end_date is null or e.end_date > current_date)
     order by e.start_date desc nulls last limit 1;
  end if;
  if v_job is null then return null; end if;
  return public.stamp_job_check(v_job, v_claim, coalesce(p_reason, 'job check from the contact''s proof fact'), false,
    case when public.is_service_role() or public.current_accept_batch() is not null then 'job' else 'ui' end);
end;
$$;
revoke execute on function public.verify_job_from_proof(uuid, text) from public, anon, authenticated;

create or replace function public.tg_champion_job_from_proof()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.contact_status in ('champion', 'decision_maker')
     and (tg_op = 'INSERT' or old.contact_status is distinct from new.contact_status) then
    perform public.verify_job_from_proof(new.id);
  end if;
  return null;
end;
$$;
drop trigger if exists champion_job_from_proof on public.champion;
create trigger champion_job_from_proof after insert or update of contact_status on public.champion
  for each row execute function public.tg_champion_job_from_proof();

-- Back-fill: every current contact's job is checked from its own proof fact, dated by the page.
select public.verify_job_from_proof(ch.id, 'S-local-61: job check from the contact''s proof fact')
  from public.champion ch
 where ch.contact_status in ('champion', 'decision_maker');

-- ===========================================================================
-- 2. CRM names matched by an alias key
-- ===========================================================================

-- rule name 'crm_match' (the S-local-56 pattern)
do $$
declare
  v_def text;
  v_vals text[];
begin
  select pg_get_constraintdef(oid) into v_def from pg_constraint where conname = 'rule_version_rule_check' and conrelid = 'public.rule_version'::regclass;
  if v_def like '%{%' then
    v_vals := string_to_array(substring(v_def from '\{([^}]*)\}'), ',');
  else
    select array_agg(m[1]) into v_vals from regexp_matches(v_def, '''([a-z_]+)''', 'g') as m;
  end if;
  if v_vals is null or array_length(v_vals, 1) < 10 then
    raise exception 'could not read rule_version_rule_check: %', v_def;
  end if;
  if not ('crm_match' = any (v_vals)) then
    v_vals := array_append(v_vals, 'crm_match'::text);
    execute 'alter table public.rule_version drop constraint rule_version_rule_check';
    execute format('alter table public.rule_version add constraint rule_version_rule_check check (rule = any (%L::text[]))', v_vals);
  end if;
end;
$$;

insert into public.rule_version (rule, program, version, params, reason)
values ('crm_match', 'dfr', 1, jsonb_build_object(
  'abbreviations', jsonb_build_object(
    'pz', 'politiezone', 'hvz', 'hulpverleningszone', 'bwz', 'brandweerzone', 'moi', 'ministry of interior'),
  'stopWords', jsonb_build_array('of', 'the', 'de', 'van', 'du', 'la', 'le', 'des', 'het', 'der', 'den', 'and')),
  'S-local-61: CRM company names match an agency alias on a key: accents and case ignored, numbers in brackets and punctuation dropped, abbreviations expanded, stop words dropped, words sorted');

-- The key (twin of crm/rules/name-key.ts crmNameKey).
create or replace function public.crm_name_key(p_name text, p_params jsonb)
returns text
language sql
immutable
set search_path = ''
as $$
  with base as (
    select regexp_replace(regexp_replace(public.f_unaccent(lower(coalesce(p_name, ''))), '\(\s*\d+\s*\)', ' ', 'g'),
                          '[^[:alnum:]]+', ' ', 'g') as s
  ),
  expanded as (
    select coalesce(p_params -> 'abbreviations' ->> w, w) as w
      from base, regexp_split_to_table(trim(base.s), '\s+') w
     where w <> ''
  ),
  words as (
    select w2 as w from expanded, regexp_split_to_table(expanded.w, '\s+') w2
     where w2 <> '' and not coalesce(p_params -> 'stopWords' ? w2, false)
  )
  select nullif(string_agg(w, ' ' order by w), '') from words;
$$;
revoke execute on function public.crm_name_key(text, jsonb) from public, anon;
grant execute on function public.crm_name_key(text, jsonb) to authenticated, service_role;

create or replace function public.crm_match_params()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    (select rv.params from public.rule_version rv
      where rv.rule = 'crm_match' and rv.program = 'dfr' and rv.valid_from <= now() and (rv.valid_to is null or rv.valid_to > now())
      order by rv.version desc limit 1),
    '{}'::jsonb);
$$;
revoke execute on function public.crm_match_params() from public, anon;
grant execute on function public.crm_match_params() to authenticated, service_role;

-- match_crm_links v4: v3 (incremental) + step 2b, the alias key.
create or replace function public.match_crm_links(p_crm_system text, p_all boolean default false)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  l record;
  v_domain text;
  v_name text;
  v_key text;
  v_country text;
  v_target uuid;
  v_hits integer;
  v_score real;
  v_linked integer := 0;
  v_keyed integer := 0;
  v_candidates integer := 0;
  v_checked integer := 0;
  v_since timestamptz;
  v_params jsonb := public.crm_match_params();
  v_how text;
begin
  if not public.is_service_role() then
    perform public.require_permission('evidence.write');
  end if;
  select greatest(
    coalesce((select max(created_at) from public.account), '-infinity'::timestamptz),
    coalesce((select max(created_at) from public.account_alias), '-infinity'::timestamptz))
  into v_since;

  -- Alias keys, once per call.
  create temp table if not exists pg_temp.crm_alias_key (account_id uuid, country_code text, k text) on commit drop;
  truncate pg_temp.crm_alias_key;
  insert into pg_temp.crm_alias_key (account_id, country_code, k)
  select distinct a.id, a.country_code, public.crm_name_key(al.alias, v_params)
    from public.account_alias al join public.account a on a.id = al.account_id
   where a.merged_into_id is null;
  delete from pg_temp.crm_alias_key where k is null;
  create index if not exists crm_alias_key_k on pg_temp.crm_alias_key (k);
  analyze pg_temp.crm_alias_key;

  for l in
    select id, crm_name, details, rejected_account_ids
    from public.crm_link
    where crm_system = p_crm_system and kind <> 'contact' and account_id is null and gone_at is null
      and (p_all or matched_at is null or matched_at < v_since)
    order by last_synced_at desc
  loop
    v_checked := v_checked + 1;
    v_target := null; v_hits := null; v_score := null; v_how := null;
    v_domain := lower(nullif(trim(coalesce(l.details ->> 'domain', '')), ''));
    v_name := nullif(trim(l.crm_name), '');
    v_country := nullif(upper(trim(coalesce(l.details ->> 'country', ''))), '');

    -- 1. Exact website (one live account).
    if v_domain is not null then
      select min(a.id::text)::uuid, count(*) into v_target, v_hits
      from public.account a where a.merged_into_id is null and lower(a.domain) = v_domain;
      if v_hits <> 1 then v_target := null; else v_how := 'exact match'; end if;
    end if;
    -- 2. Exact name or alias in the same country (or when the country is unknown).
    if v_target is null and v_name is not null then
      select min(a.id::text)::uuid, count(distinct a.id) into v_target, v_hits
      from public.account_alias al join public.account a on a.id = al.account_id
      where a.merged_into_id is null
        and public.f_unaccent(lower(al.alias)) = public.f_unaccent(lower(v_name))
        and (v_country is null or a.country_code is null or a.country_code = v_country);
      if v_hits <> 1 then v_target := null; else v_how := 'exact match'; end if;
    end if;
    -- 2b. Same alias key (abbreviations, word order, stop words) in the same country, exactly one account.
    if v_target is null and v_name is not null then
      v_key := public.crm_name_key(v_name, v_params);
      if v_key is not null then
        select min(k.account_id::text)::uuid, count(distinct k.account_id) into v_target, v_hits
          from pg_temp.crm_alias_key k
         where k.k = v_key and (v_country is null or k.country_code is null or k.country_code = v_country);
        if v_hits <> 1 then v_target := null; else v_how := 'alias key match'; end if;
      end if;
    end if;

    if v_target is not null and not (v_target = any (l.rejected_account_ids)) then
      update public.crm_link
         set account_id = v_target, candidate_account_id = null, candidate_score = null, matched_at = now()
       where id = l.id;
      perform public.write_audit('crm_link', l.id, 'account_id', null, to_jsonb(v_target),
        case when public.is_service_role() then 'job' else 'ui' end, v_how, null);
      v_linked := v_linked + 1;
      if v_how = 'alias key match' then v_keyed := v_keyed + 1; end if;
      continue;
    end if;

    -- 3. Similar name: a candidate for a person to confirm on the account page.
    v_target := null;
    if v_name is not null then
      select m.account_id, m.score into v_target, v_score
      from public.top_account_matches(v_name, v_country, 1) m;
    end if;
    if v_target is not null and coalesce(v_score, 0) >= 0.6 and not (v_target = any (l.rejected_account_ids)) then
      update public.crm_link
         set candidate_account_id = v_target, candidate_score = round(v_score::numeric, 3), matched_at = now()
       where id = l.id;
      v_candidates := v_candidates + 1;
    else
      update public.crm_link set candidate_account_id = null, candidate_score = null, matched_at = now()
       where id = l.id;
    end if;
  end loop;
  return jsonb_build_object('linked', v_linked, 'keyed', v_keyed, 'candidates', v_candidates, 'checked', v_checked);
end;
$$;
revoke execute on function public.match_crm_links(text, boolean) from public, anon;
grant execute on function public.match_crm_links(text, boolean) to authenticated, service_role;
