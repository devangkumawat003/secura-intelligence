-- S-local-65: nightly data checks (remediation plan Phase 2 item 1, owner-approved 18 Nov 2026).
--
-- Twenty checks, each one SELECT that should return nothing. A nightly job (radar worker lane
-- 'checks', job 'data_checks') runs them; what a check finds is kept on its data_check row
-- (count + up to 50 sample rows) and listed in the Review queue for a person.
--
-- * data_check: one row per check (key, pipeline step, last run, row count, sample, error, rule version).
-- * run_data_check(key, params): runs one SQL check and stores the result. One call per check so each
--   stays well under the 8 s request timeout and a failing check never hides the others.
-- * record_data_check(key, count, sample): stores the result of a check computed in TS, where the word
--   list or rule lives only in TS (dock words, dock makers, future words, the radar's band rule).
-- * rule_version 'data_checks' v1: sample size and thresholds.
-- Writes only through these RPCs (service role or collector.manage), each audited. Read: signed-in users.

-- ===========================================================================
-- 1. rule name 'data_checks' (the S-local-56 / S-local-61 pattern)
-- ===========================================================================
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
  if not ('data_checks' = any (v_vals)) then
    v_vals := array_append(v_vals, 'data_checks'::text);
    execute 'alter table public.rule_version drop constraint rule_version_rule_check';
    execute format('alter table public.rule_version add constraint rule_version_rule_check check (rule = any (%L::text[]))', v_vals);
  end if;
end;
$$;

insert into public.rule_version (rule, program, version, params, reason)
values ('data_checks', 'dfr', 1, jsonb_build_object(
  'sampleRows', 50,
  'lowSimilarity', 0.6,
  'joinGapDays', 365,
  'stuckRunHours', 2,
  'droneCpv', '35613000',
  'overdueFactor', 2,
  'neverRunDays', 2,
  -- Tender form labels that pass the quote check but prove nothing (data audit, 18 Nov 2026).
  'boilerplate', jsonb_build_array(
    '^\s*address for submission',
    '^\s*kunngjøringstype\s*:',
    '^\s*a contract/lot is awarded',
    '^\s*awarded contract - this means')),
  'S-local-65: nightly data checks. Sample size, similarity floor for linked names, the gap between pages joined in one fact, stuck AI runs, the drone CPV code, overdue watches (factor x cadence, or never run after N days), tender form labels.');

-- ===========================================================================
-- 2. data_check
-- ===========================================================================
create table public.data_check (
  id uuid not null default gen_random_uuid() unique,
  key text primary key check (key ~ '^[a-z_]+$'),
  -- The pipeline step the check watches (remediation plan's map).
  node text not null check (node in ('contacts', 'crm', 'checks', 'writefact', 'confidence', 'queue', 'due', 'registers', 'addsource', 'names', 'verifier', 'screens')),
  -- sql = run_data_check computes it; ts = the job computes it and calls record_data_check.
  computed_in text not null check (computed_in in ('sql', 'ts')),
  last_run_at timestamptz,
  row_count integer check (row_count >= 0),
  sample jsonb not null default '[]'::jsonb check (jsonb_typeof(sample) = 'array' and jsonb_array_length(sample) <= 50),
  error text,
  rule_version_id uuid references public.rule_version (id),
  updated_at timestamptz not null default now()
);
comment on table public.data_check is
  'S-local-65: one row per nightly data check. row_count = rows the check found (0 = clean); sample = up to 50 of them as {kind, id, account_id, label, detail}. Written only by run_data_check / record_data_check.';

insert into public.data_check (key, node, computed_in) values
  ('lead_contact_unverified', 'contacts', 'sql'),
  ('crm_unmatched', 'crm', 'sql'),
  ('crm_not_suppressed', 'crm', 'sql'),
  ('dock_no_dock_word', 'checks', 'ts'),
  ('dock_maker_unknown', 'checks', 'ts'),
  ('future_words_only', 'checks', 'ts'),
  ('fact_undated_no_key', 'writefact', 'sql'),
  ('fact_duplicate', 'writefact', 'sql'),
  ('fact_pages_year_apart', 'writefact', 'sql'),
  ('verified_same_content', 'confidence', 'sql'),
  ('boilerplate_quote', 'confidence', 'sql'),
  ('tender_unread', 'queue', 'sql'),
  ('watch_overdue', 'due', 'ts'),
  ('register_no_hits', 'registers', 'sql'),
  ('own_page_below_primary', 'addsource', 'sql'),
  ('same_content_urls', 'addsource', 'sql'),
  ('name_low_similarity', 'names', 'sql'),
  ('accepted_unchecked', 'verifier', 'sql'),
  ('ai_run_stuck', 'queue', 'sql'),
  ('test_data', 'screens', 'sql');

alter table public.data_check enable row level security;
create policy data_check_read on public.data_check for select to authenticated using ((select public.authorize('evidence.write')));
revoke all on public.data_check from anon;
grant select on public.data_check to authenticated;

insert into public.job_switch (job, note) values ('data_checks', 'Nightly data checks (S-local-65): results in the Review queue');

-- ===========================================================================
-- 3. The checks (one SELECT each; columns kind, id, account_id, label, detail)
--    $1 = params from the job (test data markers), $2 = rule_version 'data_checks' params.
-- ===========================================================================
create or replace function public.data_check_sql(p_key text)
returns text
language sql
immutable
set search_path = ''
as $$
  select case p_key
  -- contacts: on the lead board, but no Champion / Decision maker on a job checked in the last 12 months.
  when 'lead_contact_unverified' then $q$
    select 'account'::text kind, b.account_id id, b.account_id, b.account_name label, null::text detail
    from public.v_lead_board b where b.approachable_contacts = 0 $q$
  -- crm: live customers and open deals (Secura pod, or no pod) with no account.
  when 'crm_unmatched' then $q$
    select 'crm'::text kind, cl.id, cl.candidate_account_id account_id, cl.crm_name label,
      case when cl.crm_status = 'open_deal' then 'open_deal' else 'customer' end detail
    from public.crm_link cl
    where cl.kind in ('customer', 'prospect') and cl.account_id is null and cl.gone_at is null
      and (cl.crm_status = 'open_deal' or (cl.kind = 'customer' and cl.crm_status = 'live'))
      and coalesce(cl.pod, 'secura') = 'secura' $q$
  -- crm: an account matched to a live customer or open deal that is not suppressed (rule 9.9).
  when 'crm_not_suppressed' then $q$
    select distinct on (cl.account_id) 'account'::text kind, cl.account_id id, cl.account_id, a.canonical_name label,
      case when cl.crm_status = 'open_deal' then 'open_deal' else 'customer' end detail
    from public.crm_link cl join public.account a on a.id = cl.account_id
    where cl.kind in ('customer', 'prospect') and cl.gone_at is null
      and (cl.crm_status = 'open_deal' or (cl.kind = 'customer' and cl.crm_status = 'live'))
      and not exists (select 1 from public.v_suppression_effective s where s.account_id = cl.account_id)
    order by cl.account_id $q$
  -- writefact: live facts with no event date and no claim key (rule 9.4: they all collapse into one).
  when 'fact_undated_no_key' then $q$
    select 'fact'::text kind, c.id, c.subject_account_id account_id, a.canonical_name label, c.claim_type detail
    from public.claim c left join public.account a on a.id = c.subject_account_id
    where c.status <> 'archived' and c.event_date is null and c.claim_key is null $q$
  -- writefact: two or more live facts on one account with the same type, stage, date and dock maker.
  when 'fact_duplicate' then $q$
    select 'fact'::text kind, min(c.id::text)::uuid id, c.subject_account_id account_id, max(a.canonical_name) label,
      c.claim_type || ' ' || count(*)::text detail
    from public.claim c left join public.account a on a.id = c.subject_account_id
    where c.status <> 'archived' and c.subject_person_id is null
    group by c.subject_account_id, c.claim_type, c.stage, coalesce(c.event_date::text, ''), lower(coalesce(c.value ->> 'vendor', ''))
    having count(*) > 1 $q$
  -- writefact: one live fact proven by pages published more than joinGapDays apart.
  when 'fact_pages_year_apart' then $q$
    select 'fact'::text kind, c.id, c.subject_account_id account_id, max(a.canonical_name) label,
      min(si.publish_date)::text || ' – ' || max(si.publish_date)::text detail
    from public.claim c
    join public.claim_evidence e on e.claim_id = c.id and e.stance = 'supports'
    join public.source_item si on si.id = e.source_item_id
    left join public.account a on a.id = c.subject_account_id
    where c.status <> 'archived'
    group by c.id, c.subject_account_id
    having max(si.publish_date) - min(si.publish_date) > coalesce(($2 ->> 'joinGapDays')::int, 365) $q$
  -- confidence: computed Verified from Strong pages only, where those pages are one text saved twice (rule 9.1).
  when 'verified_same_content' then $q$
    select 'fact'::text kind, c.id, c.subject_account_id account_id, max(a.canonical_name) label, count(distinct si.id)::text detail
    from public.claim c
    join public.claim_evidence e on e.claim_id = c.id and e.stance = 'supports'
    join public.source_item si on si.id = e.source_item_id
    left join public.account a on a.id = c.subject_account_id
    where c.status <> 'archived' and c.confidence = 'verified' and c.confidence_override is null
    group by c.id, c.subject_account_id
    having bool_and(si.tier <> 'primary')
      and count(distinct si.id) filter (where si.tier = 'strong') >= 2
      and count(distinct si.content_hash) filter (where si.tier = 'strong') < 2 $q$
  -- confidence: a proof quote that is a tender form label.
  when 'boilerplate_quote' then $q$
    select 'fact'::text kind, c.id, c.subject_account_id account_id, max(a.canonical_name) label, left(min(e.quote), 160) detail
    from public.claim c
    join public.claim_evidence e on e.claim_id = c.id and e.stance = 'supports'
    left join public.account a on a.id = c.subject_account_id
    where c.status <> 'archived'
      and exists (select 1 from jsonb_array_elements_text(coalesce($2 -> 'boilerplate', '[]'::jsonb)) p(re) where e.quote ~* p.re)
    group by c.id, c.subject_account_id $q$
  -- queue: drone tender notices (CPV droneCpv) the reader skipped, failed or never read.
  when 'tender_unread' then $q$
    select 'page'::text kind, r.source_item_id id, null::uuid account_id, coalesce(r.title, si.title, si.url) label,
      coalesce(run.status, 'unread') detail
    from public.register_record r
    join public.source_item si on si.id = r.source_item_id
    left join lateral (
      select ar.status from public.ai_run ar where ar.source_item_id = r.source_item_id and ar.step = 'reader'
      order by (ar.status = 'succeeded') desc, ar.started_at desc limit 1) run on true
    where exists (select 1 from unnest(r.cpv_codes) cpv where cpv like coalesce($2 ->> 'droneCpv', '35613000') || '%')
      and coalesce(run.status, 'none') <> 'succeeded'
      and not exists (select 1 from public.source_item n where n.supersedes_item_id = r.source_item_id) $q$
  -- registers: a switched-on register feed that has run and never found a notice.
  when 'register_no_hits' then $q$
    select 'feed'::text kind, f.id, null::uuid account_id, f.name label, f.last_run_at::date::text detail
    from public.feed f
    where f.kind = 'register' and f.enabled and f.last_run_at is not null
      and not exists (select 1 from public.feed_hit h where h.feed_id = f.id) $q$
  -- addsource: a page on an agency's own website saved below Primary (tier comes from the feed).
  when 'own_page_below_primary' then $q$
    with own as (
      select a.id account_id, lower(regexp_replace(a.domain, '^www\.', '')) d
      from public.account a where a.merged_into_id is null and coalesce(a.domain, '') <> ''
    ), pages as (
      select si.id, si.title, si.url,
        lower(regexp_replace(substring(si.normalized_url from '^[a-z]+://([^/:?#]+)'), '^www\.', '')) host
      from public.source_item si
      where si.capture_kind = 'web' and si.tier <> 'primary' and si.url not like 'https://web.archive.org/%'
    )
    select 'page'::text kind, p.id, o.account_id, coalesce(p.title, p.url) label, p.host detail
    from pages p join own o on o.d = p.host $q$
  -- addsource: one text saved under several addresses with no origin set (counts as several origins).
  when 'same_content_urls' then $q$
    select 'page'::text kind, min(si.id::text)::uuid id, null::uuid account_id, max(coalesce(si.title, si.url)) label,
      count(distinct si.normalized_url)::text detail
    from public.source_item si
    where si.capture_kind = 'web' and si.supersedes_item_id is null
    group by si.content_hash
    having count(distinct si.normalized_url) > 1 and bool_and(si.origin_item_id is null) $q$
  -- names: an agency name linked to an account with a similarity under lowSimilarity.
  when 'name_low_similarity' then $q$
    select 'name'::text kind, m.id, m.resolved_account_id account_id, m.raw_text label, round(m.match_score, 2)::text detail
    from public.mention m
    where m.entity_kind = 'account' and m.resolved_account_id is not null and m.resolution in ('linked', 'auto_linked')
      and m.match_score is not null and m.match_score < coalesce(($2 ->> 'lowSimilarity')::numeric, 0.6) $q$
  -- verifier: accepted AI suggestions the second reader never checked, or marked wrong / not supported.
  when 'accepted_unchecked' then $q$
    select 'suggestion'::text kind, ra.id, ra.account_id, a.canonical_name label, coalesce(ra.verifier_verdict, 'unchecked') detail
    from public.research_answer ra left join public.account a on a.id = ra.account_id
    where ra.status in ('accepted', 'edited')
      and (ra.verifier_verdict is null or ra.verifier_verdict in ('wrong', 'not_supported')) $q$
  -- queue: AI runs still 'running' after stuckRunHours.
  when 'ai_run_stuck' then $q$
    select 'run'::text kind, r.id, r.account_id, r.step label, r.started_at::text detail
    from public.ai_run r
    where r.status = 'running' and r.started_at < now() - make_interval(hours => coalesce(($2 ->> 'stuckRunHours')::int, 2)) $q$
  -- screens: rows left by DB tests and e2e scripts (markers passed by the job from checks/rules/test-data.ts).
  when 'test_data' then $q$
    select 'account'::text kind, a.id, a.id account_id, a.canonical_name label, a.country_code detail
    from public.account a
    where a.merged_into_id is null
      and (a.country_code = ($1 #>> '{testData,countryCode}') or a.canonical_name like ($1 #>> '{testData,accountNameLike}'))
    union all
    select 'page', si.id, null, coalesce(si.title, si.url), si.tier
    from public.source_item si where si.normalized_url like ($1 #>> '{testData,urlLike}') $q$
  end;
$$;
comment on function public.data_check_sql(text) is 'S-local-65: the SELECT behind each SQL data check (null for TS checks and unknown keys).';
revoke all on function public.data_check_sql(text) from public, anon, authenticated;

create or replace function public.data_check_params()
returns table (rule_version_id uuid, params jsonb)
language sql
stable
security definer
set search_path = ''
as $$
  select rv.id, rv.params from public.rule_version rv
  where rv.rule = 'data_checks' and rv.program = 'dfr' and rv.valid_from <= now() and (rv.valid_to is null or rv.valid_to > now())
  order by rv.version desc limit 1;
$$;
revoke all on function public.data_check_params() from public, anon;

-- Stores one result (shared by both RPCs). Audited when the count changes or the check fails.
create or replace function public.data_check_store(p_key text, p_count integer, p_sample jsonb, p_error text, p_rule uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
  v_old integer;
begin
  select id, row_count into v_id, v_old from public.data_check where key = p_key for update;
  update public.data_check
     set last_run_at = now(), row_count = p_count, sample = coalesce(p_sample, '[]'::jsonb), error = left(p_error, 2000),
         rule_version_id = p_rule, updated_at = now()
   where key = p_key;
  if v_old is distinct from p_count or p_error is not null then
    perform public.write_audit('data_check', v_id, 'row_count', to_jsonb(v_old), to_jsonb(p_count),
      case when public.is_service_role() then 'job' else 'ui' end, coalesce('failed: ' || p_error, 'data check ' || p_key), null);
  end if;
end;
$$;
revoke all on function public.data_check_store(text, integer, jsonb, text, uuid) from public, anon, authenticated;

create or replace function public.run_data_check(p_key text, p_params jsonb default '{}'::jsonb)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_sql text;
  v_rule uuid;
  v_rp jsonb;
  v_limit integer;
  v_count integer;
  v_sample jsonb;
begin
  if not public.is_service_role() then
    perform public.require_permission('collector.manage');
  end if;
  if not exists (select 1 from public.data_check where key = p_key and computed_in = 'sql') then
    raise exception 'unknown SQL data check %', p_key using errcode = 'P0002';
  end if;
  select d.rule_version_id, d.params into v_rule, v_rp from public.data_check_params() d;
  v_rp := coalesce(v_rp, '{}'::jsonb);
  v_limit := least(greatest(coalesce((v_rp ->> 'sampleRows')::int, 50), 1), 50);
  v_sql := public.data_check_sql(p_key);
  begin
    execute format(
      'with h as materialized (%s) select count(*)::int, coalesce((select jsonb_agg(to_jsonb(s)) from (select * from h order by h.label nulls last, h.id limit %s) s), ''[]''::jsonb) from h',
      v_sql, v_limit)
      into v_count, v_sample
      using coalesce(p_params, '{}'::jsonb), v_rp;
  exception when others then
    -- Kept on the row (and audited); the caller sees null. Re-raising would roll the record back.
    perform public.data_check_store(p_key, null, '[]'::jsonb, sqlerrm, v_rule);
    return null;
  end;
  perform public.data_check_store(p_key, v_count, v_sample, null, v_rule);
  return v_count;
end;
$$;
comment on function public.run_data_check(text, jsonb) is 'S-local-65: runs one SQL data check and stores its count and up to 50 sample rows (null = the check failed; the error is on data_check.error). Service role or collector.manage; audited.';
revoke all on function public.run_data_check(text, jsonb) from public, anon;
grant execute on function public.run_data_check(text, jsonb) to authenticated, service_role;

create or replace function public.record_data_check(p_key text, p_row_count integer, p_sample jsonb, p_error text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_rule uuid;
begin
  if not public.is_service_role() then
    perform public.require_permission('collector.manage');
  end if;
  if not exists (select 1 from public.data_check where key = p_key and computed_in = 'ts') then
    raise exception 'unknown TS data check %', p_key using errcode = 'P0002';
  end if;
  if p_error is null and (p_row_count is null or p_row_count < 0) then
    raise exception 'a row count is required' using errcode = '22023';
  end if;
  if p_sample is not null and (jsonb_typeof(p_sample) <> 'array' or jsonb_array_length(p_sample) > 50) then
    raise exception 'the sample is a list of at most 50 rows' using errcode = '22023';
  end if;
  select d.rule_version_id into v_rule from public.data_check_params() d;
  perform public.data_check_store(p_key, case when p_error is null then p_row_count end, p_sample, p_error, v_rule);
end;
$$;
comment on function public.record_data_check(text, integer, jsonb, text) is 'S-local-65: stores the result of a data check computed in TS (word lists and rules that live only in TS). Service role or collector.manage; audited.';
revoke all on function public.record_data_check(text, integer, jsonb, text) from public, anon;
grant execute on function public.record_data_check(text, integer, jsonb, text) to authenticated, service_role;
