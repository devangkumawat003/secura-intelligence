-- S-local-107: every account is tagged DFR or SSP (owner, 20 Nov 2026).
--
-- Owner: "we now add these companies in our app and tag these accounts SSP, and the other accounts which we already
-- have, agencies, are tagged DFR … so SSP stays different and is not merged in the same lists and screens as the DFR
-- people". Pages get All | DFR | SSP tabs (?seg=), like Events (owner: "have All on all pages also").
--
--   1. account.segment ('dfr' | 'ssp'; null for the partner kinds vendor / si / dsp / other, which are not tracked).
--   2. The rule (one definition; TS twin accounts/rules/segment.ts, parity-tested):
--        agency → dfr; enterprise (a private security company, decision 27) → ssp;
--        parent_body → ssp when it has an enterprise child (a security group such as Securitas AB), else dfr.
--      Kept by triggers; a person's choice wins (set_account_segment locks the field, precedence ladder 2).
--   3. Backfill with the same rule (updated_at left alone).
--   4. Views gain `segment` (appended, every other column unchanged): v_dfr_account_profile, v_signal (a signal with no
--      account, e.g. a public tender, counts as dfr), v_lead_standing, v_lead_board, v_contact_list; v_country_market
--      gains dfr_* and ssp_* counts; v_event_series_segments reads account.segment instead of its own CASE (S-local-106).
--   5. The list-count RPCs take p_segment (null = All): account_view_counts, contact_list_summary, signals_by_day.

-- 1. The column ---------------------------------------------------------------------------------------------------
alter table public.account add column if not exists segment text
  check (segment is null or segment in ('dfr', 'ssp'));
comment on column public.account.segment is
  'S-local-107: dfr (public-safety agency) | ssp (private security company) | null (partner kinds). Set by rule unless a person set it (locked_fields has segment).';
create index if not exists account_segment_idx on public.account (segment) where merged_into_id is null;

-- 2. The rule -------------------------------------------------------------------------------------------------------
create or replace function private.account_segment_for(p_kind text, p_account_id uuid)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select case
    when p_kind = 'enterprise' then 'ssp'
    when p_kind = 'agency' then 'dfr'
    when p_kind = 'parent_body' then
      case when exists (select 1 from public.account c
                         where c.parent_account_id = p_account_id and c.merged_into_id is null and c.kind = 'enterprise')
           then 'ssp' else 'dfr' end
    else null
  end;
$$;
revoke execute on function private.account_segment_for(text, uuid) from public, anon, authenticated;
comment on function private.account_segment_for(text, uuid) is
  'S-local-107: the DFR / SSP rule (TS twin src/modules/accounts/rules/segment.ts).';

-- The account's own segment, on insert and on a change of kind (unless set by hand).
create or replace function private.account_segment_own()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not ('segment' = any (coalesce(new.locked_fields, '{}'::text[]))) then
    new.segment := private.account_segment_for(new.kind, new.id);
  end if;
  return new;
end;
$$;
drop trigger if exists account_segment_own on public.account;
create trigger account_segment_own before insert or update of kind on public.account
  for each row execute function private.account_segment_own();

-- A group's segment follows its children: re-check the old and new parent when a child is added, moved, re-kinded or merged.
create or replace function private.account_segment_parents()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_parent uuid;
begin
  foreach v_parent in array array_remove(array[new.parent_account_id, case when tg_op = 'UPDATE' then old.parent_account_id end], null) loop
    update public.account p
       set segment = private.account_segment_for(p.kind, p.id)
     where p.id = v_parent
       and p.kind = 'parent_body'
       and not ('segment' = any (p.locked_fields))
       and p.segment is distinct from private.account_segment_for(p.kind, p.id);
  end loop;
  return null;
end;
$$;
drop trigger if exists account_segment_parents on public.account;
create trigger account_segment_parents after insert or update of parent_account_id, kind, merged_into_id on public.account
  for each row execute function private.account_segment_parents();

-- A person sets the segment by hand (locks it), or gives it back to the rule with null.
create or replace function public.set_account_segment(p_account_id uuid, p_segment text, p_reason text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_old text;
  v_kind text;
  v_new text;
begin
  perform public.require_permission('record.merge');
  if public.is_auto_accept_user() then
    raise exception 'Only a person can set DFR or SSP by hand' using errcode = '42501';
  end if;
  if p_segment is not null and p_segment not in ('dfr', 'ssp') then
    raise exception 'Choose DFR or SSP' using errcode = '22023', hint = 'segment';
  end if;
  if p_reason is null or length(btrim(p_reason)) < 3 then
    raise exception 'Give a reason' using errcode = '22023', hint = 'reason';
  end if;
  select segment, kind into v_old, v_kind from public.account where id = p_account_id and merged_into_id is null for update;
  if not found then
    raise exception 'Account not found' using errcode = 'P0002';
  end if;
  if v_kind not in ('agency', 'parent_body', 'enterprise') then
    raise exception 'Only an agency, parent body or company account is DFR or SSP' using errcode = 'P0001', hint = 'kind';
  end if;
  if p_segment is null then
    v_new := private.account_segment_for(v_kind, p_account_id);
    update public.account
       set locked_fields = array_remove(locked_fields, 'segment'), segment = v_new
     where id = p_account_id;
  else
    v_new := p_segment;
    update public.account
       set segment = v_new,
           locked_fields = case when 'segment' = any (locked_fields) then locked_fields else array_append(locked_fields, 'segment') end
     where id = p_account_id;
  end if;
  perform public.write_audit('account', p_account_id, 'segment', to_jsonb(v_old), to_jsonb(v_new), 'ui', btrim(p_reason), null);
  return jsonb_build_object('segment', v_new, 'set_by_hand', p_segment is not null, 'changed', v_old is distinct from v_new);
end;
$$;
revoke execute on function public.set_account_segment(uuid, text, text) from public, anon;
grant execute on function public.set_account_segment(uuid, text, text) to authenticated;
comment on function public.set_account_segment(uuid, text, text) is
  'S-local-107: a person tags an account DFR or SSP by hand (locks segment) or gives it back to the rule (null); record.merge, reason, audited.';

-- 3. Backfill (updated_at is not touched: nothing about the account itself changed) ---------------------------------
alter table public.account disable trigger account_set_updated_at;
update public.account set segment = private.account_segment_for(kind, id)
 where kind <> 'parent_body' and segment is distinct from private.account_segment_for(kind, id);
update public.account set segment = private.account_segment_for(kind, id)
 where kind = 'parent_body' and segment is distinct from private.account_segment_for(kind, id);
alter table public.account enable trigger account_set_updated_at;

do $$
declare r record;
begin
  for r in select kind, segment, count(*) as n from public.account where merged_into_id is null group by 1, 2 order by 1, 2 loop
    raise notice 'S-local-107 backfill: kind % segment % → %', r.kind, coalesce(r.segment, 'null'), r.n;
  end loop;
end $$;

-- 4. Views gain `segment` (definitions copied from the live database, 20 Nov 2026; only `segment` is new) ----------
create or replace view public.v_dfr_account_profile with (security_invoker = true) as
 SELECT account_id,
    canonical_name,
    native_name,
    kind,
    country_code,
    region,
    domain,
    parent_account_id,
    owner_user_id,
    agency_type,
    size_band,
    tier,
    computed_tier,
    fit_override,
    score,
    stage,
    anchor_claim_id,
    stage_event_date,
    stage_date_stated,
    stage_seen_date,
    stage_stale,
    claim_count,
    last_claim_at,
    alias_count,
    candidate_count,
    score_breakdown,
    scuba_manual,
    path_in,
    next_step,
    scored_at,
    block_strength,
    research_status,
    researched_at,
    warm_path_strength,
    way_in,
    crm_systems,
    created_at,
    dji_dock_proven,
    open_answers,
    child_count,
    children_pending,
    children_dji,
    children_best_tier,
    parent_dji_dock_proven,
    dock_stage,
    dock_stage_anchor_claim_id,
    dock_stage_event_date,
    expansion_stage,
    expansion_claim_id,
    dock_expansion_stage,
    dock_expansion_claim_id,
    stage_held_ended,
    fit_score,
    intent_score,
    has_dock,
    ( SELECT a.segment FROM account a WHERE a.id = m.account_id) AS segment
   FROM private.mv_dfr_account_profile m
  WHERE ( SELECT authorize('evidence.write'::text) AS authorize) OR ( SELECT is_service_role() AS is_service_role);

create or replace view public.v_signal with (security_invoker = true) as
 SELECT signal_key,
    signal_type,
    occurred_at,
    account_id,
    account_name,
    party_name,
    country_code,
    agency_type,
    reviewed,
    review_state,
    source_kind,
    claim_id,
    register_record_id,
    source_item_id,
    quote,
    bid_id,
    bid_stage,
    title,
    detail,
    priority_rule,
    priority,
    COALESCE(( SELECT a.segment FROM account a WHERE a.id = m.account_id), 'dfr'::text) AS segment
   FROM private.mv_signal m
  WHERE ( SELECT authorize('evidence.write'::text) AS authorize) OR ( SELECT is_service_role() AS is_service_role);

create or replace view public.v_lead_standing with (security_invoker = true) as
 WITH latest_lead AS (
         SELECT DISTINCT ON (l.account_id) l.account_id,
            l.id AS lead_id,
            l.status AS lead_status,
            l.disqualify_reason,
            l.qualified_at,
            l.disqualified_at,
            l.champion_id AS lead_champion_id,
            l.first_signal_claim_id
           FROM lead l
          WHERE l.program = 'dfr'::text AND NOT (l.status = 'disqualified'::text AND l.disqualify_undone_at IS NOT NULL)
          ORDER BY l.account_id, (l.status <> 'disqualified'::text) DESC, l.qualified_at DESC
        ), scored AS (
         SELECT p.account_id,
            COALESCE(p.fit_override, p.tier)::integer AS tier
           FROM account_dfr_profile p
        ), base AS (
         SELECT a_1.id AS account_id
           FROM account a_1
          WHERE a_1.merged_into_id IS NULL AND ((a_1.id IN ( SELECT scored.account_id
                   FROM scored
                  WHERE scored.tier = ANY (ARRAY[1, 2]))) OR (a_1.id IN ( SELECT latest_lead.account_id
                   FROM latest_lead)) OR (a_1.id IN ( SELECT c.subject_account_id
                   FROM claim c
                  WHERE c.claim_type = 'dock_deployment'::text AND c.status <> 'archived'::text AND COALESCE(c.confidence_override, c.confidence) = 'verified'::text AND lower(split_part(TRIM(BOTH FROM c.value ->> 'vendor'::text), ' '::text, 1)) = 'dji'::text)) OR (a_1.id IN ( SELECT ch.agency_account_id
                   FROM champion ch
                  WHERE ch.contact_status = ANY (ARRAY['champion'::text, 'decision_maker'::text]))))
        ), dock_checked AS (
         SELECT c.subject_account_id AS account_id,
            c.id AS dock_claim_id,
            lead_dock_problem(c.id) AS problem,
            COALESCE(( SELECT max(si.publish_date) AS max
                   FROM claim_evidence ce
                     JOIN source_item si ON si.id = ce.source_item_id
                  WHERE ce.claim_id = c.id AND ce.stance = 'supports'::text), c.event_date) AS proof_date
           FROM claim c
          WHERE c.claim_type = 'dock_deployment'::text AND c.status <> 'archived'::text AND COALESCE(c.confidence_override, c.confidence) = 'verified'::text AND lower(split_part(TRIM(BOTH FROM c.value ->> 'vendor'::text), ' '::text, 1)) = 'dji'::text AND (c.subject_account_id IN ( SELECT base.account_id
                   FROM base))
        ), dock AS (
         SELECT DISTINCT ON (x.account_id) x.account_id,
            x.dock_claim_id,
            x.problem
           FROM dock_checked x
          ORDER BY x.account_id, (
                CASE
                    WHEN x.problem IS NULL THEN 0
                    WHEN x.problem = 'dji_dock_too_old'::text THEN 1
                    ELSE 2
                END), x.proof_date DESC NULLS LAST, x.dock_claim_id
        ), supp_account AS (
         SELECT DISTINCT s.account_id
           FROM v_suppression_effective s
          WHERE s.account_id IS NOT NULL
        ), approachable AS (
         SELECT ch.agency_account_id AS account_id,
            count(*)::integer AS n
           FROM champion ch
             JOIN person pe ON pe.id = ch.person_id AND pe.merged_into_id IS NULL
             LEFT JOIN employment e1 ON e1.id = ch.employment_id
             LEFT JOIN LATERAL ( SELECT e.id,
                    e.last_verified_at,
                    e.end_date
                   FROM employment e
                  WHERE e.person_id = ch.person_id AND e.account_id = ch.agency_account_id
                  ORDER BY e.end_date NULLS FIRST, e.start_date DESC NULLS LAST
                 LIMIT 1) e2 ON e1.id IS NULL
          WHERE (ch.agency_account_id IN ( SELECT base.account_id
                   FROM base)) AND (ch.contact_status = ANY (ARRAY['champion'::text, 'decision_maker'::text])) AND NOT (ch.agency_account_id IN ( SELECT supp_account.account_id
                   FROM supp_account)) AND NOT (EXISTS ( SELECT 1
                   FROM person_email m
                     JOIN v_suppression_effective s ON s.email = lower(m.email)
                  WHERE m.person_id = ch.person_id)) AND COALESCE(e1.id, e2.id) IS NOT NULL AND (COALESCE(e1.end_date, e2.end_date) IS NULL OR COALESCE(e1.end_date, e2.end_date) > CURRENT_DATE) AND COALESCE(e1.last_verified_at, e2.last_verified_at) >= (now() - make_interval(months => rule_param_int('recheck'::text, 'employmentMonths'::text, 12)))
          GROUP BY ch.agency_account_id
        ), campaign_on AS (
         SELECT DISTINCT cc.account_id
           FROM campaign_contact cc
             JOIN campaign cp ON cp.id = cc.campaign_id
          WHERE cc.removed_at IS NULL AND (cp.status = ANY (ARRAY['ready'::text, 'running'::text])) AND (cc.account_id IN ( SELECT base.account_id
                   FROM base))
        ), deal AS (
         SELECT DISTINCT ON (cl.account_id) cl.account_id,
            cl.crm_system,
            cl.crm_status,
            cl.crm_name
           FROM crm_link cl
          WHERE cl.kind <> 'contact'::text AND cl.gone_at IS NULL AND cl.crm_status = 'open_deal'::text AND (cl.account_id IN ( SELECT base.account_id
                   FROM base))
          ORDER BY cl.account_id, (cl.crm_system = 'flytforce'::text) DESC, cl.last_synced_at DESC
        ), parts AS (
         SELECT b.account_id,
            s.tier,
            d.dock_claim_id,
            COALESCE(ap.n, 0) AS approachable_contacts,
            array_remove(ARRAY[
                CASE
                    WHEN d.dock_claim_id IS NULL THEN 'confirmed_dji_dock'::text
                    ELSE d.problem
                END,
                CASE
                    WHEN COALESCE(ap.n, 0) = 0 THEN 'approachable_champion'::text
                    ELSE NULL::text
                END,
                CASE
                    WHEN s.tier IS NULL OR (s.tier <> ALL (ARRAY[1, 2])) THEN 'tier'::text
                    ELSE NULL::text
                END], NULL::text) AS missing,
            ll.lead_id,
            ll.lead_status,
            ll.disqualify_reason,
            ll.qualified_at,
            ll.disqualified_at,
            co.account_id IS NOT NULL AS in_campaign,
            dl.crm_system AS deal_crm_system,
            dl.crm_status AS deal_crm_status,
            dl.crm_name AS deal_crm_name
           FROM base b
             LEFT JOIN scored s ON s.account_id = b.account_id
             LEFT JOIN dock d ON d.account_id = b.account_id
             LEFT JOIN approachable ap ON ap.account_id = b.account_id
             LEFT JOIN latest_lead ll ON ll.account_id = b.account_id
             LEFT JOIN campaign_on co ON co.account_id = b.account_id
             LEFT JOIN deal dl ON dl.account_id = b.account_id
        ), stated AS (
         SELECT p.account_id,
            p.tier,
            p.dock_claim_id,
            p.approachable_contacts,
            p.missing,
            p.lead_id,
            p.lead_status,
            p.disqualify_reason,
            p.qualified_at,
            p.disqualified_at,
            p.in_campaign,
            p.deal_crm_system,
            p.deal_crm_status,
            p.deal_crm_name,
                CASE
                    WHEN p.lead_status IS NOT NULL AND p.lead_status <> 'disqualified'::text THEN 'mql'::text
                    WHEN p.lead_status = 'disqualified'::text THEN 'disqualified'::text
                    WHEN cardinality(p.missing) = 0 THEN 'candidate'::text
                    WHEN cardinality(p.missing) = 1 THEN 'one_step_away'::text
                    ELSE NULL::text
                END AS lead_state
           FROM parts p
        )
 SELECT a.id AS account_id,
    a.canonical_name AS account_name,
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
        CASE
            WHEN st.lead_state IS NULL THEN NULL::text
            WHEN st.deal_crm_system IS NOT NULL THEN 'handed_to_sales'::text
            WHEN st.lead_state = 'mql'::text AND st.in_campaign THEN 'in_outreach'::text
            WHEN st.lead_state = 'mql'::text THEN 'ready_to_contact'::text
            WHEN st.lead_state = 'disqualified'::text THEN 'not_now'::text
            ELSE 'researching'::text
        END AS board_column,
    a.segment
   FROM stated st
     JOIN account a ON a.id = st.account_id
     LEFT JOIN account_dfr_profile prof ON prof.account_id = st.account_id;

create or replace view public.v_lead_board with (security_invoker = true) as
 SELECT account_id,
    account_name,
    country_code,
    owner_user_id,
    agency_type,
    tier,
    score,
    dock_claim_id,
    approachable_contacts,
    missing,
    lead_id,
    lead_status,
    disqualify_reason,
    qualified_at,
    disqualified_at,
    in_campaign,
    deal_crm_system,
    deal_crm_status,
    deal_crm_name,
    lead_state,
    board_column,
    segment
   FROM v_lead_standing
  WHERE lead_state IS NOT NULL;

create or replace view public.v_contact_list with (security_invoker = true) as
 WITH pairs AS (
         SELECT e.person_id,
            e.account_id
           FROM employment e
        UNION
         SELECT ch_1.person_id,
            ch_1.agency_account_id
           FROM champion ch_1
          WHERE ch_1.program = 'dfr'::text
        )
 SELECT p.id AS person_id,
    p.full_name,
    p.native_name,
    a.id AS account_id,
    a.canonical_name AS account_name,
    a.country_code,
    a.owner_user_id,
    prof.agency_type,
    COALESCE(prof.fit_override, prof.tier) AS tier,
    ch.id AS champion_id,
    ch.contact_status,
    ch.contact_status_origin,
    ch.contact_status_set_by,
    ch.contact_status_set_at,
    ai.status_value AS ai_proposed_status,
    ai.id AS ai_answer_id,
    j.id AS employment_id,
    j.title,
    j.title_native,
    j.last_verified_at AS role_last_confirmed,
    j.end_date AS employment_end_date,
    j.end_date IS NOT NULL AND j.end_date <= CURRENT_DATE AS is_former,
        CASE
            WHEN (EXISTS ( SELECT 1
               FROM person_email pe
              WHERE pe.person_id = p.id AND pe.status = 'valid'::text)) THEN 'verified'::text
            WHEN (EXISTS ( SELECT 1
               FROM person_email pe
              WHERE pe.person_id = p.id AND pe.status = 'risky'::text)) THEN 'unverified'::text
            ELSE 'not_found'::text
        END AS email_state,
    nx.edition_id AS next_edition_id,
    nx.event_name AS next_event_name,
    nx.start_date AS next_event_date,
    nx.series_id AS next_series_id,
    a.segment
   FROM pairs pr
     JOIN person p ON p.id = pr.person_id AND p.merged_into_id IS NULL
     JOIN account a ON a.id = pr.account_id AND a.merged_into_id IS NULL
     LEFT JOIN account_dfr_profile prof ON prof.account_id = a.id
     LEFT JOIN champion ch ON ch.person_id = p.id AND ch.agency_account_id = a.id AND ch.program = 'dfr'::text
     LEFT JOIN LATERAL ( SELECT e.id,
            e.title,
            e.title_native,
            e.last_verified_at,
            e.end_date
           FROM employment e
          WHERE e.person_id = p.id AND e.account_id = a.id
          ORDER BY e.end_date NULLS FIRST, e.start_date DESC NULLS LAST, e.created_at DESC
         LIMIT 1) j ON true
     LEFT JOIN LATERAL ( SELECT r.id,
            r.value #>> '{}'::text[] AS status_value
           FROM research_answer r
          WHERE r.person_id = p.id AND r.account_id = a.id AND r.field = 'contact_status'::text AND r.status = 'proposed'::text
          ORDER BY r.created_at DESC
         LIMIT 1) ai ON true
     LEFT JOIN LATERAL ( SELECT ed.id AS edition_id,
            s.id AS series_id,
            TRIM(BOTH FROM (s.name || ' '::text) || COALESCE(ed.edition_label, ed.year::text, ''::text)) AS event_name,
            ed.start_date
           FROM event_appearance ap
             JOIN event_edition ed ON ed.id = ap.edition_id
             JOIN event_series s ON s.id = ed.series_id
          WHERE ap.person_id = p.id AND ap.review_status <> 'undone'::text AND COALESCE(ed.end_date, ed.start_date) >= CURRENT_DATE
          ORDER BY ed.start_date
         LIMIT 1) nx ON true
  WHERE NOT (EXISTS ( SELECT 1
           FROM block_list b
          WHERE b.undone_at IS NULL AND b.target_kind = 'person'::text AND b.person_id = p.id));

create or replace view public.v_country_market with (security_invoker = true) as
 WITH params AS (
         SELECT COALESCE((rv.params ->> 'highMinVerifiedDji'::text)::integer, 2) AS high_min,
            COALESCE((rv.params ->> 'mediumMinDji'::text)::integer, 1) AS medium_min,
            rv.id AS rule_version_id
           FROM ( SELECT 1 AS "?column?") one
             LEFT JOIN LATERAL ( SELECT rule_version.id,
                    rule_version.params
                   FROM rule_version
                  WHERE rule_version.rule = 'country_priority'::text AND rule_version.program = 'dfr'::text AND rule_version.valid_from <= now() AND (rule_version.valid_to IS NULL OR rule_version.valid_to > now())
                  ORDER BY rule_version.valid_from DESC
                 LIMIT 1) rv ON true
        ), docks AS (
         SELECT a.id AS account_id,
            a.country_code,
            a.segment,
            bool_or(d.is_dji AND d.eff = 'verified'::text) AS dji_verified,
            bool_or(d.is_dji AND d.eff = 'verified'::text AND d.confidence_override = 'verified'::text AND d.confidence <> 'verified'::text) AS dji_verified_by_hand_any,
            bool_or(d.is_dji AND d.eff = 'verified'::text AND NOT (d.confidence_override = 'verified'::text AND d.confidence <> 'verified'::text)) AS dji_verified_computed_any,
            bool_or(d.is_dji) AS dji_any,
            bool_or(d.is_competitor) AS competitor_any
           FROM account a
             JOIN LATERAL ( SELECT c.confidence,
                    c.confidence_override,
                    COALESCE(c.confidence_override, c.confidence) AS eff,
                    lower(btrim(COALESCE(c.value ->> 'vendor'::text, ''::text))) ~~ 'dji%'::text AS is_dji,
                    (lower(btrim(COALESCE(c.value ->> 'vendor'::text, ''::text))) <> ALL (ARRAY[''::text, 'unknown'::text, 'not named'::text, 'unnamed'::text])) AND lower(btrim(COALESCE(c.value ->> 'vendor'::text, ''::text))) !~~ 'dji%'::text AS is_competitor
                   FROM claim c
                  WHERE c.claim_type = 'dock_deployment'::text AND c.status <> 'archived'::text AND c.subject_account_id = a.id) d ON true
          WHERE a.merged_into_id IS NULL AND a.country_code IS NOT NULL
          GROUP BY a.id, a.country_code, a.segment
        ), dock_counts AS (
         SELECT docks.country_code,
            count(*)::integer AS accounts_with_dock,
            count(*) FILTER (WHERE docks.dji_verified)::integer AS dji_verified,
            count(*) FILTER (WHERE docks.dji_verified AND NOT docks.dji_verified_computed_any)::integer AS dji_verified_by_hand,
            count(*) FILTER (WHERE docks.dji_any AND NOT docks.dji_verified)::integer AS dji_not_verified,
            count(*) FILTER (WHERE NOT docks.dji_any AND docks.competitor_any)::integer AS competitor,
            count(*) FILTER (WHERE NOT docks.dji_any AND NOT docks.competitor_any)::integer AS maker_not_named,
            count(*) FILTER (WHERE docks.segment = 'dfr'::text)::integer AS dfr_accounts_with_dock,
            count(*) FILTER (WHERE docks.segment = 'dfr'::text AND docks.dji_verified)::integer AS dfr_dji_verified,
            count(*) FILTER (WHERE docks.segment = 'dfr'::text AND docks.dji_any AND NOT docks.dji_verified)::integer AS dfr_dji_not_verified,
            count(*) FILTER (WHERE docks.segment = 'dfr'::text AND NOT docks.dji_any AND docks.competitor_any)::integer AS dfr_competitor,
            count(*) FILTER (WHERE docks.segment = 'dfr'::text AND NOT docks.dji_any AND NOT docks.competitor_any)::integer AS dfr_maker_not_named,
            count(*) FILTER (WHERE docks.segment = 'ssp'::text)::integer AS ssp_accounts_with_dock,
            count(*) FILTER (WHERE docks.segment = 'ssp'::text AND docks.dji_verified)::integer AS ssp_dji_verified,
            count(*) FILTER (WHERE docks.segment = 'ssp'::text AND docks.dji_any AND NOT docks.dji_verified)::integer AS ssp_dji_not_verified,
            count(*) FILTER (WHERE docks.segment = 'ssp'::text AND NOT docks.dji_any AND docks.competitor_any)::integer AS ssp_competitor,
            count(*) FILTER (WHERE docks.segment = 'ssp'::text AND NOT docks.dji_any AND NOT docks.competitor_any)::integer AS ssp_maker_not_named
           FROM docks
          GROUP BY docks.country_code
        ), account_counts AS (
         SELECT account.country_code,
            count(*)::integer AS accounts,
            count(*) FILTER (WHERE account.segment = 'dfr'::text)::integer AS dfr_accounts,
            count(*) FILTER (WHERE account.segment = 'ssp'::text)::integer AS ssp_accounts
           FROM account
          WHERE account.merged_into_id IS NULL AND account.country_code IS NOT NULL
          GROUP BY account.country_code
        ), tenders AS (
         SELECT r_1.country,
            count(*)::integer AS open_dock_tenders
           FROM register_record r_1
          WHERE r_1.kind = 'tender'::text AND (r_1.lifecycle = ANY (ARRAY['early'::text, 'open'::text])) AND (r_1.deadline_at IS NULL OR r_1.deadline_at >= now()) AND jsonb_array_length(r_1.dock_words) > 0 AND NOT (EXISTS ( SELECT 1
                   FROM source_item n
                  WHERE n.supersedes_item_id = r_1.source_item_id))
          GROUP BY r_1.country
        ), rules AS (
         SELECT f.country,
            bool_or((f.rule_level = ANY (ARRAY['restriction'::text, 'ban'::text])) AND COALESCE(f.covers_police_fire, false)) AS binding_rule,
            bool_or(f.rule_level = 'ban'::text AND COALESCE(f.covers_police_fire, false)) AS police_fire_ban
           FROM country_fact f
          WHERE f.status = 'accepted'::text AND (f.section = ANY (ARRAY['chinese_drones'::text, 'flight'::text, 'procurement'::text])) AND f.rule_level IS NOT NULL
          GROUP BY f.country
        ), china AS (
         SELECT DISTINCT ON (f.country) f.country,
            f.rule_level,
            f.label,
            f.covers_police_fire
           FROM country_fact f
          WHERE f.status = 'accepted'::text AND f.section = 'chinese_drones'::text
          ORDER BY f.country, (
                CASE f.rule_level
                    WHEN 'ban'::text THEN 4
                    WHEN 'restriction'::text THEN 3
                    WHEN 'review'::text THEN 2
                    WHEN 'advice'::text THEN 1
                    ELSE 0
                END) DESC, f.decided_at DESC
        ), facts AS (
         SELECT country_fact.country,
            count(*) FILTER (WHERE country_fact.status = 'accepted'::text)::integer AS accepted_facts,
            count(*) FILTER (WHERE country_fact.status = 'proposed'::text)::integer AS proposed_facts
           FROM country_fact
          GROUP BY country_fact.country
        )
 SELECT co.iso2 AS country_code,
    co.name,
    co.region,
    co.eu,
    co.eea,
    co.languages,
    COALESCE(ac.accounts, 0) AS accounts,
    COALESCE(dc.accounts_with_dock, 0) AS accounts_with_dock,
    COALESCE(dc.dji_verified, 0) AS dji_verified,
    COALESCE(dc.dji_verified_by_hand, 0) AS dji_verified_by_hand,
    COALESCE(dc.dji_not_verified, 0) AS dji_not_verified,
    COALESCE(dc.maker_not_named, 0) AS maker_not_named,
    COALESCE(dc.competitor, 0) AS competitor,
    COALESCE(t.open_dock_tenders, 0) AS open_dock_tenders,
    COALESCE(r.binding_rule, false) AS binding_rule,
    COALESCE(r.police_fire_ban, false) AS police_fire_ban,
    ch.rule_level AS chinese_rule_level,
    ch.label AS chinese_rule_label,
    COALESCE(fc.accepted_facts, 0) AS accepted_facts,
    COALESCE(fc.proposed_facts, 0) AS proposed_facts,
        CASE
            WHEN COALESCE(dc.dji_verified, 0) >= p.high_min AND NOT COALESCE(r.binding_rule, false) THEN 'high'::text
            WHEN (COALESCE(dc.dji_verified, 0) + COALESCE(dc.dji_not_verified, 0)) >= p.medium_min AND NOT COALESCE(r.police_fire_ban, false) THEN 'medium'::text
            ELSE 'low'::text
        END AS computed_priority,
    co.priority_override,
    co.priority_override_reason,
    co.priority_override_by,
    co.priority_override_at,
    p.rule_version_id,
    COALESCE(ac.dfr_accounts, 0) AS dfr_accounts,
    COALESCE(dc.dfr_accounts_with_dock, 0) AS dfr_accounts_with_dock,
    COALESCE(dc.dfr_dji_verified, 0) AS dfr_dji_verified,
    COALESCE(dc.dfr_dji_not_verified, 0) AS dfr_dji_not_verified,
    COALESCE(dc.dfr_maker_not_named, 0) AS dfr_maker_not_named,
    COALESCE(dc.dfr_competitor, 0) AS dfr_competitor,
    COALESCE(ac.ssp_accounts, 0) AS ssp_accounts,
    COALESCE(dc.ssp_accounts_with_dock, 0) AS ssp_accounts_with_dock,
    COALESCE(dc.ssp_dji_verified, 0) AS ssp_dji_verified,
    COALESCE(dc.ssp_dji_not_verified, 0) AS ssp_dji_not_verified,
    COALESCE(dc.ssp_maker_not_named, 0) AS ssp_maker_not_named,
    COALESCE(dc.ssp_competitor, 0) AS ssp_competitor
   FROM country co
     CROSS JOIN params p
     LEFT JOIN account_counts ac ON ac.country_code = co.iso2
     LEFT JOIN dock_counts dc ON dc.country_code = co.iso2
     LEFT JOIN tenders t ON t.country = co.iso2
     LEFT JOIN rules r ON r.country = co.iso2
     LEFT JOIN china ch ON ch.country = co.iso2
     LEFT JOIN facts fc ON fc.country = co.iso2;

create or replace view public.v_event_series_segments with (security_invoker = true) as
 WITH present AS (
         SELECT DISTINCT ea.series_id,
                a.segment
           FROM v_event_accounts ea
             JOIN account a ON a.id = ea.account_id
        ), auto AS (
         SELECT present.series_id,
            array_agg(present.segment ORDER BY present.segment) AS from_accounts
           FROM present
          WHERE present.segment IS NOT NULL
          GROUP BY present.series_id
        )
 SELECT s.id AS series_id,
    COALESCE(auto.from_accounts, '{}'::text[]) AS from_accounts,
    s.segments IS NOT NULL AS set_by_hand,
    COALESCE(s.segments, auto.from_accounts, '{}'::text[]) AS segments
   FROM event_series s
     LEFT JOIN auto ON auto.series_id = s.id;

-- 5. The list-count RPCs take p_segment (null = All) -------------------------------------------------------------
drop function if exists public.account_view_counts(text, text[], text[]);
create or replace function public.account_view_counts(
  p_country text default null,
  p_exclude_kinds text[] default '{}',
  p_hidden_crm text[] default '{}',
  p_segment text default null
)
returns table (dock bigint, flytforce bigint, tier1 bigint, tier2 bigint, all_accounts bigint)
language sql
stable
security invoker
set search_path = ''
as $$
  with base as (
    select v.has_dock, v.tier, v.crm_systems,
           (v.crm_systems is null or not (v.crm_systems && coalesce(p_hidden_crm, '{}'::text[]))) as shown
      from public.v_dfr_account_profile v
     where (p_country is null or v.country_code = p_country)
       and (p_segment is null or v.segment = p_segment)
       and v.kind <> all (coalesce(p_exclude_kinds, '{}'::text[]))
       and (v.block_strength is null or v.block_strength <> 'never')
  )
  select count(*) filter (where shown and has_dock),
         count(*) filter (where crm_systems @> array['flytforce']::text[]),
         count(*) filter (where shown and tier = 1),
         count(*) filter (where shown and tier = 2),
         count(*) filter (where shown)
    from base;
$$;
revoke execute on function public.account_view_counts(text, text[], text[], text) from public, anon;
grant execute on function public.account_view_counts(text, text[], text[], text) to authenticated, service_role;
comment on function public.account_view_counts(text, text[], text[], text) is
  'S-local-79 + S-local-107: Accounts quick-view counts (With a dock, In FlytForce, Tier 1, Tier 2, All); p_segment dfr | ssp | null (All).';

drop function if exists public.contact_list_summary(text);
create or replace function public.contact_list_summary(p_country text default null, p_segment text default null)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  with base as materialized (
    select v.account_id, v.account_name, v.contact_status, v.tier
      from public.v_contact_list v
     where (p_country is null or v.country_code = p_country)
       and (p_segment is null or v.segment = p_segment)
  )
  select jsonb_build_object(
    'groups', coalesce((
      select jsonb_agg(jsonb_build_object('contact_status', g.contact_status, 'tier', g.tier, 'n', g.n))
        from (select b.contact_status, b.tier, count(*) as n from base b group by 1, 2) g
    ), '[]'::jsonb),
    'accounts', coalesce((
      select jsonb_agg(jsonb_build_object('id', a.account_id, 'name', a.account_name))
        from (select distinct b.account_id, b.account_name from base b) a
    ), '[]'::jsonb)
  );
$$;
revoke execute on function public.contact_list_summary(text, text) from public, anon;
grant execute on function public.contact_list_summary(text, text) to authenticated, service_role;
comment on function public.contact_list_summary(text, text) is
  'S-local-95 + S-local-107: Contacts list counts by status and tier, and the account filter list; p_segment dfr | ssp | null (All).';

drop function if exists public.signals_by_day(text, timestamptz, text[]);
create or replace function public.signals_by_day(
  p_country text default null,
  p_since timestamptz default now() - interval '12 weeks',
  p_hidden_crm text[] default '{}',
  p_segment text default null
)
returns table (day date, n bigint)
language sql
stable
security invoker
set search_path = ''
as $$
  select (s.occurred_at at time zone 'UTC')::date, count(*)
    from public.v_signal s
   where s.reviewed
     and s.occurred_at >= p_since
     and s.occurred_at <= now() + interval '1 day'
     and (p_country is null or s.country_code = p_country)
     and (p_segment is null or s.segment = p_segment)
     and (
       s.account_id is null
       or coalesce(cardinality(p_hidden_crm), 0) = 0
       or not exists (select 1 from public.v_account_crm c where c.account_id = s.account_id and c.systems && p_hidden_crm)
     )
   group by 1;
$$;
revoke execute on function public.signals_by_day(text, timestamptz, text[], text) from public, anon;
grant execute on function public.signals_by_day(text, timestamptz, text[], text) to authenticated, service_role;
comment on function public.signals_by_day(text, timestamptz, text[], text) is
  'S-local-95 + S-local-107: reviewed signals per day for the Dashboard chart; p_segment dfr | ssp | null (All).';
