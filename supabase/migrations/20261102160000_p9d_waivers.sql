-- P9d — Waivers (S-local-22, approved 1 Nov 2026; S-local-23d, approved 2 Nov 2026).
-- Owner decision 13: waivers read as buying signals. PRD 11.2 (regulators: FAA
-- waivers, V1 US). The FAA publishes Part 107 waivers only; police COAs are not
-- public (the page says so).
--
-- 1. claim.claim_type gains 'waiver' (value checked by the app's Zod schema).
-- 2. rule_version 'operator_classes': the words that make an operator a public-
--    safety operator (only those waivers are saved: capacity before coverage).
-- 3. v_waiver_list: register_record kind 'waiver' with the operator matched to an
--    account through the page's mention (as v_tender_list), tier, CRM, way in, triage.
-- 4. v_account_timeline gains waiver rows and 'waiver' facts.

-- ===========================================================================
-- 1. Claim type
-- ===========================================================================
alter table public.claim drop constraint claim_claim_type_check;
alter table public.claim add constraint claim_claim_type_check check (claim_type in (
    'stage', 'tender', 'grant', 'initiative', 'dock_deployment', 'person_role',
    'appearance', 'membership', 'waiver',
    'kundali.statement', 'kundali.past_work', 'kundali.team', 'kundali.network_path'));

-- ===========================================================================
-- 2. Public-safety operator words (rule_version)
-- ===========================================================================
insert into public.rule_version (rule, program, version, params, reason) values
  ('operator_classes', 'dfr', 1,
   '{"include": ["police", "sheriff", "law enforcement", "public safety", "fire department", "fire district", "fire rescue", "fire protection district", "fire & rescue", "fire and rescue", "fire authority", "county fire", "city fire", "volunteer fire", "rescue squad", "search and rescue", "ems", "emergency medical", "emergency management", "emergency services", "office of emergency", "state patrol", "highway patrol", "state police", "troopers", "marshal", "constable", "department of public safety", "district attorney", "homeland security", "national guard", "corrections"],
     "exclude": ["llc", "l.l.c", "inc", "inc.", "corp", "corporation", "company", "ltd", "school", "university", "college", "academy", "drone show", "productions", "media", "consulting", "services llc"]}',
   'P9d: an FAA waiver is saved only when its operator is a public-safety body (owner decision 13, FR-SRC-7 capacity before coverage); a company name never counts');

-- ===========================================================================
-- 3. v_waiver_list
-- ===========================================================================
create or replace view public.v_waiver_list
with (security_invoker = true) as
select r.id,
       r.source_item_id,
       r.feed_id,
       r.register,
       r.reference,
       coalesce(r.title, si.title) as title,
       r.party_name as operator_name,
       r.country,
       r.issued_on,
       r.expires_on,
       r.waiver_sections,
       r.dock_words,
       r.parsed_by,
       r.created_at as first_seen_at,
       si.url,
       mm.mention_id,
       mm.resolution as name_status,
       prof.account_id,
       prof.canonical_name as account_name,
       prof.tier,
       prof.crm_systems,
       prof.way_in,
       t.word_sort,
       t.status as triage_status
from public.register_record r
join public.source_item si on si.id = r.source_item_id
left join lateral (
  select m.id as mention_id, m.resolution, coalesce(a.merged_into_id, a.id) as account_id
  from public.mention m
  left join public.account a on a.id = m.resolved_account_id
  where m.source_item_id = r.source_item_id
    and m.entity_kind = 'account'
    and (public.f_unaccent(lower(m.raw_text)) = public.f_unaccent(lower(r.party_name))
         or extensions.similarity(public.f_unaccent(lower(m.raw_text)), public.f_unaccent(lower(r.party_name))) >= 0.6)
  order by (m.resolved_account_id is not null) desc, m.created_at
  limit 1
) mm on true
left join public.v_dfr_account_profile prof on prof.account_id = mm.account_id
left join public.page_triage t on t.source_item_id = r.source_item_id
where r.kind = 'waiver'
  and not exists (select 1 from public.source_item n where n.supersedes_item_id = r.source_item_id);
comment on view public.v_waiver_list is 'Certificates of Waiver from the regulators (P9d): register data parsed by code, the operator matched to an account through the page''s mention, with tier, CRM and way in.';
revoke all on public.v_waiver_list from anon;
grant select on public.v_waiver_list to authenticated;

-- ===========================================================================
-- 4. Buying signals: waivers
-- ===========================================================================
create or replace view public.v_account_timeline
with (security_invoker = true) as
select c.subject_account_id as account_id,
       c.claim_type as kind,
       'fact'::text as origin,
       coalesce(d.known_date::timestamptz, c.created_at) as occurred_at,
       c.id as ref_id,
       null::uuid as source_item_id,
       coalesce(c.confidence_override, c.confidence) as status,
       null::text as title,
       jsonb_build_object('stage', c.stage, 'value', c.value, 'dateStated', d.date_stated) as detail
from public.claim c
left join public.v_claim_dates d on d.claim_id = c.id
where c.subject_account_id is not null
  and c.status <> 'archived'
  and c.claim_type in ('stage', 'tender', 'grant', 'initiative', 'dock_deployment', 'person_role', 'waiver')
union all
select r.account_id,
       'ai_suggestion',
       'ai_suggestion',
       max(r.created_at),
       null::uuid,
       r.source_item_id,
       'pending_review',
       si.title,
       jsonb_build_object('count', count(*), 'questions', jsonb_agg(distinct r.question))
from public.research_answer r
join public.source_item si on si.id = r.source_item_id
where r.status = 'proposed' and r.account_id is not null
group by r.account_id, r.source_item_id, si.title
union all
select t.account_id,
       'tender_notice',
       'integration',
       coalesce(t.published_on::timestamptz, t.first_seen_at),
       t.id,
       t.source_item_id,
       t.lifecycle,
       coalesce(t.title_en, t.title),
       jsonb_build_object('deadlineAt', t.deadline_at, 'bidStage', t.bid_stage)
from public.v_tender_list t
where t.account_id is not null
  and coalesce(t.triage_status, 'to_read') <> 'dismissed'
  and coalesce(t.word_sort, 'relevant') <> 'noise'
union all
select w.target_account_id,
       'warm_intro',
       'crm',
       w.first_seen_at,
       w.id,
       null::uuid,
       w.strength,
       w.words,
       jsonb_build_object('linkType', w.link_type)
from public.warm_path w
where w.status = 'suggested'
union all
select r.account_id,
       'research_run',
       'research',
       r.started_at,
       r.id,
       null::uuid,
       r.status,
       null::text,
       jsonb_build_object('proposals', r.proposals_created)
from public.ai_run r
where r.step = 'research' and r.account_id is not null and r.status in ('succeeded', 'failed')
union all
select s.account_id,
       'stale_' || s.kind,
       'stale',
       coalesce(s.since, now()),
       s.ref_id,
       null::uuid,
       'stale',
       s.label,
       jsonb_build_object('personId', s.person_id)
from public.v_stale_records s
union all
-- P9e: the account's people at an event, and the account itself at an event.
select ea.account_id,
       'event_' || ea.via,
       'event',
       coalesce(ea.start_date::timestamptz, make_date(ea.year, coalesce(ea.usual_month, 1), 1)::timestamptz, ea.created_at),
       ea.edition_id,
       null::uuid,
       ea.edition_status,
       ea.series_name || ' ' || ea.edition_label,
       jsonb_build_object('role', ea.role, 'personName', ea.person_name, 'seriesId', ea.series_id)
from public.v_event_accounts ea
union all
-- P9d: a Certificate of Waiver of the account (register data; its facts are still suggestions).
select w.account_id,
       'waiver_record',
       'integration',
       coalesce(w.issued_on::timestamptz, w.first_seen_at),
       w.id,
       w.source_item_id,
       case when w.expires_on is not null and w.expires_on < current_date then 'expired' else 'active' end,
       coalesce(w.reference, w.title),
       jsonb_build_object('sections', w.waiver_sections, 'expiresOn', w.expires_on)
from public.v_waiver_list w
where w.account_id is not null
  and coalesce(w.triage_status, 'to_read') <> 'dismissed';

