-- S-local-34 (approved 10 Nov 2026): MQL and the Leads board (rule 9.12, V7-4).
--
-- No new lead status values: lead.status = 'qualified' (any open lead) reads "MQL" on screen.
-- v_lead_board puts every account that matters for leads in ONE board column:
--   researching       lead candidates and "one step away" accounts (no lead row yet)
--   ready_to_contact  an MQL that is in no Ready/Running campaign
--   in_outreach       an MQL with a contact in a Ready or Running campaign (nothing sends today)
--   replied           always empty until lemlist is connected (outreach on hold)
--   meeting_booked    always empty until a meeting is logged
--   handed_to_sales   an open deal in FlytForce or Argus (crm_link, read-only)
--   not_now           the latest lead was disqualified
-- Precedence (first that applies): handed_to_sales > in_outreach > ready_to_contact > not_now > researching.
--
-- lead_state (the Leads list quick views): mql | candidate | one_step_away | disqualified.
--   candidate      Tier 1/2, a Verified DJI dock of its own, an approachable champion, no lead row open or disqualified.
--   one_step_away  Tier 1/2, no lead, exactly one of {Verified DJI dock, approachable champion} missing.
-- missing: the 9.12 parts still missing, in the TS vocabulary of leads/rules/qualification.ts
--   (confirmed_dji_dock, approachable_champion, scuba_tier).
--
-- Parity: src/modules/leads/rules/board-column.ts (boardColumn, leadState) and
-- leads/rules/qualification.ts + approachable.ts; DB test tests/db/s-local-34-lead-board.test.ts.
-- Approachable (glossary, 9.12, S-local-33): contact status Champion or Decision maker, a valid work
-- email not in v_suppression_effective, a current job (own employment row, else the person's job at
-- the account) verified within recheck.employmentMonths (default 12), agency not suppressed.
-- Every move is already written to History through the audited lead / campaign RPCs; the board is read-only.

create or replace view public.v_lead_board with (security_invoker = true) as
with latest_lead as (
  select distinct on (l.account_id)
         l.account_id, l.id as lead_id, l.status as lead_status, l.disqualify_reason, l.qualified_at,
         l.disqualified_at, l.champion_id as lead_champion_id, l.first_signal_claim_id
    from public.lead l
   where l.program = 'dfr'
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
     and (a.id in (select account_id from scored where tier in (1, 2)) or a.id in (select account_id from latest_lead))
),
dock as (
  select distinct on (c.subject_account_id) c.subject_account_id as account_id, c.id as dock_claim_id
    from public.claim c
   where c.claim_type = 'dock_deployment'
     and c.status <> 'archived'
     and coalesce(c.confidence_override, c.confidence) = 'verified'
     and lower(split_part(trim(c.value ->> 'vendor'), ' ', 1)) = 'dji'
     and c.subject_account_id in (select account_id from base)
   order by c.subject_account_id, c.created_at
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
     and exists (
       select 1 from public.person_email m
        where m.person_id = ch.person_id and m.status = 'valid'
          and not exists (select 1 from public.v_suppression_effective s where s.email = lower(m.email))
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
           case when d.dock_claim_id is null then 'confirmed_dji_dock' end,
           case when coalesce(ap.n, 0) = 0 then 'approachable_champion' end,
           case when s.tier is null or s.tier not in (1, 2) then 'scuba_tier' end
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
           when p.tier in (1, 2) and cardinality(p.missing) = 1 then 'one_step_away'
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
         when st.deal_crm_system is not null then 'handed_to_sales'
         when st.lead_state = 'mql' and st.in_campaign then 'in_outreach'
         when st.lead_state = 'mql' then 'ready_to_contact'
         when st.lead_state = 'disqualified' then 'not_now'
         else 'researching'
       end as board_column
  from stated st
  join public.account a on a.id = st.account_id
  left join public.account_dfr_profile prof on prof.account_id = st.account_id
 where st.lead_state is not null;

comment on view public.v_lead_board is
  'S-local-34 (rule 9.12, V7-4): one row per account on the Leads board. lead_state mql|candidate|one_step_away|disqualified; '
  'board_column researching|ready_to_contact|in_outreach|replied|meeting_booked|handed_to_sales|not_now (replied and meeting_booked '
  'stay empty until lemlist is connected). Precedence handed_to_sales > in_outreach > ready_to_contact > not_now > researching. '
  'Parity with src/modules/leads/rules/board-column.ts. Read-only.';

revoke all on public.v_lead_board from anon, public;
grant select on public.v_lead_board to authenticated, service_role;
