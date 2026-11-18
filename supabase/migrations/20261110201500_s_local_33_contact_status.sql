-- S-local-33: Contact status replaces champion status and buying role (supersedes S-local-25).
-- Rules 9.6 (contact status), 9.8 (superseded), 9.12 (we can approach = Champion or Decision maker),
-- owner decisions 2 + 3 (10 Nov 2026, V7), docs/v7-build-plan.md.
--
-- 1. champion (person × account) gains contact_status (+ origin, AI answer, set by/at); backfill
--    from buying_role / status, one bulk audit_log row.
-- 2. evidence_claim_id becomes optional: a Decision maker, Drone advocate or Not relevant contact
--    needs no proof fact. contact_status = 'champion' needs a Verified proof-of-involvement fact
--    for the person at that account (trigger; same claim test create_champion uses).
-- 3. RPCs add_contact (create or update a contact with a status) and set_contact_status
--    (member+, `evidence.write`, audited; origin ai only with the research_answer a person confirms).
--    champion.status / buying_role are kept for history and no longer written by these paths.
-- 4. lead_gate: the contact must have status Champion or Decision maker, a valid unsuppressed work
--    email (parity with leads/rules/approachable.ts), a current job checked ≤ 12 months, no suppression.
-- 5. Views: v_dfr_account_profile.candidate_count, v_stale_records (contact_role), v_event_accounts
--    and v_community_reach (is_champion) read contact status; new view v_contact_list.

-- 1. columns ---------------------------------------------------------------------------------
alter table public.champion
  add column contact_status text
    check (contact_status in ('champion', 'decision_maker', 'drone_advocate', 'not_relevant')),
  add column contact_status_origin text
    check (contact_status_origin in ('manual', 'ai')),
  add column contact_status_research_answer_id uuid references public.research_answer(id),
  add column contact_status_set_by uuid references public.app_user(id),
  add column contact_status_set_at timestamptz;

alter table public.champion
  add constraint champion_contact_status_origin_pair_check
    check ((contact_status is null) = (contact_status_origin is null)),
  add constraint champion_contact_status_ai_answer_check
    check (contact_status_origin is distinct from 'ai' or contact_status_research_answer_id is not null);

comment on column public.champion.contact_status is
  'Rule 9.6 (S-local-33): champion | decision_maker | drone_advocate | not_relevant; null = Not set. Set only by add_contact / set_contact_status.';

-- 2. proof optional; backfill ------------------------------------------------------------------
alter table public.champion alter column evidence_claim_id drop not null;

update public.champion ch
   set contact_status = v.s,
       contact_status_origin = case when v.s is not null then 'manual' end,
       contact_status_set_at = case when v.s is not null then ch.updated_at end
  from (
    select c.id,
           case
             when c.status = 'lost' then 'not_relevant'
             when c.buying_role = 'champion' then 'champion'
             when c.buying_role = 'economic_buyer' then 'decision_maker'
             when c.buying_role in ('coach', 'influencer', 'user') then 'drone_advocate'
             when c.status = 'champion' and c.buying_role is null then 'champion'
             else null
           end as s
      from public.champion c
  ) v
 where v.id = ch.id;

insert into public.audit_log (entity_table, entity_id, field, old_value, new_value, actor_user_id, actor_source, reason)
select 'champion', '00000000-0000-0000-0000-000000000000', 'contact_status', null,
       jsonb_build_object('rows', count(*), 'set', count(*) filter (where contact_status is not null)),
       null, 'job', 'S-local-33 backfill: buying_role / status → contact_status (rule 9.6)'
  from public.champion;

-- The proof test (9.6 DB): a Verified, live person_role or appearance fact about this person at this account.
create or replace function public.contact_has_proof(p_person_id uuid, p_account_id uuid)
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select c.id from public.claim c
   where c.subject_person_id = p_person_id
     and c.subject_account_id = p_account_id
     and c.claim_type in ('person_role', 'appearance')
     and c.status <> 'archived'
     and coalesce(c.confidence_override, c.confidence) = 'verified'
   order by c.event_date desc nulls last, c.created_at desc
   limit 1;
$$;

create or replace function public.champion_contact_status_guard()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.contact_status = 'champion'
     and (tg_op = 'INSERT' or old.contact_status is distinct from 'champion')
     and public.contact_has_proof(new.person_id, new.agency_account_id) is null then
    raise exception 'Champion needs a Verified fact that this person works on the drone program at this account'
      using errcode = 'P0001', hint = 'no_verified_proof';
  end if;
  return new;
end;
$$;

create trigger champion_contact_status_guard
  before insert or update of contact_status on public.champion
  for each row execute function public.champion_contact_status_guard();

-- 3. RPCs ----------------------------------------------------------------------------------------
create or replace function public.set_contact_status(
  p_champion_id uuid,
  p_status text,
  p_reason text default null,
  p_research_answer_id uuid default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_ch public.champion%rowtype;
  v_ans public.research_answer%rowtype;
  v_proof uuid;
begin
  perform public.require_permission('evidence.write');
  if p_status is null or p_status not in ('champion', 'decision_maker', 'drone_advocate', 'not_relevant') then
    raise exception 'pick a status' using errcode = '22023';
  end if;
  select * into v_ch from public.champion where id = p_champion_id for update;
  if not found then
    raise exception 'contact not found' using errcode = 'P0002';
  end if;
  if p_research_answer_id is not null then
    select * into v_ans from public.research_answer where id = p_research_answer_id;
    if not found or v_ans.field <> 'contact_status' or v_ans.person_id is distinct from v_ch.person_id
       or v_ans.account_id is distinct from v_ch.agency_account_id then
      raise exception 'the AI suggestion is not about this contact' using errcode = 'P0001', hint = 'answer_mismatch';
    end if;
  end if;
  if p_status = 'champion' and v_ch.evidence_claim_id is null then
    v_proof := public.contact_has_proof(v_ch.person_id, v_ch.agency_account_id);
  end if;

  update public.champion
     set contact_status = p_status,
         contact_status_origin = case when p_research_answer_id is null then 'manual' else 'ai' end,
         contact_status_research_answer_id = p_research_answer_id,
         contact_status_set_by = (select auth.uid()),
         contact_status_set_at = now(),
         evidence_claim_id = coalesce(evidence_claim_id, v_proof)
   where id = p_champion_id;

  perform public.write_audit('champion', p_champion_id, 'contact_status',
    to_jsonb(v_ch.contact_status), to_jsonb(p_status), 'ui', nullif(trim(coalesce(p_reason, '')), ''), null);
end;
$$;

create or replace function public.add_contact(
  p_person_id uuid,
  p_account_id uuid,
  p_status text,
  p_reason text default null,
  p_research_answer_id uuid default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
  v_job uuid;
begin
  perform public.require_permission('evidence.write');
  perform 1 from public.person where id = p_person_id and merged_into_id is null;
  if not found then
    raise exception 'person not found' using errcode = 'P0002';
  end if;
  perform 1 from public.account where id = p_account_id and merged_into_id is null;
  if not found then
    raise exception 'account not found' using errcode = 'P0002';
  end if;

  select id into v_id from public.champion
   where person_id = p_person_id and agency_account_id = p_account_id and program = 'dfr';
  if v_id is null then
    select e.id into v_job from public.employment e
     where e.person_id = p_person_id and e.account_id = p_account_id
     order by e.end_date nulls first, e.start_date desc nulls last
     limit 1;
    insert into public.champion (person_id, agency_account_id, employment_id, evidence_claim_id, owner_user_id)
    values (p_person_id, p_account_id, v_job, public.contact_has_proof(p_person_id, p_account_id), (select auth.uid()))
    returning id into v_id;
    perform public.write_audit('champion', v_id, 'created', null,
      jsonb_build_object('person_id', p_person_id, 'account_id', p_account_id), 'ui', null, null);
  end if;
  perform public.set_contact_status(v_id, p_status, p_reason, p_research_answer_id);
  return v_id;
end;
$$;

do $$
declare
  f text;
begin
  foreach f in array array[
    'public.set_contact_status(uuid, text, text, uuid)',
    'public.add_contact(uuid, uuid, text, text, uuid)',
    'public.contact_has_proof(uuid, uuid)'
  ] loop
    execute format('revoke execute on function %s from public, anon', f);
    execute format('grant execute on function %s to authenticated, service_role', f);
  end loop;
end;
$$;

-- 4. lead_gate (9.12, owner decision 2 of 10 Nov 2026) ------------------------------------------
create or replace function public.lead_gate(p_account_id uuid, p_champion_id uuid, p_dock_claim_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_tier smallint;
  v_vendor text;
  v_verified timestamptz;
  v_end date;
  v_found boolean := false;
begin
  perform 1 from public.account where id = p_account_id and merged_into_id is null;
  if not found then
    raise exception 'agency not found' using errcode = 'P0002';
  end if;
  select coalesce(fit_override, tier) into v_tier from public.account_dfr_profile where account_id = p_account_id;
  if v_tier is null or v_tier not in (1, 2) then
    raise exception 'only a Tier 1 or Tier 2 agency can be a lead' using errcode = 'P0001', hint = 'scuba_tier';
  end if;
  select c.value ->> 'vendor' into v_vendor
  from public.claim c
  where c.id = p_dock_claim_id and c.claim_type = 'dock_deployment' and c.status <> 'archived'
    and coalesce(c.confidence_override, c.confidence) = 'verified'
    and c.subject_account_id = p_account_id;
  if v_vendor is null then
    raise exception 'the dock fact must be a Proven dock fact of this agency (a parent body''s dock does not count)' using errcode = 'P0001', hint = 'dock_claim';
  end if;
  if lower(split_part(trim(v_vendor), ' ', 1)) <> 'dji' then
    raise exception 'only a DJI dock makes a lead (owner decision 2)' using errcode = 'P0001', hint = 'not_dji';
  end if;
  -- 9.12 "we can approach" (S-local-33): contact status Champion or Decision maker.
  if not exists (select 1 from public.champion ch where ch.id = p_champion_id and ch.agency_account_id = p_account_id
                  and ch.contact_status in ('champion', 'decision_maker')) then
    raise exception 'the contact must be at this agency with status Champion or Decision maker' using errcode = 'P0001', hint = 'champion';
  end if;
  -- A valid work email that has not opted out.
  if not exists (
    select 1 from public.champion ch
      join public.person_email pe on pe.person_id = ch.person_id and pe.status = 'valid'
     where ch.id = p_champion_id
       and not exists (select 1 from public.v_suppression_effective s where s.email = lower(pe.email))
  ) then
    raise exception 'the contact has no valid work email' using errcode = 'P0001', hint = 'no_valid_email';
  end if;
  -- FR-CHAMP-6: the contact's job (its own employment row, else the person's job at this agency)
  -- has not ended and was verified recently.
  select coalesce(e1.last_verified_at, e2.last_verified_at), coalesce(e1.end_date, e2.end_date), (e1.id is not null or e2.id is not null)
    into v_verified, v_end, v_found
  from public.champion ch
  left join public.employment e1 on e1.id = ch.employment_id
  left join lateral (
    select e.id, e.last_verified_at, e.end_date from public.employment e
    where e.person_id = ch.person_id and e.account_id = ch.agency_account_id
    order by e.end_date nulls first, e.start_date desc nulls last
    limit 1
  ) e2 on ch.employment_id is null
  where ch.id = p_champion_id;
  if not coalesce(v_found, false) or (v_end is not null and v_end <= current_date) then
    raise exception 'the champion has no current job at this agency' using errcode = 'P0001', hint = 'employment_ended';
  end if;
  if v_verified is null or v_verified < now() - make_interval(months => public.rule_param_int('recheck', 'employmentMonths', 12)) then
    raise exception 'the champion''s job was not verified recently' using errcode = 'P0001', hint = 'not_verified_recently';
  end if;
  if exists (select 1 from public.v_suppression_effective s where s.account_id = p_account_id) then
    raise exception 'this agency is suppressed (a customer, an open deal, in another CRM, or do not contact)' using errcode = 'P0001', hint = 'suppressed';
  end if;
end;
$$;

-- 5. views ----------------------------------------------------------------------------------------
create or replace view public.v_dfr_account_profile with (security_invoker = true) as
WITH stage_claims AS (
         SELECT c.id,
            c.subject_account_id,
            c.stage,
            d.known_date AS event_date,
            d.date_stated,
            d.seen_date,
            to_char((d.known_date)::timestamp with time zone, 'YYYY-MM'::text) AS ym,
            array_position(ARRAY['ended'::text, 'expanded'::text, 'deployed'::text, 'procurement'::text, 'pilot'::text, 'intent'::text], c.stage) AS ladder
           FROM (claim c
             JOIN v_claim_dates d ON ((d.claim_id = c.id)))
          WHERE ((c.claim_type = 'stage'::text) AND (c.program = 'dfr'::text) AND (c.status <> 'archived'::text) AND (d.known_date IS NOT NULL) AND (c.subject_account_id IS NOT NULL) AND (COALESCE(c.confidence_override, c.confidence) = 'verified'::text))
        ), anchor AS (
         SELECT DISTINCT ON (stage_claims.subject_account_id) stage_claims.subject_account_id,
            stage_claims.id AS anchor_claim_id,
            stage_claims.stage,
            stage_claims.event_date,
            stage_claims.date_stated,
            stage_claims.seen_date
           FROM stage_claims
          ORDER BY stage_claims.subject_account_id, stage_claims.ym DESC, stage_claims.ladder, stage_claims.event_date DESC
        ), anchor_evidence AS (
         SELECT e.claim_id,
            max(COALESCE(si.publish_date, (si.fetched_at)::date)) AS latest
           FROM (claim_evidence e
             JOIN source_item si ON ((si.id = e.source_item_id)))
          GROUP BY e.claim_id
        ), claims_per_account AS (
         SELECT c.subject_account_id,
            count(*) AS claim_count,
            max(c.created_at) AS last_claim_at
           FROM claim c
          WHERE ((c.subject_account_id IS NOT NULL) AND (c.status <> 'archived'::text))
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
          WHERE (ch.contact_status = ANY (ARRAY['champion'::text, 'decision_maker'::text]))
          GROUP BY ch.agency_account_id
        ), open_answers AS (
         SELECT r.account_id,
            count(*) AS open_answers
           FROM research_answer r
          WHERE ((r.status = 'proposed'::text) AND (r.account_id IS NOT NULL))
          GROUP BY r.account_id
        ), units AS (
         SELECT c.parent_account_id AS account_id,
            (count(*))::integer AS child_count,
            (count(*) FILTER (WHERE (COALESCE(ua.open_answers, (0)::bigint) > 0)))::integer AS children_pending,
            (count(*) FILTER (WHERE (EXISTS ( SELECT 1
                   FROM claim dc
                  WHERE ((dc.claim_type = 'dock_deployment'::text) AND (dc.status <> 'archived'::text) AND (dc.subject_account_id = c.id) AND (COALESCE(dc.confidence_override, dc.confidence) = 'verified'::text) AND (lower(btrim(COALESCE((dc.value ->> 'vendor'::text), ''::text))) ~~ 'dji%'::text))))))::integer AS children_dji,
            min(COALESCE(up.fit_override, up.tier)) AS children_best_tier
           FROM ((account c
             LEFT JOIN open_answers ua ON ((ua.account_id = c.id)))
             LEFT JOIN account_dfr_profile up ON ((up.account_id = c.id)))
          WHERE ((c.parent_account_id IS NOT NULL) AND (c.merged_into_id IS NULL))
          GROUP BY c.parent_account_id
        ), warm AS (
         SELECT DISTINCT ON (w_1.target_account_id) w_1.target_account_id,
            w_1.strength
           FROM warm_path w_1
          WHERE (w_1.status = 'suggested'::text)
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
    ((an.stage = 'deployed'::text) AND ((ae.latest IS NULL) OR (ae.latest < ((CURRENT_DATE - rc.stage_window))::date))) AS stage_stale,
    COALESCE(cpa.claim_count, (0)::bigint) AS claim_count,
    cpa.last_claim_at,
    COALESCE(ac.alias_count, (0)::bigint) AS alias_count,
    (COALESCE(cc.candidate_count, (0)::bigint))::integer AS candidate_count,
    p.score_breakdown,
    p.scuba_manual,
    p.path_in,
    p.next_step,
    p.scored_at,
    ( SELECT b.strength
           FROM block_list b
          WHERE ((b.undone_at IS NULL) AND (b.target_kind = 'account'::text) AND (b.account_id = a.id))
         LIMIT 1) AS block_strength,
    a.research_status,
    a.researched_at,
    w.strength AS warm_path_strength,
        CASE
            WHEN (p.path_in IS NOT NULL) THEN 'set'::text
            WHEN (w.strength = ANY (ARRAY['strong'::text, 'medium'::text, 'weak'::text])) THEN 'warm'::text
            WHEN (w.strength = 'nearby'::text) THEN 'nearby'::text
            ELSE NULL::text
        END AS way_in,
    crm.systems AS crm_systems,
    a.created_at,
    (EXISTS ( SELECT 1
           FROM claim dc
          WHERE ((dc.claim_type = 'dock_deployment'::text) AND (dc.status <> 'archived'::text) AND (dc.subject_account_id = a.id) AND (COALESCE(dc.confidence_override, dc.confidence) = 'verified'::text) AND (lower(btrim(COALESCE((dc.value ->> 'vendor'::text), ''::text))) ~~ 'dji%'::text)))) AS dji_dock_proven,
    (COALESCE(oa.open_answers, (0)::bigint))::integer AS open_answers,
    COALESCE(un.child_count, 0) AS child_count,
    COALESCE(un.children_pending, 0) AS children_pending,
    COALESCE(un.children_dji, 0) AS children_dji,
    un.children_best_tier,
    ((a.parent_account_id IS NOT NULL) AND (EXISTS ( SELECT 1
           FROM claim pc
          WHERE ((pc.claim_type = 'dock_deployment'::text) AND (pc.status <> 'archived'::text) AND (pc.subject_account_id = a.parent_account_id) AND (COALESCE(pc.confidence_override, pc.confidence) = 'verified'::text) AND (lower(btrim(COALESCE((pc.value ->> 'vendor'::text), ''::text))) ~~ 'dji%'::text))))) AS parent_dji_dock_proven
   FROM (((((((((((account a
     CROSS JOIN recheck rc)
     LEFT JOIN account_dfr_profile p ON ((p.account_id = a.id)))
     LEFT JOIN anchor an ON ((an.subject_account_id = a.id)))
     LEFT JOIN anchor_evidence ae ON ((ae.claim_id = an.anchor_claim_id)))
     LEFT JOIN claims_per_account cpa ON ((cpa.subject_account_id = a.id)))
     LEFT JOIN alias_counts ac ON ((ac.account_id = a.id)))
     LEFT JOIN champion_counts cc ON ((cc.agency_account_id = a.id)))
     LEFT JOIN warm w ON ((w.target_account_id = a.id)))
     LEFT JOIN v_account_crm crm ON ((crm.account_id = a.id)))
     LEFT JOIN open_answers oa ON ((oa.account_id = a.id)))
     LEFT JOIN units un ON ((un.account_id = a.id)))
  WHERE (a.merged_into_id IS NULL);

create or replace view public.v_stale_records with (security_invoker = true) as
WITH champion_job AS (
         SELECT ch.id AS champion_id,
            ch.agency_account_id AS account_id,
            ch.person_id,
            p.full_name,
            COALESCE(e1.id, e2.id) AS employment_id,
            COALESCE(e1.last_verified_at, e2.last_verified_at) AS last_verified_at,
            COALESCE(e1.end_date, e2.end_date) AS end_date
           FROM (((champion ch
             JOIN person p ON (((p.id = ch.person_id) AND (p.merged_into_id IS NULL))))
             LEFT JOIN employment e1 ON ((e1.id = ch.employment_id)))
             LEFT JOIN LATERAL ( SELECT e.id,
                    e.last_verified_at,
                    e.end_date
                   FROM employment e
                  WHERE ((e.person_id = ch.person_id) AND (e.account_id = ch.agency_account_id))
                  ORDER BY e.end_date NULLS FIRST, e.start_date DESC NULLS LAST
                 LIMIT 1) e2 ON ((ch.employment_id IS NULL)))
          WHERE (ch.contact_status = ANY (ARRAY['champion'::text, 'decision_maker'::text]))
        )
 SELECT cj.account_id,
    'contact_role'::text AS kind,
    cj.champion_id AS ref_id,
    cj.person_id,
    cj.full_name AS label,
    cj.last_verified_at AS since
   FROM champion_job cj
  WHERE ((cj.end_date IS NULL) AND ((cj.last_verified_at IS NULL) OR (cj.last_verified_at < (now() - make_interval(months => rule_param_int('recheck'::text, 'employmentMonths'::text, 12))))))
UNION ALL
 SELECT v.account_id,
    'stage'::text AS kind,
    v.anchor_claim_id AS ref_id,
    NULL::uuid AS person_id,
    v.stage AS label,
    (v.stage_event_date)::timestamp with time zone AS since
   FROM v_dfr_account_profile v
  WHERE v.stage_stale;

create or replace view public.v_event_accounts with (security_invoker = true) as
WITH present AS (
         SELECT ap.edition_id,
            e.account_id,
            'person'::text AS via,
            ap.role,
            ap.person_id,
            p.full_name AS person_name
           FROM ((event_appearance ap
             JOIN person p ON (((p.id = ap.person_id) AND (p.merged_into_id IS NULL))))
             JOIN employment e ON (((e.person_id = ap.person_id) AND (e.end_date IS NULL))))
        UNION ALL
         SELECT pr_1.edition_id,
            pr_1.account_id,
            'presence'::text,
            pr_1.role,
            NULL::uuid AS uuid,
            NULL::text AS text
           FROM event_presence pr_1
        )
 SELECT pr.edition_id,
    ed.series_id,
    s.name AS series_name,
    ed.edition_label,
    ed.year,
    ed.start_date,
    ed.status AS edition_status,
    s.usual_month,
    ed.created_at,
    COALESCE(a.merged_into_id, a.id) AS account_id,
    a.canonical_name AS account_name,
    pr.via,
    pr.role,
    pr.person_id,
    pr.person_name,
    prof.tier,
    (EXISTS ( SELECT 1
           FROM champion ch
          WHERE ((ch.person_id = pr.person_id) AND (ch.agency_account_id = a.id) AND (ch.contact_status = 'champion'::text)))) AS is_champion,
    (EXISTS ( SELECT 1
           FROM lead l
          WHERE ((l.account_id = a.id) AND (l.status <> 'disqualified'::text)))) AS has_open_lead,
    (EXISTS ( SELECT 1
           FROM crm_link c
          WHERE ((c.account_id = a.id) AND (c.kind = 'customer'::text) AND (c.crm_status = 'live'::text) AND (c.gone_at IS NULL)))) AS is_customer
   FROM ((((present pr
     JOIN event_edition ed ON ((ed.id = pr.edition_id)))
     JOIN event_series s ON ((s.id = ed.series_id)))
     JOIN account a ON ((a.id = pr.account_id)))
     LEFT JOIN account_dfr_profile prof ON ((prof.account_id = a.id)));

create or replace view public.v_community_reach with (security_invoker = true) as
WITH members AS (
         SELECT m.community_id,
            m.person_id,
            e.account_id,
            prof.tier,
            (EXISTS ( SELECT 1
                   FROM champion ch
                  WHERE ((ch.person_id = m.person_id) AND (ch.agency_account_id = e.account_id) AND (ch.contact_status = 'champion'::text)))) AS is_champion,
            (EXISTS ( SELECT 1
                   FROM lead l
                  WHERE ((l.account_id = e.account_id) AND (l.status <> 'disqualified'::text)))) AS has_open_lead,
            (EXISTS ( SELECT 1
                   FROM crm_link c_1
                  WHERE ((c_1.account_id = e.account_id) AND (c_1.kind = 'customer'::text) AND (c_1.crm_status = 'live'::text) AND (c_1.gone_at IS NULL)))) AS is_customer
           FROM (((community_membership m
             JOIN person p ON (((p.id = m.person_id) AND (p.merged_into_id IS NULL))))
             LEFT JOIN employment e ON (((e.person_id = m.person_id) AND (e.end_date IS NULL))))
             LEFT JOIN account_dfr_profile prof ON ((prof.account_id = e.account_id)))
          WHERE ((m.until IS NULL) OR (m.until >= CURRENT_DATE))
        )
 SELECT c.id AS community_id,
    c.name,
    c.community_type,
    c.platform,
    c.url,
    (count(DISTINCT mb.person_id) FILTER (WHERE mb.is_champion))::integer AS champions,
    (count(DISTINCT mb.person_id) FILTER (WHERE (mb.is_champion AND (mb.tier = 1))))::integer AS tier1_champions,
    (count(DISTINCT mb.account_id) FILTER (WHERE mb.has_open_lead))::integer AS leads,
    (count(DISTINCT mb.account_id) FILTER (WHERE mb.is_customer))::integer AS customers,
    (count(DISTINCT mb.account_id) FILTER (WHERE (mb.tier = ANY (ARRAY[1, 2]))))::integer AS target_accounts,
    (count(DISTINCT mb.person_id))::integer AS people
   FROM (community c
     LEFT JOIN members mb ON ((mb.community_id = c.id)))
  GROUP BY c.id;

-- v_contact_list: one row per person at an account (any job there, or a contact row), live people
-- and accounts only, people with an active block left out. Security invoker: RLS of the tables applies.
create or replace view public.v_contact_list with (security_invoker = true) as
with pairs as (
  select e.person_id, e.account_id from public.employment e
  union
  select ch.person_id, ch.agency_account_id from public.champion ch where ch.program = 'dfr'
)
select
  p.id as person_id,
  p.full_name,
  p.native_name,
  a.id as account_id,
  a.canonical_name as account_name,
  a.country_code,
  a.owner_user_id,
  prof.agency_type,
  coalesce(prof.fit_override, prof.tier) as tier,
  ch.id as champion_id,
  ch.contact_status,
  ch.contact_status_origin,
  ch.contact_status_set_by,
  ch.contact_status_set_at,
  ai.status_value as ai_proposed_status,
  ai.id as ai_answer_id,
  j.id as employment_id,
  j.title,
  j.title_native,
  j.last_verified_at as role_last_confirmed,
  j.end_date as employment_end_date,
  (j.end_date is not null and j.end_date <= current_date) as is_former,
  case
    when exists (select 1 from public.person_email pe where pe.person_id = p.id and pe.status = 'valid') then 'verified'
    when exists (select 1 from public.person_email pe where pe.person_id = p.id and pe.status = 'risky') then 'unverified'
    else 'not_found'
  end as email_state,
  nx.edition_id as next_edition_id,
  nx.event_name as next_event_name,
  nx.start_date as next_event_date
from pairs pr
join public.person p on p.id = pr.person_id and p.merged_into_id is null
join public.account a on a.id = pr.account_id and a.merged_into_id is null
left join public.account_dfr_profile prof on prof.account_id = a.id
left join public.champion ch on ch.person_id = p.id and ch.agency_account_id = a.id and ch.program = 'dfr'
left join lateral (
  select e.id, e.title, e.title_native, e.last_verified_at, e.end_date
    from public.employment e
   where e.person_id = p.id and e.account_id = a.id
   order by e.end_date nulls first, e.start_date desc nulls last, e.created_at desc
   limit 1
) j on true
left join lateral (
  select r.id, r.value #>> '{}' as status_value
    from public.research_answer r
   where r.person_id = p.id and r.account_id = a.id and r.field = 'contact_status' and r.status = 'proposed'
   order by r.created_at desc
   limit 1
) ai on true
left join lateral (
  select ed.id as edition_id, trim(s.name || ' ' || coalesce(ed.edition_label, ed.year::text, '')) as event_name, ed.start_date
    from public.event_appearance ap
    join public.event_edition ed on ed.id = ap.edition_id
    join public.event_series s on s.id = ed.series_id
   where ap.person_id = p.id
     and coalesce(ed.end_date, ed.start_date) >= current_date
   order by ed.start_date
   limit 1
) nx on true
where not exists (
  select 1 from public.block_list b
   where b.undone_at is null and b.target_kind = 'person' and b.person_id = p.id
);

revoke all on public.v_contact_list from anon, public;
grant select on public.v_contact_list to authenticated, service_role;

comment on view public.v_contact_list is
  'S-local-33: Contacts list (rule 9.6). Email state verified/unverified/not_found; Former from the closed job; where to meet = next upcoming event appearance.';
