-- S-local-55 (owner decision 25, 17 Nov 2026): a lead (MQL) no longer needs a valid email.
-- "we dont need email to set someone as champion or decision maker, we can find email later".
-- lead_gate and v_lead_board drop the valid-email check; an email that has opted out
-- (v_suppression_effective) still blocks. Every other 9.12 check is unchanged.
-- Parity: src/modules/leads/rules/approachable.ts.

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
  -- Owner decision 25 (17 Nov 2026): a lead needs no email. An email that has opted out still blocks.
  if exists (
    select 1 from public.champion ch
      join public.person_email pe on pe.person_id = ch.person_id
      join public.v_suppression_effective s on s.email = lower(pe.email)
     where ch.id = p_champion_id
  ) then
    raise exception 'the contact has opted out' using errcode = 'P0001', hint = 'suppressed_email';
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
  'S-local-34 + S-local-55 (rule 9.12 v2: no email needed, owner decision 25): one row per account on the Leads board. lead_state mql|candidate|one_step_away|disqualified; '
  'board_column researching|ready_to_contact|in_outreach|replied|meeting_booked|handed_to_sales|not_now (replied and meeting_booked '
  'stay empty until lemlist is connected). Precedence handed_to_sales > in_outreach > ready_to_contact > not_now > researching. '
  'Parity with src/modules/leads/rules/board-column.ts. Read-only.';

revoke all on public.v_lead_board from anon, public;
grant select on public.v_lead_board to authenticated, service_role;
