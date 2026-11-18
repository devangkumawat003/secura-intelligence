-- Rule 9.3 amendment (owner decision, 11 Nov 2026): "never below live".
-- The current stage is still the most recent Confirmed stage claim, except that once a live stage
-- (Deployed or Expanded) is Confirmed, a later Intent, Pilot or Procurement claim (plans or tenders for more)
-- does not lower it, and a later Deployed does not undo Expanded. Only a newer Ended does; a live claim after
-- that Ended starts again. Parity: src/modules/claims/rules/stage.ts currentStage (stage.test.ts).
-- Only the "anchor" CTE changes; every column of the view is unchanged.
create or replace view public.v_dfr_account_profile with (security_invoker = true) as
 WITH stage_claims AS (
         SELECT c.id,
            c.subject_account_id,
            c.stage,
            d.known_date AS event_date,
            d.date_stated,
            d.seen_date,
            to_char(d.known_date::timestamp with time zone, 'YYYY-MM'::text) AS ym,
            array_position(ARRAY['ended'::text, 'expanded'::text, 'deployed'::text, 'procurement'::text, 'pilot'::text, 'intent'::text], c.stage) AS ladder
           FROM claim c
             JOIN v_claim_dates d ON d.claim_id = c.id
          WHERE c.claim_type = 'stage'::text AND c.program = 'dfr'::text AND c.status <> 'archived'::text AND d.known_date IS NOT NULL AND c.subject_account_id IS NOT NULL AND COALESCE(c.confidence_override, c.confidence) = 'verified'::text
        ), anchor AS (
         SELECT DISTINCT ON (x.subject_account_id) x.subject_account_id,
            x.id AS anchor_claim_id,
            x.stage,
            x.event_date,
            x.date_stated,
            x.seen_date
           FROM ( SELECT sc.*,
                    -- Never below live (rule 9.3, owner 11 Nov 2026): the newest claim wins as before, except that a
                    -- live claim (expanded > deployed) newer than the newest Ended outranks a later intent/pilot/procurement.
                    CASE
                        WHEN sc.stage = 'ended'::text AND sc.ym = n.newest_ym AND n.newest_ended THEN 0
                        WHEN sc.stage = 'expanded'::text AND (le.ended_key IS NULL OR sc.ym > le.ended_key) THEN 1
                        WHEN sc.stage = 'deployed'::text AND (le.ended_key IS NULL OR sc.ym > le.ended_key) THEN 2
                        ELSE 3
                    END AS live_rank
                   FROM stage_claims sc
                     LEFT JOIN LATERAL ( SELECT max(e.ym) AS ended_key
                           FROM stage_claims e
                          WHERE e.subject_account_id = sc.subject_account_id AND e.stage = 'ended'::text) le ON true
                     LEFT JOIN LATERAL ( SELECT f.ym AS newest_ym, f.stage = 'ended'::text AS newest_ended
                           FROM stage_claims f
                          WHERE f.subject_account_id = sc.subject_account_id
                          ORDER BY f.ym DESC, f.ladder, f.event_date DESC
                         LIMIT 1) n ON true) x
          ORDER BY x.subject_account_id, x.live_rank, x.ym DESC, x.ladder, x.event_date DESC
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
          WHERE pc.claim_type = 'dock_deployment'::text AND pc.status <> 'archived'::text AND pc.subject_account_id = a.parent_account_id AND COALESCE(pc.confidence_override, pc.confidence) = 'verified'::text AND lower(btrim(COALESCE(pc.value ->> 'vendor'::text, ''::text))) ~~ 'dji%'::text)) AS parent_dji_dock_proven
   FROM account a
     CROSS JOIN recheck rc
     LEFT JOIN account_dfr_profile p ON p.account_id = a.id
     LEFT JOIN anchor an ON an.subject_account_id = a.id
     LEFT JOIN anchor_evidence ae ON ae.claim_id = an.anchor_claim_id
     LEFT JOIN claims_per_account cpa ON cpa.subject_account_id = a.id
     LEFT JOIN alias_counts ac ON ac.account_id = a.id
     LEFT JOIN champion_counts cc ON cc.agency_account_id = a.id
     LEFT JOIN warm w ON w.target_account_id = a.id
     LEFT JOIN v_account_crm crm ON crm.account_id = a.id
     LEFT JOIN open_answers oa ON oa.account_id = a.id
     LEFT JOIN units un ON un.account_id = a.id
  WHERE a.merged_into_id IS NULL;
