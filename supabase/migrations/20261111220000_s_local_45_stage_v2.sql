-- S-local-45 (owner, 11 Nov 2026): rule 9.3 v2 — the stage only goes up; Dock stage and Drone stage; Expansion.
-- Replaces "never below live" (20261111200000). Order key = stated date, else publish date; a fact whose only date
-- is the saved day has none, and an Ended without one ends nothing (counted in stage_held_ended for a person).
-- stage (column name kept) is now the Drone stage (all stage facts); dock_stage uses facts with value.scope = 'dock'.
-- Parity: src/modules/claims/rules/stage.ts currentStage / dockStage (tests/db/s-local-45-stage-v2.test.ts).
-- The view is rebuilt from its live definition; columns are only added at the end.
create or replace view public.v_dfr_account_profile with (security_invoker = true) as
 WITH stage_claims AS (
         -- S-local-45 (rule 9.3 v2): order key = stated date, else publish date; null when only the saved day is known.
         SELECT c.id,
            c.subject_account_id,
            c.stage,
            d.known_date AS event_date,
            d.date_stated,
            d.seen_date,
            CASE WHEN d.date_stated OR d.seen_from_publish_date THEN d.known_date END AS ok,
            to_char(CASE WHEN d.date_stated OR d.seen_from_publish_date THEN d.known_date END::timestamp with time zone, 'YYYY-MM'::text) AS okm,
            CASE c.stage WHEN 'intent' THEN 1 WHEN 'pilot' THEN 2 WHEN 'procurement' THEN 3 WHEN 'deployed' THEN 4 WHEN 'expanded' THEN 5 ELSE 0 END AS height,
            COALESCE(c.value ->> 'scope'::text, 'drones'::text) = 'dock'::text AS is_dock
           FROM claim c
             JOIN v_claim_dates d ON d.claim_id = c.id
          WHERE c.claim_type = 'stage'::text AND c.program = 'dfr'::text AND c.status <> 'archived'::text AND c.subject_account_id IS NOT NULL AND COALESCE(c.confidence_override, c.confidence) = 'verified'::text
        ), scoped AS (
         -- Drone stage (all facts, dock_only = false) and Dock stage (facts about the dock, dock_only = true).
         SELECT sc.*, s.dock_only
           FROM stage_claims sc
             CROSS JOIN (VALUES (false), (true)) s(dock_only)
          WHERE NOT s.dock_only OR sc.is_dock
        ), last_ended AS (
         SELECT DISTINCT ON (x.subject_account_id, x.dock_only) x.subject_account_id, x.dock_only, x.id, x.okm, x.event_date, x.date_stated, x.seen_date
           FROM scoped x
          WHERE x.stage = 'ended'::text AND x.ok IS NOT NULL
          ORDER BY x.subject_account_id, x.dock_only, x.ok DESC, x.id
        ), held AS (
         SELECT x.subject_account_id, x.dock_only, count(*)::integer AS held_ended
           FROM scoped x
          WHERE x.stage = 'ended'::text AND x.ok IS NULL
          GROUP BY x.subject_account_id, x.dock_only
        ), cand AS (
         SELECT x.*
           FROM scoped x
             LEFT JOIN last_ended le ON le.subject_account_id = x.subject_account_id AND le.dock_only = x.dock_only
          WHERE x.stage <> 'ended'::text AND (le.id IS NULL OR (x.okm IS NOT NULL AND x.okm > le.okm))
        ), tops AS (
         SELECT x.subject_account_id, x.dock_only, max(x.height) AS top
           FROM cand x
          GROUP BY x.subject_account_id, x.dock_only
        ), top_anchor AS (
         SELECT DISTINCT ON (x.subject_account_id, x.dock_only) x.subject_account_id, x.dock_only, x.id, x.stage, x.event_date, x.date_stated, x.seen_date
           FROM cand x
             JOIN tops t ON t.subject_account_id = x.subject_account_id AND t.dock_only = x.dock_only AND t.top = x.height
          ORDER BY x.subject_account_id, x.dock_only, x.ok DESC NULLS LAST, x.id
        ), first_live AS (
         SELECT x.subject_account_id, x.dock_only, min(x.okm) AS m
           FROM cand x
             JOIN tops t ON t.subject_account_id = x.subject_account_id AND t.dock_only = x.dock_only AND t.top = x.height
          WHERE t.top >= 4
          GROUP BY x.subject_account_id, x.dock_only
        ), expansion AS (
         -- After the stage went live (Deployed / Expanded): the highest lower fact in a later month (rule 9.3 v2).
         SELECT DISTINCT ON (x.subject_account_id, x.dock_only) x.subject_account_id, x.dock_only, x.id, x.stage
           FROM cand x
             JOIN tops t ON t.subject_account_id = x.subject_account_id AND t.dock_only = x.dock_only
             JOIN first_live fl ON fl.subject_account_id = x.subject_account_id AND fl.dock_only = x.dock_only
          WHERE x.height < t.top AND x.okm IS NOT NULL AND x.okm > fl.m
          ORDER BY x.subject_account_id, x.dock_only, x.height DESC, x.ok DESC, x.id
        ), stage_result AS (
         SELECT g.subject_account_id, g.dock_only,
            COALESCE(ta.id, le.id) AS anchor_claim_id,
            COALESCE(ta.stage, CASE WHEN le.id IS NOT NULL THEN 'ended'::text END) AS stage,
            COALESCE(ta.event_date, le.event_date) AS event_date,
            CASE WHEN ta.id IS NOT NULL THEN ta.date_stated ELSE le.date_stated END AS date_stated,
            CASE WHEN ta.id IS NOT NULL THEN ta.seen_date ELSE le.seen_date END AS seen_date,
            ex.stage AS expansion_stage,
            ex.id AS expansion_claim_id,
            COALESCE(h.held_ended, 0) AS held_ended
           FROM (SELECT DISTINCT scoped.subject_account_id, scoped.dock_only FROM scoped) g
             LEFT JOIN top_anchor ta ON ta.subject_account_id = g.subject_account_id AND ta.dock_only = g.dock_only
             LEFT JOIN last_ended le ON le.subject_account_id = g.subject_account_id AND le.dock_only = g.dock_only
             LEFT JOIN expansion ex ON ex.subject_account_id = g.subject_account_id AND ex.dock_only = g.dock_only
             LEFT JOIN held h ON h.subject_account_id = g.subject_account_id AND h.dock_only = g.dock_only
        ), anchor AS (
         SELECT * FROM stage_result WHERE NOT dock_only
        ), dock_anchor AS (
         SELECT * FROM stage_result WHERE dock_only
        ), anchor_evidence AS (
         SELECT e.claim_id,
            max(COALESCE(si.publish_date, si.fetched_at::date)) AS latest
           FROM claim_evidence e
             JOIN source_item si ON si.id = e.source_item_id
          GROUP BY e.claim_id
        ), claims_per_account AS (
         SELECT c.subject_account_id,
            count(*) AS claim_count,
            max(c.created_at) AS last_claim_at
           FROM claim c
          WHERE c.subject_account_id IS NOT NULL AND c.status <> 'archived'::text
          GROUP BY c.subject_account_id
        ), alias_counts AS (
         SELECT al.account_id,
            count(*) AS alias_count
           FROM account_alias al
          GROUP BY al.account_id
        ), champion_counts AS (
         SELECT ch.agency_account_id,
            count(*) AS candidate_count
           FROM champion ch
          WHERE ch.contact_status = ANY (ARRAY['champion'::text, 'decision_maker'::text])
          GROUP BY ch.agency_account_id
        ), open_answers AS (
         SELECT r.account_id,
            count(*) AS open_answers
           FROM research_answer r
          WHERE r.status = 'proposed'::text AND r.account_id IS NOT NULL
          GROUP BY r.account_id
        ), units AS (
         SELECT c.parent_account_id AS account_id,
            count(*)::integer AS child_count,
            count(*) FILTER (WHERE COALESCE(ua.open_answers, 0::bigint) > 0)::integer AS children_pending,
            count(*) FILTER (WHERE (EXISTS ( SELECT 1
                   FROM claim dc
                  WHERE dc.claim_type = 'dock_deployment'::text AND dc.status <> 'archived'::text AND dc.subject_account_id = c.id AND COALESCE(dc.confidence_override, dc.confidence) = 'verified'::text AND lower(btrim(COALESCE(dc.value ->> 'vendor'::text, ''::text))) ~~ 'dji%'::text)))::integer AS children_dji,
            min(COALESCE(up.fit_override, up.tier)) AS children_best_tier
           FROM account c
             LEFT JOIN open_answers ua ON ua.account_id = c.id
             LEFT JOIN account_dfr_profile up ON up.account_id = c.id
          WHERE c.parent_account_id IS NOT NULL AND c.merged_into_id IS NULL
          GROUP BY c.parent_account_id
        ), warm AS (
         SELECT DISTINCT ON (w_1.target_account_id) w_1.target_account_id,
            w_1.strength
           FROM warm_path w_1
          WHERE w_1.status = 'suggested'::text
          ORDER BY w_1.target_account_id, (array_position(ARRAY['strong'::text, 'medium'::text, 'weak'::text, 'nearby'::text], w_1.strength))
        ), recheck AS (
         SELECT make_interval(months => rule_param_int('recheck'::text, 'stageMonths'::text, 12)) AS stage_window
        )
 SELECT a.id AS account_id,
    a.canonical_name,
    a.native_name,
    a.kind,
    a.country_code,
    a.region,
    a.domain,
    a.parent_account_id,
    a.owner_user_id,
    p.agency_type,
    p.size_band,
    COALESCE(p.fit_override, p.tier) AS tier,
    p.tier AS computed_tier,
    p.fit_override,
    p.score,
    an.stage,
    an.anchor_claim_id,
    an.event_date AS stage_event_date,
    COALESCE(an.date_stated, false) AS stage_date_stated,
    an.seen_date AS stage_seen_date,
    an.stage = 'deployed'::text AND (ae.latest IS NULL OR ae.latest < (CURRENT_DATE - rc.stage_window)::date) AS stage_stale,
    COALESCE(cpa.claim_count, 0::bigint) AS claim_count,
    cpa.last_claim_at,
    COALESCE(ac.alias_count, 0::bigint) AS alias_count,
    COALESCE(cc.candidate_count, 0::bigint)::integer AS candidate_count,
    p.score_breakdown,
    p.scuba_manual,
    p.path_in,
    p.next_step,
    p.scored_at,
    ( SELECT b.strength
           FROM block_list b
          WHERE b.undone_at IS NULL AND b.target_kind = 'account'::text AND b.account_id = a.id
         LIMIT 1) AS block_strength,
    a.research_status,
    a.researched_at,
    w.strength AS warm_path_strength,
        CASE
            WHEN p.path_in IS NOT NULL THEN 'set'::text
            WHEN w.strength = ANY (ARRAY['strong'::text, 'medium'::text, 'weak'::text]) THEN 'warm'::text
            WHEN w.strength = 'nearby'::text THEN 'nearby'::text
            ELSE NULL::text
        END AS way_in,
    crm.systems AS crm_systems,
    a.created_at,
    (EXISTS ( SELECT 1
           FROM claim dc
          WHERE dc.claim_type = 'dock_deployment'::text AND dc.status <> 'archived'::text AND dc.subject_account_id = a.id AND COALESCE(dc.confidence_override, dc.confidence) = 'verified'::text AND lower(btrim(COALESCE(dc.value ->> 'vendor'::text, ''::text))) ~~ 'dji%'::text)) AS dji_dock_proven,
    COALESCE(oa.open_answers, 0::bigint)::integer AS open_answers,
    COALESCE(un.child_count, 0) AS child_count,
    COALESCE(un.children_pending, 0) AS children_pending,
    COALESCE(un.children_dji, 0) AS children_dji,
    un.children_best_tier,
    a.parent_account_id IS NOT NULL AND (EXISTS ( SELECT 1
           FROM claim pc
          WHERE pc.claim_type = 'dock_deployment'::text AND pc.status <> 'archived'::text AND pc.subject_account_id = a.parent_account_id AND COALESCE(pc.confidence_override, pc.confidence) = 'verified'::text AND lower(btrim(COALESCE(pc.value ->> 'vendor'::text, ''::text))) ~~ 'dji%'::text)) AS parent_dji_dock_proven,
    da.stage AS dock_stage,
    da.anchor_claim_id AS dock_stage_anchor_claim_id,
    da.event_date AS dock_stage_event_date,
    an.expansion_stage,
    an.expansion_claim_id,
    da.expansion_stage AS dock_expansion_stage,
    da.expansion_claim_id AS dock_expansion_claim_id,
    COALESCE(an.held_ended, 0) AS stage_held_ended
   FROM account a
     CROSS JOIN recheck rc
     LEFT JOIN account_dfr_profile p ON p.account_id = a.id
     LEFT JOIN anchor an ON an.subject_account_id = a.id
     LEFT JOIN dock_anchor da ON da.subject_account_id = a.id
     LEFT JOIN anchor_evidence ae ON ae.claim_id = an.anchor_claim_id
     LEFT JOIN claims_per_account cpa ON cpa.subject_account_id = a.id
     LEFT JOIN alias_counts ac ON ac.account_id = a.id
     LEFT JOIN champion_counts cc ON cc.agency_account_id = a.id
     LEFT JOIN warm w ON w.target_account_id = a.id
     LEFT JOIN v_account_crm crm ON crm.account_id = a.id
     LEFT JOIN open_answers oa ON oa.account_id = a.id
     LEFT JOIN units un ON un.account_id = a.id
  WHERE a.merged_into_id IS NULL;

-- account_change / account_derived_snapshot: field dock_stage (S-local-45). "Stage moved" signals read it.
alter table public.account_change drop constraint account_change_field_check;
alter table public.account_change add constraint account_change_field_check
  check (field in ('tier', 'stage', 'dock_stage', 'dock_evidence', 'priority'));
alter table public.account_derived_snapshot drop constraint account_derived_snapshot_field_check;
alter table public.account_derived_snapshot add constraint account_derived_snapshot_field_check
  check (field in ('tier', 'stage', 'dock_stage', 'dock_evidence', 'priority'));

CREATE OR REPLACE FUNCTION public.detect_account_changes(p_run_id uuid, p_priority jsonb DEFAULT '{}'::jsonb)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_changes integer;
begin
  if not public.is_service_role() then
    perform public.require_permission('collector.manage');
  end if;
  if p_priority is null or jsonb_typeof(p_priority) <> 'object' then
    raise exception 'priority must be an object' using errcode = '22023';
  end if;

  create temp table _cur on commit drop as
  with base as (
    -- Tier, Drone stage and Dock stage (S-local-45) exactly as the account screens show them (v_dfr_account_profile, rule 9.3).
    select prof.account_id,
           prof.tier::text as tier,
           prof.stage,
           prof.dock_stage,
           dock.evidence as dock_evidence,
           coalesce(p_priority ->> prof.account_id::text, 'low') as priority
      from public.v_dfr_account_profile prof
      left join lateral (
        select coalesce(c.confidence_override, c.confidence) as evidence from public.claim c
         where c.subject_account_id = prof.account_id and c.claim_type = 'dock_deployment' and c.status <> 'archived'
           and lower(btrim(coalesce(c.value ->> 'vendor', ''))) like 'dji%'
         order by case coalesce(c.confidence_override, c.confidence)
                    when 'verified' then 1 when 'likely' then 2 when 'single_weak_source' then 3 else 4 end
         limit 1
      ) dock on true
  )
  select b.account_id, f.field, f.value
    from base b
   cross join lateral (values ('tier', b.tier), ('stage', b.stage), ('dock_stage', b.dock_stage), ('dock_evidence', b.dock_evidence), ('priority', b.priority)) f(field, value);

  insert into public.account_change (account_id, field, from_value, to_value, source, job_run_id)
  select c.account_id, c.field, s.value, c.value, 'job', p_run_id
    from pg_temp._cur c
    join public.account_derived_snapshot s on s.account_id = c.account_id and s.field = c.field
   where s.value is distinct from c.value;
  get diagnostics v_changes = row_count;

  update public.account_derived_snapshot s
     set value = c.value, updated_at = now()
    from pg_temp._cur c
   where s.account_id = c.account_id and s.field = c.field and s.value is distinct from c.value;

  -- First sight of an account: record the baseline, no change row.
  insert into public.account_derived_snapshot (account_id, field, value)
  select c.account_id, c.field, c.value from pg_temp._cur c
  on conflict (account_id, field) do nothing;

  return v_changes;
end;
$function$;

-- The rule changed, not the accounts: move the Drone stage baseline to the new values without change rows.
update public.account_derived_snapshot s
   set value = prof.stage, updated_at = now()
  from public.v_dfr_account_profile prof
 where s.account_id = prof.account_id and s.field = 'stage' and s.value is distinct from prof.stage;

-- v_signal: "stage moved" from the Dock stage; new type 'expansion' (Priority: expansion_at_dji_dock, rule 9.15).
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
        ), expansions AS (
         -- S-local-45: a plan, tender or contract for more after the Dock stage went live (rule 9.3 v2).
         SELECT 'expansion:'::text || c.id::text AS signal_key,
            'expansion'::text AS signal_type,
            COALESCE(d.known_date::timestamp with time zone, c.created_at) AS occurred_at,
            prof.account_id,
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
            jsonb_build_object('dockStage', prof.dock_stage, 'expansionStage', prof.dock_expansion_stage, 'djiDockVerified', prof.dji_dock_proven, 'gainedAt', c.created_at) AS detail,
                CASE
                    WHEN prof.dji_dock_proven AND c.created_at >= (now() - make_interval(days => p.recent_days)) THEN 'expansion_at_dji_dock'::text
                    ELSE NULL::text
                END AS priority_rule
           FROM v_dfr_account_profile prof
             JOIN claim c ON c.id = prof.dock_expansion_claim_id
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
     LEFT JOIN account_dfr_profile prof ON prof.account_id = s.account_id;
comment on view public.v_signal is 'S-local-35 + S-local-45, rule 9.15: one row per signal (facts, tender and waiver records, Dock stage moves, Expansion after the Dock stage went live, Champion/Decision maker moves, events). Pending review rows are never Priority. Parity with recommendations/rules/signal-priority.ts.';
