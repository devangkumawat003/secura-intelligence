-- S-local-77 (remediation plan Phase 5 items 3 and 4, pre-approved 19 Nov 2026).
--
-- 1. One definition of "lead candidate" (rule 9.12). v_lead_standing is v_lead_board's body (S-local-69) for
--    every account that has any part of 9.12: Tier 1/2, a lead row, a Verified DJI dock fact of its own, or a
--    Champion / Decision maker. Every account outside it misses all three parts (dock, champion, tier).
--    lead_state is null when two or more parts are missing. v_lead_board = the rows with a lead_state (same
--    columns). Priority accounts, the detect_changes job and the Signals next step read missing from here
--    instead of v_dfr_account_profile.dji_dock_proven / candidate_count.
--    One step away = exactly one part missing, any tier: a Tier 3 (or unscored) account with a live Verified
--    DJI dock and an approachable contact is one step away, missing 'tier'. TS twin rules/board-column.ts.
-- 2. When something happened, not when we saved it (rule 9.15 and Priority, owner decision 14).
--    v_account_timeline_live: a fact's occurred_at is its stated event date, else the first supporting page's
--    publish date (the saved day only as a last fallback for display); detail.happenedOn is that date with no
--    fallback (null = undated). Tender rows carry detail.publishedOn, waiver rows detail.issuedOn.
--    v_signal_live: gainedAt (new dock, expansion) = the happened date, never claim.created_at; openedOn =
--    the notice's published_on (no first-seen fallback); every window is bounded by today (future-dated rows
--    are never recent). TS twin rules/signal-priority.ts (parity: tests/db/s-local-35-36-signals.test.ts).
-- The gated views read the read model; refreshed at the end (S-local-48).

-- 1. v_lead_standing + v_lead_board ------------------------------------------------------------------------
create or replace view public.v_lead_standing with (security_invoker = true) as
with latest_lead as (
  select distinct on (l.account_id)
         l.account_id, l.id as lead_id, l.status as lead_status, l.disqualify_reason, l.qualified_at,
         l.disqualified_at, l.champion_id as lead_champion_id, l.first_signal_claim_id
    from public.lead l
   where l.program = 'dfr'
     and not (l.status = 'disqualified' and l.disqualify_undone_at is not null)
   order by l.account_id, (l.status <> 'disqualified') desc, l.qualified_at desc
),
scored as (
  select p.account_id, coalesce(p.fit_override, p.tier)::integer as tier
    from public.account_dfr_profile p
),
base as (
  select a.id as account_id
    from public.account a
   where a.merged_into_id is null
     and (a.id in (select account_id from scored where tier in (1, 2))
          or a.id in (select account_id from latest_lead)
          -- S-local-77: any tier with a Verified DJI dock fact of its own, or a Champion / Decision maker
          or a.id in (select c.subject_account_id from public.claim c
                       where c.claim_type = 'dock_deployment' and c.status <> 'archived'
                         and coalesce(c.confidence_override, c.confidence) = 'verified'
                         and lower(split_part(trim(c.value ->> 'vendor'), ' ', 1)) = 'dji')
          or a.id in (select ch.agency_account_id from public.champion ch where ch.contact_status in ('champion', 'decision_maker')))
),
dock_checked as (
  -- S-local-64: every Verified DJI dock fact of the agency itself, with why it does not count (null = it counts)
  -- and its newest proof date (publish date of the newest supporting page, else the fact's event date).
  select c.subject_account_id as account_id, c.id as dock_claim_id,
         public.lead_dock_problem(c.id) as problem,
         coalesce((select max(si.publish_date) from public.claim_evidence ce
                     join public.source_item si on si.id = ce.source_item_id
                    where ce.claim_id = c.id and ce.stance = 'supports'), c.event_date) as proof_date
    from public.claim c
   where c.claim_type = 'dock_deployment'
     and c.status <> 'archived'
     and coalesce(c.confidence_override, c.confidence) = 'verified'
     and lower(split_part(trim(c.value ->> 'vendor'), ' ', 1)) = 'dji'
     and c.subject_account_id in (select account_id from base)
),
dock as (
  -- Best first: counts, then too old, then not live; newest proof; then id (twin: qualification.ts rankDocks).
  select distinct on (x.account_id) x.account_id, x.dock_claim_id, x.problem
    from dock_checked x
   order by x.account_id,
            case when x.problem is null then 0 when x.problem = 'dji_dock_too_old' then 1 else 2 end,
            x.proof_date desc nulls last,
            x.dock_claim_id
),
supp_account as (
  select distinct s.account_id from public.v_suppression_effective s where s.account_id is not null
),
approachable as (
  select ch.agency_account_id as account_id, count(*)::integer as n
    from public.champion ch
    join public.person pe on pe.id = ch.person_id and pe.merged_into_id is null
    left join public.employment e1 on e1.id = ch.employment_id
    left join lateral (
      select e.id, e.last_verified_at, e.end_date from public.employment e
       where e.person_id = ch.person_id and e.account_id = ch.agency_account_id
       order by e.end_date nulls first, e.start_date desc nulls last
       limit 1
    ) e2 on e1.id is null
   where ch.agency_account_id in (select account_id from base)
     and ch.contact_status in ('champion', 'decision_maker')
     and ch.agency_account_id not in (select account_id from supp_account)
     and not exists (
       select 1 from public.person_email m
         join public.v_suppression_effective s on s.email = lower(m.email)
        where m.person_id = ch.person_id
     )
     and coalesce(e1.id, e2.id) is not null
     and (coalesce(e1.end_date, e2.end_date) is null or coalesce(e1.end_date, e2.end_date) > current_date)
     and coalesce(e1.last_verified_at, e2.last_verified_at)
           >= now() - make_interval(months => public.rule_param_int('recheck', 'employmentMonths', 12))
   group by ch.agency_account_id
),
campaign_on as (
  select distinct cc.account_id
    from public.campaign_contact cc
    join public.campaign cp on cp.id = cc.campaign_id
   where cc.removed_at is null and cp.status in ('ready', 'running')
     and cc.account_id in (select account_id from base)
),
deal as (
  select distinct on (cl.account_id) cl.account_id, cl.crm_system, cl.crm_status, cl.crm_name
    from public.crm_link cl
   where cl.kind <> 'contact' and cl.gone_at is null and cl.crm_status = 'open_deal'
     and cl.account_id in (select account_id from base)
   order by cl.account_id, (cl.crm_system = 'flytforce') desc, cl.last_synced_at desc
),
parts as (
  select b.account_id,
         s.tier,
         d.dock_claim_id,
         coalesce(ap.n, 0) as approachable_contacts,
         array_remove(array[
           case when d.dock_claim_id is null then 'confirmed_dji_dock' else d.problem end,
           case when coalesce(ap.n, 0) = 0 then 'approachable_champion' end,
           case when s.tier is null or s.tier not in (1, 2) then 'tier' end
         ], null) as missing,
         ll.lead_id, ll.lead_status, ll.disqualify_reason, ll.qualified_at, ll.disqualified_at,
         (co.account_id is not null) as in_campaign,
         dl.crm_system as deal_crm_system, dl.crm_status as deal_crm_status, dl.crm_name as deal_crm_name
    from base b
    left join scored s on s.account_id = b.account_id
    left join dock d on d.account_id = b.account_id
    left join approachable ap on ap.account_id = b.account_id
    left join latest_lead ll on ll.account_id = b.account_id
    left join campaign_on co on co.account_id = b.account_id
    left join deal dl on dl.account_id = b.account_id
),
stated as (
  select p.*,
         case
           when p.lead_status is not null and p.lead_status <> 'disqualified' then 'mql'
           when p.lead_status = 'disqualified' then 'disqualified'
           when cardinality(p.missing) = 0 then 'candidate'
           when cardinality(p.missing) = 1 then 'one_step_away'
         end as lead_state
    from parts p
)
select a.id as account_id,
       a.canonical_name as account_name,
       a.country_code,
       a.owner_user_id,
       prof.agency_type,
       st.tier,
       prof.score,
       st.dock_claim_id,
       st.approachable_contacts,
       st.missing,
       st.lead_id,
       st.lead_status,
       st.disqualify_reason,
       st.qualified_at,
       st.disqualified_at,
       st.in_campaign,
       st.deal_crm_system,
       st.deal_crm_status,
       st.deal_crm_name,
       st.lead_state,
       case
         when st.lead_state is null then null
         when st.deal_crm_system is not null then 'handed_to_sales'
         when st.lead_state = 'mql' and st.in_campaign then 'in_outreach'
         when st.lead_state = 'mql' then 'ready_to_contact'
         when st.lead_state = 'disqualified' then 'not_now'
         else 'researching'
       end as board_column
  from stated st
  join public.account a on a.id = st.account_id
  left join public.account_dfr_profile prof on prof.account_id = st.account_id;

comment on view public.v_lead_standing is
  'S-local-77: rule 9.12 standing for every account with any part of it (Tier 1/2, a lead row, a Verified DJI dock of its own, a Champion / Decision maker); an account not listed misses confirmed_dji_dock, approachable_champion and tier. lead_state null = two or more parts missing. Twin: src/modules/leads/rules/board-column.ts. Read-only.';
revoke all on public.v_lead_standing from anon, public;
grant select on public.v_lead_standing to authenticated, service_role;

create or replace view public.v_lead_board with (security_invoker = true) as
select account_id, account_name, country_code, owner_user_id, agency_type, tier, score, dock_claim_id, approachable_contacts, missing, lead_id, lead_status, disqualify_reason, qualified_at, disqualified_at, in_campaign, deal_crm_system, deal_crm_status, deal_crm_name, lead_state, board_column
  from public.v_lead_standing
 where lead_state is not null;

comment on view public.v_lead_board is
  'S-local-34 + S-local-55 + S-local-64 + S-local-69 + S-local-77: the rows of v_lead_standing with a lead_state (mql|candidate|one_step_away|disqualified). One step away = exactly one 9.12 part missing, any tier. board_column researching|ready_to_contact|in_outreach|replied|meeting_booked|handed_to_sales|not_now. Parity with src/modules/leads/rules/board-column.ts. Read-only.';
revoke all on public.v_lead_board from anon, public;
grant select on public.v_lead_board to authenticated, service_role;

-- 2. v_account_timeline_live: the happened date -------------------------------------------------------------
create or replace view public.v_account_timeline_live with (security_invoker = true) as
SELECT c.subject_account_id AS account_id,
    c.claim_type AS kind,
    'fact'::text AS origin,
    COALESCE(c.event_date::timestamp with time zone, pub.first_published::timestamp with time zone, d.known_date::timestamp with time zone, c.created_at) AS occurred_at,
    c.id AS ref_id,
    NULL::uuid AS source_item_id,
    COALESCE(c.confidence_override, c.confidence) AS status,
    NULL::text AS title,
    jsonb_build_object('stage', c.stage, 'value', c.value, 'dateStated', d.date_stated, 'happenedOn', COALESCE(c.event_date, pub.first_published)) AS detail
   FROM claim c
     LEFT JOIN v_claim_dates d ON d.claim_id = c.id
     LEFT JOIN LATERAL ( SELECT min(si.publish_date) AS first_published
           FROM claim_evidence e
             JOIN source_item si ON si.id = e.source_item_id
          WHERE e.claim_id = c.id AND e.stance = 'supports'::text) pub ON true
  WHERE c.subject_account_id IS NOT NULL AND c.status <> 'archived'::text AND (c.claim_type = ANY (ARRAY['stage'::text, 'tender'::text, 'grant'::text, 'initiative'::text, 'dock_deployment'::text, 'person_role'::text, 'waiver'::text]))
UNION ALL
 SELECT r.account_id,
    'ai_suggestion'::text AS kind,
    'ai_suggestion'::text AS origin,
    max(r.created_at) AS occurred_at,
    NULL::uuid AS ref_id,
    r.source_item_id,
    'pending_review'::text AS status,
    si.title,
    jsonb_build_object('count', count(*), 'questions', jsonb_agg(DISTINCT r.question)) AS detail
   FROM research_answer r
     JOIN source_item si ON si.id = r.source_item_id
  WHERE r.status = 'proposed'::text AND r.account_id IS NOT NULL
  GROUP BY r.account_id, r.source_item_id, si.title
UNION ALL
 SELECT t.account_id,
    'tender_notice'::text AS kind,
    'integration'::text AS origin,
    COALESCE(t.published_on::timestamp with time zone, t.first_seen_at) AS occurred_at,
    t.id AS ref_id,
    t.source_item_id,
    t.lifecycle AS status,
    COALESCE(t.title_en, t.title) AS title,
    jsonb_build_object('deadlineAt', t.deadline_at, 'bidStage', t.bid_stage, 'publishedOn', t.published_on) AS detail
   FROM v_tender_list t
  WHERE t.account_id IS NOT NULL AND COALESCE(t.triage_status, 'to_read'::text) <> 'dismissed'::text AND COALESCE(t.word_sort, 'relevant'::text) <> 'noise'::text
UNION ALL
 SELECT w.target_account_id AS account_id,
    'warm_intro'::text AS kind,
    'crm'::text AS origin,
    w.first_seen_at AS occurred_at,
    w.id AS ref_id,
    NULL::uuid AS source_item_id,
    w.strength AS status,
    w.words AS title,
    jsonb_build_object('linkType', w.link_type) AS detail
   FROM warm_path w
  WHERE w.status = 'suggested'::text
UNION ALL
 SELECT r.account_id,
    'research_run'::text AS kind,
    'research'::text AS origin,
    r.started_at AS occurred_at,
    r.id AS ref_id,
    NULL::uuid AS source_item_id,
    r.status,
    NULL::text AS title,
    jsonb_build_object('proposals', r.proposals_created) AS detail
   FROM ai_run r
  WHERE r.step = 'research'::text AND r.account_id IS NOT NULL AND (r.status = ANY (ARRAY['succeeded'::text, 'failed'::text]))
UNION ALL
 SELECT s.account_id,
    'stale_'::text || s.kind AS kind,
    'stale'::text AS origin,
    COALESCE(s.since, now()) AS occurred_at,
    s.ref_id,
    NULL::uuid AS source_item_id,
    'stale'::text AS status,
    s.label AS title,
    jsonb_build_object('personId', s.person_id) AS detail
   FROM v_stale_records s
UNION ALL
 SELECT ea.account_id,
    'event_'::text || ea.via AS kind,
    'event'::text AS origin,
    COALESCE(ea.start_date::timestamp with time zone, make_date(ea.year::integer, COALESCE(ea.usual_month::integer, 1), 1)::timestamp with time zone, ea.created_at) AS occurred_at,
    ea.edition_id AS ref_id,
    NULL::uuid AS source_item_id,
    ea.edition_status AS status,
    (ea.series_name || ' '::text) || ea.edition_label AS title,
    jsonb_build_object('role', ea.role, 'personName', ea.person_name, 'seriesId', ea.series_id) AS detail
   FROM v_event_accounts ea
UNION ALL
 SELECT w.account_id,
    'waiver_record'::text AS kind,
    'integration'::text AS origin,
    COALESCE(w.issued_on::timestamp with time zone, w.first_seen_at) AS occurred_at,
    w.id AS ref_id,
    w.source_item_id,
        CASE
            WHEN w.expires_on IS NOT NULL AND w.expires_on < CURRENT_DATE THEN 'expired'::text
            ELSE 'active'::text
        END AS status,
    COALESCE(w.reference, w.title) AS title,
    jsonb_build_object('sections', w.waiver_sections, 'expiresOn', w.expires_on, 'issuedOn', w.issued_on) AS detail
   FROM v_waiver_list w
  WHERE w.account_id IS NOT NULL AND COALESCE(w.triage_status, 'to_read'::text) <> 'dismissed'::text
UNION ALL
 SELECT COALESCE(a.merged_into_id, a.id) AS account_id,
    'event_meeting'::text AS kind,
    'meeting'::text AS origin,
    COALESCE(m.meet_at, e.start_date::timestamp with time zone, m.created_at) AS occurred_at,
    m.id AS ref_id,
    NULL::uuid AS source_item_id,
    m.status,
    (s.name || ' '::text) || e.edition_label AS title,
    jsonb_build_object('personId', m.person_id, 'personName', p.full_name, 'goal', m.goal, 'editionId', m.edition_id, 'seriesId', e.series_id) AS detail
   FROM event_meeting m
     JOIN event_edition e ON e.id = m.edition_id
     JOIN event_series s ON s.id = e.series_id
     JOIN account a ON a.id = m.account_id
     JOIN person p ON p.id = m.person_id;

-- 3. v_signal_live: windows on the happened date, bounded by today -------------------------------------------
create or replace view public.v_signal_live with (security_invoker = true) as
WITH p AS (
         SELECT rule_param_int('signal_priority'::text, 'recentDays'::text, 30) AS recent_days,
            rule_param_int('signal_priority'::text, 'tenderDays'::text, 30) AS tender_days,
            rule_param_int('signal_priority'::text, 'waiverDays'::text, 90) AS waiver_days
        ), facts AS (
         SELECT 'claim:'::text || t.ref_id::text AS signal_key,
                CASE
                    WHEN t.status = 'sources_disagree'::text THEN 'check_needed'::text
                    WHEN t.kind = 'dock_deployment'::text AND (lower(btrim(COALESCE(c.value ->> 'vendor'::text, ''::text))) ~~ 'dji%'::text OR (lower(btrim(COALESCE(c.value ->> 'vendor'::text, ''::text))) = ANY (ARRAY[''::text, 'unknown'::text]))) THEN 'new_dock'::text
                    WHEN t.kind = 'dock_deployment'::text THEN 'competitor'::text
                    WHEN t.kind = ANY (ARRAY['tender'::text, 'grant'::text]) THEN 'money'::text
                    ELSE 'waiver'::text
                END AS signal_type,
            t.occurred_at,
            t.account_id,
            NULL::text AS party_name,
            NULL::text AS record_country,
            true AS reviewed,
            t.kind AS source_kind,
            t.ref_id AS claim_id,
            NULL::uuid AS register_record_id,
            q.source_item_id,
            q.quote,
            NULL::uuid AS bid_id,
            NULL::text AS bid_stage,
            NULL::text AS title,
            jsonb_build_object('claimType', t.kind, 'confidence', t.status, 'vendor', c.value ->> 'vendor'::text, 'vendorDji', lower(btrim(COALESCE(c.value ->> 'vendor'::text, ''::text))) ~~ 'dji%'::text, 'value', c.value, 'stage', c.stage, 'gainedAt', t.detail ->> 'happenedOn'::text, 'sources', COALESCE(ev.n, 0)) AS detail,
                CASE
                    WHEN t.kind = 'dock_deployment'::text AND t.status = 'verified'::text AND lower(btrim(COALESCE(c.value ->> 'vendor'::text, ''::text))) ~~ 'dji%'::text AND ((t.detail ->> 'happenedOn'::text)::date) >= (CURRENT_DATE - p.recent_days) AND ((t.detail ->> 'happenedOn'::text)::date) <= CURRENT_DATE THEN 'new_verified_dji_dock'::text
                    ELSE NULL::text
                END AS priority_rule
           FROM v_account_timeline_live t
             JOIN claim c ON c.id = t.ref_id
             CROSS JOIN p
             LEFT JOIN LATERAL ( SELECT ce.quote,
                    ce.source_item_id
                   FROM claim_evidence ce
                  WHERE ce.claim_id = c.id
                  ORDER BY (ce.stance = 'supports'::text) DESC, ce.created_at
                 LIMIT 1) q ON true
             LEFT JOIN LATERAL ( SELECT count(DISTINCT ce.source_item_id)::integer AS n
                   FROM claim_evidence ce
                  WHERE ce.claim_id = c.id AND ce.stance = 'supports'::text) ev ON true
          WHERE t.origin = 'fact'::text AND ((t.kind = ANY (ARRAY['dock_deployment'::text, 'tender'::text, 'grant'::text, 'waiver'::text])) OR t.status = 'sources_disagree'::text)
        ), tenders AS (
         SELECT 'tender:'::text || t.id::text AS signal_key,
            'money'::text AS signal_type,
            COALESCE(t.published_on::timestamp with time zone, t.first_seen_at) AS occurred_at,
            t.account_id,
            t.buyer_name AS party_name,
            t.country AS record_country,
            t.account_id IS NOT NULL AS reviewed,
            'tender_notice'::text AS source_kind,
            NULL::uuid AS claim_id,
            t.id AS register_record_id,
            t.source_item_id,
            t.title AS quote,
            t.bid_id,
            t.bid_stage,
            COALESCE(t.title_en, t.title) AS title,
            jsonb_build_object('lifecycle', t.lifecycle, 'openedOn', t.published_on, 'deadlineAt', t.deadline_at, 'mentionsDrones', t.word_sort = 'relevant'::text OR jsonb_array_length(COALESCE(t.dock_words, '[]'::jsonb)) > 0, 'register', t.register, 'reference', t.reference, 'noticeType', t.notice_type, 'amount', t.amount, 'currency', t.currency, 'suppliers', t.supplier_names, 'url', t.url) AS detail,
                CASE
                    WHEN t.account_id IS NOT NULL AND (t.word_sort = 'relevant'::text OR jsonb_array_length(COALESCE(t.dock_words, '[]'::jsonb)) > 0) AND t.lifecycle = 'open'::text AND t.published_on >= (CURRENT_DATE - p.recent_days) AND t.published_on <= CURRENT_DATE THEN 'dock_tender_open'::text
                    WHEN t.account_id IS NOT NULL AND (t.word_sort = 'relevant'::text OR jsonb_array_length(COALESCE(t.dock_words, '[]'::jsonb)) > 0) AND (t.lifecycle = ANY (ARRAY['early'::text, 'open'::text])) AND t.deadline_at >= now() AND t.deadline_at <= (now() + make_interval(days => p.tender_days)) THEN 'dock_tender_closing'::text
                    ELSE NULL::text
                END AS priority_rule
           FROM v_tender_list t
             CROSS JOIN p
          WHERE COALESCE(t.triage_status, 'to_read'::text) <> 'dismissed'::text AND COALESCE(t.word_sort, 'relevant'::text) <> 'noise'::text AND (t.triage_status = 'watching'::text OR t.judge_score IS NULL OR t.judge_score > 1)
        ), waivers AS (
         SELECT 'waiver:'::text || w.id::text AS signal_key,
            'waiver'::text AS signal_type,
            COALESCE(w.issued_on::timestamp with time zone, w.first_seen_at) AS occurred_at,
            w.account_id,
            w.operator_name AS party_name,
            w.country AS record_country,
            w.account_id IS NOT NULL AS reviewed,
            'waiver_record'::text AS source_kind,
            NULL::uuid AS claim_id,
            w.id AS register_record_id,
            w.source_item_id,
            w.title AS quote,
            NULL::uuid AS bid_id,
            NULL::text AS bid_stage,
            COALESCE(w.title, w.reference) AS title,
            jsonb_build_object('issuedOn', w.issued_on, 'expiresOn', w.expires_on, 'register', w.register, 'reference', w.reference, 'sections', w.waiver_sections, 'url', w.url) AS detail,
                CASE
                    WHEN w.account_id IS NOT NULL AND w.issued_on >= (CURRENT_DATE - p.waiver_days) AND w.issued_on <= CURRENT_DATE THEN 'waiver_issued'::text
                    WHEN w.account_id IS NOT NULL AND w.expires_on >= CURRENT_DATE AND w.expires_on <= (CURRENT_DATE + p.waiver_days) THEN 'waiver_expiring'::text
                    ELSE NULL::text
                END AS priority_rule
           FROM v_waiver_list w
             CROSS JOIN p
          WHERE COALESCE(w.triage_status, 'to_read'::text) <> 'dismissed'::text AND COALESCE(w.word_sort, 'relevant'::text) <> 'noise'::text
        ), stages AS (
         SELECT 'change:'::text || ch.id::text AS signal_key,
            'stage_moved'::text AS signal_type,
            ch.at AS occurred_at,
            ch.account_id,
            NULL::text AS party_name,
            NULL::text AS record_country,
            true AS reviewed,
            'account_change'::text AS source_kind,
            NULL::uuid AS claim_id,
            NULL::uuid AS register_record_id,
            NULL::uuid AS source_item_id,
            NULL::text AS quote,
            NULL::uuid AS bid_id,
            NULL::text AS bid_stage,
            NULL::text AS title,
            jsonb_build_object('stageFrom', ch.from_value, 'stageTo', ch.to_value, 'changedAt', ch.at) AS detail,
                CASE
                    WHEN (ch.to_value = ANY (ARRAY['pilot'::text, 'procurement'::text, 'deployed'::text])) AND stage_rank(ch.to_value) > stage_rank(ch.from_value) AND ch.at >= (now() - make_interval(days => p.recent_days)) AND ch.at <= now() THEN 'stage_moved_up'::text
                    ELSE NULL::text
                END AS priority_rule
           FROM account_change ch
             CROSS JOIN p
          WHERE ch.field = 'dock_stage'::text
        ), expansions AS MATERIALIZED (
         SELECT 'expansion:'::text || c.id::text AS signal_key,
            'expansion'::text AS signal_type,
            COALESCE(c.event_date::timestamp with time zone, pub.first_published::timestamp with time zone, d.known_date::timestamp with time zone, c.created_at) AS occurred_at,
            prof_1.account_id,
            NULL::text AS party_name,
            NULL::text AS record_country,
            true AS reviewed,
            'claim'::text AS source_kind,
            c.id AS claim_id,
            NULL::uuid AS register_record_id,
            q.source_item_id,
            q.quote,
            NULL::uuid AS bid_id,
            NULL::text AS bid_stage,
            NULL::text AS title,
            jsonb_build_object('dockStage', prof_1.dock_stage, 'expansionStage', prof_1.dock_expansion_stage, 'djiDockVerified', prof_1.dji_dock_proven, 'gainedAt', COALESCE(c.event_date, pub.first_published), 'confidence', COALESCE(c.confidence_override, c.confidence), 'sources', ( SELECT count(DISTINCT ce2.source_item_id)::integer AS count
                   FROM claim_evidence ce2
                  WHERE ce2.claim_id = c.id AND ce2.stance = 'supports'::text)) AS detail,
                CASE
                    WHEN prof_1.dji_dock_proven AND COALESCE(c.event_date, pub.first_published) >= (CURRENT_DATE - p.recent_days) AND COALESCE(c.event_date, pub.first_published) <= CURRENT_DATE THEN 'expansion_at_dji_dock'::text
                    ELSE NULL::text
                END AS priority_rule
           FROM v_dfr_account_profile_base prof_1
             JOIN claim c ON c.id = prof_1.dock_expansion_claim_id
             JOIN v_claim_dates d ON d.claim_id = c.id
             CROSS JOIN p
             LEFT JOIN LATERAL ( SELECT min(si.publish_date) AS first_published
                   FROM claim_evidence e
                     JOIN source_item si ON si.id = e.source_item_id
                  WHERE e.claim_id = c.id AND e.stance = 'supports'::text) pub ON true
             LEFT JOIN LATERAL ( SELECT ce.quote,
                    ce.source_item_id
                   FROM claim_evidence ce
                  WHERE ce.claim_id = c.id AND ce.stance = 'supports'::text
                  ORDER BY ce.created_at
                 LIMIT 1) q ON true
        ), contacts AS (
         SELECT DISTINCT ON (ch.person_id, ch.agency_account_id) ch.person_id,
            ch.agency_account_id AS account_id,
            ch.contact_status
           FROM champion ch
          WHERE ch.contact_status = ANY (ARRAY['champion'::text, 'decision_maker'::text])
          ORDER BY ch.person_id, ch.agency_account_id, ch.contact_status
        ), people AS (
         SELECT
                CASE m.movement
                    WHEN 'joined'::text THEN 'join:'::text
                    ELSE 'leave:'::text
                END || e.id::text AS signal_key,
            'people'::text AS signal_type,
            m.moved_on::timestamp with time zone AS occurred_at,
            e.account_id,
            NULL::text AS party_name,
            NULL::text AS record_country,
            true AS reviewed,
            'employment'::text AS source_kind,
            NULL::uuid AS claim_id,
            NULL::uuid AS register_record_id,
            NULL::uuid AS source_item_id,
            NULL::text AS quote,
            NULL::uuid AS bid_id,
            NULL::text AS bid_stage,
            pe.full_name AS title,
            jsonb_build_object('movement', m.movement, 'movedOn', m.moved_on, 'contactStatus', k.contact_status, 'personId', e.person_id, 'personName', pe.full_name, 'jobTitle', e.title) AS detail,
                CASE
                    WHEN m.moved_on >= (CURRENT_DATE - p.recent_days) AND m.moved_on <= CURRENT_DATE THEN
                    CASE m.movement
                        WHEN 'joined'::text THEN 'contact_joined'::text
                        ELSE 'contact_left'::text
                    END
                    ELSE NULL::text
                END AS priority_rule
           FROM contacts k
             JOIN employment e ON e.person_id = k.person_id AND e.account_id = k.account_id
             JOIN person pe ON pe.id = e.person_id
             CROSS JOIN p
             CROSS JOIN LATERAL ( VALUES ('joined'::text,e.start_date), ('left'::text,e.end_date)) m(movement, moved_on)
          WHERE m.moved_on IS NOT NULL
        ), events AS (
         SELECT
                CASE
                    WHEN t.origin = 'meeting'::text THEN 'meeting:'::text || t.ref_id::text
                    ELSE (('event:'::text || t.ref_id::text) || ':'::text) || t.account_id::text
                END AS signal_key,
            'event'::text AS signal_type,
            max(t.occurred_at) AS occurred_at,
            t.account_id,
            NULL::text AS party_name,
            NULL::text AS record_country,
            true AS reviewed,
            min(t.kind) AS source_kind,
            NULL::uuid AS claim_id,
            NULL::uuid AS register_record_id,
            NULL::uuid AS source_item_id,
            NULL::text AS quote,
            NULL::uuid AS bid_id,
            NULL::text AS bid_stage,
            min(t.title) AS title,
            jsonb_build_object('editionId', min(COALESCE(t.detail ->> 'editionId'::text, t.ref_id::text)), 'seriesId', min(t.detail ->> 'seriesId'::text), 'roles', jsonb_agg(DISTINCT t.detail ->> 'role'::text) FILTER (WHERE (t.detail ->> 'role'::text) IS NOT NULL), 'people', jsonb_agg(DISTINCT t.detail ->> 'personName'::text) FILTER (WHERE (t.detail ->> 'personName'::text) IS NOT NULL)) AS detail,
            NULL::text AS priority_rule
           FROM v_account_timeline_live t
          WHERE t.origin = ANY (ARRAY['event'::text, 'meeting'::text])
          GROUP BY (
                CASE
                    WHEN t.origin = 'meeting'::text THEN 'meeting:'::text || t.ref_id::text
                    ELSE (('event:'::text || t.ref_id::text) || ':'::text) || t.account_id::text
                END), t.account_id
        ), alls AS (
         SELECT facts.signal_key,
            facts.signal_type,
            facts.occurred_at,
            facts.account_id,
            facts.party_name,
            facts.record_country,
            facts.reviewed,
            facts.source_kind,
            facts.claim_id,
            facts.register_record_id,
            facts.source_item_id,
            facts.quote,
            facts.bid_id,
            facts.bid_stage,
            facts.title,
            facts.detail,
            facts.priority_rule
           FROM facts
        UNION ALL
         SELECT tenders.signal_key,
            tenders.signal_type,
            tenders.occurred_at,
            tenders.account_id,
            tenders.party_name,
            tenders.record_country,
            tenders.reviewed,
            tenders.source_kind,
            tenders.claim_id,
            tenders.register_record_id,
            tenders.source_item_id,
            tenders.quote,
            tenders.bid_id,
            tenders.bid_stage,
            tenders.title,
            tenders.detail,
            tenders.priority_rule
           FROM tenders
        UNION ALL
         SELECT waivers.signal_key,
            waivers.signal_type,
            waivers.occurred_at,
            waivers.account_id,
            waivers.party_name,
            waivers.record_country,
            waivers.reviewed,
            waivers.source_kind,
            waivers.claim_id,
            waivers.register_record_id,
            waivers.source_item_id,
            waivers.quote,
            waivers.bid_id,
            waivers.bid_stage,
            waivers.title,
            waivers.detail,
            waivers.priority_rule
           FROM waivers
        UNION ALL
         SELECT stages.signal_key,
            stages.signal_type,
            stages.occurred_at,
            stages.account_id,
            stages.party_name,
            stages.record_country,
            stages.reviewed,
            stages.source_kind,
            stages.claim_id,
            stages.register_record_id,
            stages.source_item_id,
            stages.quote,
            stages.bid_id,
            stages.bid_stage,
            stages.title,
            stages.detail,
            stages.priority_rule
           FROM stages
        UNION ALL
         SELECT expansions.signal_key,
            expansions.signal_type,
            expansions.occurred_at,
            expansions.account_id,
            expansions.party_name,
            expansions.record_country,
            expansions.reviewed,
            expansions.source_kind,
            expansions.claim_id,
            expansions.register_record_id,
            expansions.source_item_id,
            expansions.quote,
            expansions.bid_id,
            expansions.bid_stage,
            expansions.title,
            expansions.detail,
            expansions.priority_rule
           FROM expansions
        UNION ALL
         SELECT people.signal_key,
            people.signal_type,
            people.occurred_at,
            people.account_id,
            people.party_name,
            people.record_country,
            people.reviewed,
            people.source_kind,
            people.claim_id,
            people.register_record_id,
            people.source_item_id,
            people.quote,
            people.bid_id,
            people.bid_stage,
            people.title,
            people.detail,
            people.priority_rule
           FROM people
        UNION ALL
         SELECT events.signal_key,
            events.signal_type,
            events.occurred_at,
            events.account_id,
            events.party_name,
            events.record_country,
            events.reviewed,
            events.source_kind,
            events.claim_id,
            events.register_record_id,
            events.source_item_id,
            events.quote,
            events.bid_id,
            events.bid_stage,
            events.title,
            events.detail,
            events.priority_rule
           FROM events
        )
 SELECT s.signal_key,
    s.signal_type,
    s.occurred_at,
    s.account_id,
    a.canonical_name AS account_name,
    s.party_name,
    COALESCE(a.country_code, upper(s.record_country)) AS country_code,
    prof.agency_type,
    s.reviewed,
        CASE
            WHEN s.reviewed THEN 'reviewed'::text
            ELSE 'pending_review'::text
        END AS review_state,
    s.source_kind,
    s.claim_id,
    s.register_record_id,
    s.source_item_id,
    s.quote,
    s.bid_id,
    s.bid_stage,
    s.title,
    s.detail,
        CASE
            WHEN s.reviewed THEN s.priority_rule
            ELSE NULL::text
        END AS priority_rule,
    s.reviewed AND s.priority_rule IS NOT NULL AS priority
   FROM alls s
     LEFT JOIN account a ON a.id = s.account_id
     LEFT JOIN account_dfr_profile prof ON prof.account_id = s.account_id
  WHERE s.account_id IS NULL OR a.merged_into_id IS NULL AND NOT (EXISTS ( SELECT 1
           FROM block_list b
          WHERE b.undone_at IS NULL AND b.target_kind = 'account'::text AND b.account_id = s.account_id AND b.strength = 'never'::text));

-- The migration role has no app permission, so the read model is rebuilt directly (refresh_read_model needs evidence.write).
refresh materialized view private.mv_account_timeline;
refresh materialized view private.mv_signal;
