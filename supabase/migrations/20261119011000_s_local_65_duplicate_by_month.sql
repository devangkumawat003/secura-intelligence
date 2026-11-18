-- S-local-65 follow-up (18 Nov 2026): 'Duplicate live facts' groups by the claim key's parts (rule 9.4):
-- account, person, type, stage, event MONTH and dock maker (was the exact date, people left out).
-- The detail reads "<type> ×<n>".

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
  -- writefact: two or more live facts on one account (and person) with the same type, stage, event month and dock maker (the claim key, rule 9.4).
  when 'fact_duplicate' then $q$
    select 'fact'::text kind, min(c.id::text)::uuid id, c.subject_account_id account_id, max(a.canonical_name) label,
      c.claim_type || ' ×' || count(*)::text detail
    from public.claim c left join public.account a on a.id = c.subject_account_id
    where c.status <> 'archived'
    group by c.subject_account_id, c.subject_person_id, c.claim_type, c.stage, coalesce(to_char(c.event_date, 'YYYY-MM'), ''), lower(coalesce(c.value ->> 'vendor', ''))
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
