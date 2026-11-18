-- QA 11 Nov 2026: v_signal kept showing rows other screens hide.
--  * Tender rows: the same low-relevance cut as the Tenders page (judge_score <= 1 hides a notice unless a person
--    kept it with Save for later, tenders/server/queries.ts LOW_RELEVANCE_MAX).
--  * Accounts merged into another, or blocked with Never (owner decision 6), no longer produce signals.
--  CRM hide-by-default (S-local-15) is applied in recommendations/server/signals.ts, as on the Accounts list.
create or replace view public.v_signal with (security_invoker = true) as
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
            jsonb_build_object('claimType', t.kind, 'confidence', t.status, 'vendor', c.value ->> 'vendor'::text, 'vendorDji', lower(btrim(COALESCE(c.value ->> 'vendor'::text, ''::text))) ~~ 'dji%'::text, 'value', c.value, 'stage', c.stage, 'gainedAt', c.created_at, 'sources', COALESCE(ev.n, 0)) AS detail,
                CASE
                    WHEN t.kind = 'dock_deployment'::text AND t.status = 'verified'::text AND lower(btrim(COALESCE(c.value ->> 'vendor'::text, ''::text))) ~~ 'dji%'::text AND c.created_at >= (now() - make_interval(days => p.recent_days)) THEN 'new_verified_dji_dock'::text
                    ELSE NULL::text
                END AS priority_rule
           FROM v_account_timeline t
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
            jsonb_build_object('lifecycle', t.lifecycle, 'openedOn', COALESCE(t.published_on, t.first_seen_at::date), 'deadlineAt', t.deadline_at, 'mentionsDrones', t.word_sort = 'relevant'::text OR jsonb_array_length(COALESCE(t.dock_words, '[]'::jsonb)) > 0, 'register', t.register, 'reference', t.reference, 'noticeType', t.notice_type, 'amount', t.amount, 'currency', t.currency, 'suppliers', t.supplier_names, 'url', t.url) AS detail,
                CASE
                    WHEN t.account_id IS NOT NULL AND (t.word_sort = 'relevant'::text OR jsonb_array_length(COALESCE(t.dock_words, '[]'::jsonb)) > 0) AND t.lifecycle = 'open'::text AND COALESCE(t.published_on, t.first_seen_at::date) >= (CURRENT_DATE - p.recent_days) THEN 'dock_tender_open'::text
                    WHEN t.account_id IS NOT NULL AND (t.word_sort = 'relevant'::text OR jsonb_array_length(COALESCE(t.dock_words, '[]'::jsonb)) > 0) AND (t.lifecycle = ANY (ARRAY['early'::text, 'open'::text])) AND t.deadline_at >= now() AND t.deadline_at <= (now() + make_interval(days => p.tender_days)) THEN 'dock_tender_closing'::text
                    ELSE NULL::text
                END AS priority_rule
           FROM v_tender_list t
             CROSS JOIN p
          WHERE COALESCE(t.triage_status, 'to_read'::text) <> 'dismissed'::text AND COALESCE(t.word_sort, 'relevant'::text) <> 'noise'::text
            AND (t.triage_status = 'watching'::text OR t.judge_score IS NULL OR t.judge_score > 1)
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
                    WHEN w.account_id IS NOT NULL AND w.issued_on >= (CURRENT_DATE - p.waiver_days) THEN 'waiver_issued'::text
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
                    WHEN (ch.to_value = ANY (ARRAY['pilot'::text, 'procurement'::text, 'deployed'::text])) AND stage_rank(ch.to_value) > stage_rank(ch.from_value) AND ch.at >= (now() - make_interval(days => p.recent_days)) THEN 'stage_moved_up'::text
                    ELSE NULL::text
                END AS priority_rule
           FROM account_change ch
             CROSS JOIN p
          WHERE ch.field = 'dock_stage'::text
        ), expansions AS MATERIALIZED (
         SELECT 'expansion:'::text || c.id::text AS signal_key,
            'expansion'::text AS signal_type,
            COALESCE(d.known_date::timestamp with time zone, c.created_at) AS occurred_at,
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
            jsonb_build_object('dockStage', prof_1.dock_stage, 'expansionStage', prof_1.dock_expansion_stage, 'djiDockVerified', prof_1.dji_dock_proven, 'gainedAt', c.created_at, 'confidence', COALESCE(c.confidence_override, c.confidence), 'sources', ( SELECT count(DISTINCT ce2.source_item_id)::integer AS count
                   FROM claim_evidence ce2
                  WHERE ce2.claim_id = c.id AND ce2.stance = 'supports'::text)) AS detail,
                CASE
                    WHEN prof_1.dji_dock_proven AND c.created_at >= (now() - make_interval(days => p.recent_days)) THEN 'expansion_at_dji_dock'::text
                    ELSE NULL::text
                END AS priority_rule
           FROM v_dfr_account_profile prof_1
             JOIN claim c ON c.id = prof_1.dock_expansion_claim_id
             JOIN v_claim_dates d ON d.claim_id = c.id
             CROSS JOIN p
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
           FROM v_account_timeline t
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
  WHERE s.account_id IS NULL OR (a.merged_into_id IS NULL AND NOT EXISTS (
          SELECT 1 FROM block_list b
           WHERE b.undone_at IS NULL AND b.target_kind = 'account'::text AND b.account_id = s.account_id AND b.strength = 'never'::text));
comment on view public.v_signal is 'S-local-35 + S-local-45, rule 9.15: one row per signal (facts, tender and waiver records, Dock stage moves, Expansion after the Dock stage went live, Champion/Decision maker moves, events). Pending review rows are never Priority. Parity with recommendations/rules/signal-priority.ts.';

-- QA 11 Nov 2026: a fact's "seen" date prefers a page with a publish date. Before, a page saved early with no
-- publish date could win, and its save date was shown as when the fact was seen (CLAUDE.md: publish date, else
-- save date only when no page has one).
create or replace view public.v_claim_dates
with (security_invoker = true) as
select c.id as claim_id,
       c.event_date,
       c.date_precision,
       c.date_quote,
       c.date_source_item_id,
       c.event_date is not null as date_stated,
       s.seen_date,
       s.seen_from_publish_date,
       coalesce(c.event_date, s.seen_date) as known_date
from public.claim c
left join lateral (
  select coalesce(si.publish_date, si.fetched_at::date) as seen_date,
         si.publish_date is not null as seen_from_publish_date
  from public.claim_evidence e
  join public.source_item si on si.id = e.source_item_id
  where e.claim_id = c.id and e.stance = 'supports'
  order by (si.publish_date is null), coalesce(si.publish_date, si.fetched_at::date) asc
  limit 1
) s on true;
