-- S-local-69 (owner, 18 Nov 2026): Disqualify also works on an account that is not an MQL yet
-- ("never a target", a competitor's customer, out of scope). Rule 9.12 "The owner qualifies or disqualifies
-- with a reason"; precedence ladder 3-4 (a person's decision is final for automation).
-- * lead: a disqualified row may have no champion, dock fact or qualifier (the account was never an MQL;
--   qualified_by_user_id is null and qualified_at is the row's creation time). Every other row keeps all three.
-- * lead.disqualify_undone_at / _by / disqualify_undo_note: a person lifts a disqualification (Undo). The row stays
--   (no hard deletes); v_lead_board and the automation check ignore it from then on.
-- * disqualify_account(account, reason, note): closes the open MQL (disqualify_lead), else records a disqualified
--   row. Reasons are the existing ones (wrong_unit, dock_decommissioned, champion_unreachable,
--   existing_relationship, other + note). lead.qualify (approver/admin), people only, audited.
-- * undo_disqualify(lead, note): lead.qualify, people only, audited. An Auto-accept Undo (reason 'undone') is final
--   (decision 23) and cannot be lifted; a person can still Qualify by hand.
-- * qualify_lead: the Auto-accept user is refused (hint 'disqualified') while any disqualification of the account
--   is in force, so auto_qualify never re-qualifies a person-disqualified (or undone) account. A person's Qualify
--   still works after a disqualification (a new lead row), exactly as before.
-- Test: tests/db/s-local-69-disqualify-account.test.ts.

-- 1. lead columns and checks ----------------------------------------------------------------------------
alter table public.lead alter column champion_id drop not null;
alter table public.lead alter column first_signal_claim_id drop not null;
alter table public.lead alter column qualified_by_user_id drop not null;
alter table public.lead add constraint lead_mql_parts_check
  check (status = 'disqualified' or (champion_id is not null and first_signal_claim_id is not null and qualified_by_user_id is not null));

alter table public.lead add column disqualify_undone_at timestamptz;
alter table public.lead add column disqualify_undone_by uuid references public.app_user (id);
alter table public.lead add column disqualify_undo_note text;
alter table public.lead add constraint lead_disqualify_undone_check
  check (disqualify_undone_at is null or (status = 'disqualified' and disqualify_undone_by is not null));

comment on column public.lead.qualified_by_user_id is
  'Who qualified the MQL. Null only on a row disqualified while the account was never an MQL (S-local-69).';
comment on column public.lead.disqualify_undone_at is
  'S-local-69: a person lifted this disqualification (Undo). The row stays for history; v_lead_board and qualify_lead ignore it.';

-- 2. qualify_lead: automation never re-qualifies a disqualified account (P7 body + the check) ------------
create or replace function public.qualify_lead(p_account_id uuid, p_champion_id uuid, p_dock_claim_id uuid, p_note text default null)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
  v_tier smallint;
begin
  perform public.require_permission('lead.qualify');
  -- S-local-69: a person's disqualification (or an undone automatic MQL) is final for the Auto-accept job.
  if public.is_auto_accept_user() and exists (
       select 1 from public.lead l
        where l.account_id = p_account_id and l.program = 'dfr'
          and l.status = 'disqualified' and l.disqualify_undone_at is null) then
    raise exception 'a person disqualified this agency; only a person can qualify it' using errcode = 'P0001', hint = 'disqualified';
  end if;
  perform public.lead_gate(p_account_id, p_champion_id, p_dock_claim_id);
  if exists (select 1 from public.lead l where l.account_id = p_account_id and l.program = 'dfr' and l.status <> 'disqualified') then
    raise exception 'this agency already has an open lead' using errcode = 'P0001', hint = 'open_lead';
  end if;
  select coalesce(fit_override, tier) into v_tier from public.account_dfr_profile where account_id = p_account_id;
  insert into public.lead (account_id, champion_id, first_signal_claim_id, qualified_by_user_id, qualified_on)
  values (p_account_id, p_champion_id, p_dock_claim_id, (select auth.uid()),
          jsonb_build_object('tier', v_tier, 'dock_claim_id', p_dock_claim_id, 'champion_id', p_champion_id))
  returning id into v_id;
  perform public.write_audit('lead', v_id, 'status', null, to_jsonb('qualified'::text), 'ui', p_note, null);
  return v_id;
end;
$$;

-- 3. disqualify_account ----------------------------------------------------------------------------------
create or replace function public.disqualify_account(p_account_id uuid, p_reason text, p_note text default null)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_note text := nullif(trim(coalesce(p_note, '')), '');
  v_kind text;
  v_merged uuid;
  v_id uuid;
begin
  perform public.require_permission('lead.qualify');
  if public.is_auto_accept_user() then
    raise exception 'only a person disqualifies an agency' using errcode = '42501';
  end if;
  if p_reason is null or p_reason not in ('wrong_unit', 'dock_decommissioned', 'champion_unreachable', 'existing_relationship', 'other') then
    raise exception 'pick a disqualify reason' using errcode = '22023', hint = 'reason';
  end if;
  if p_reason = 'other' and v_note is null then
    raise exception 'say why when the reason is Other' using errcode = '22023', hint = 'note';
  end if;
  -- Lock the account so two clicks cannot write two rows.
  select a.kind, a.merged_into_id into v_kind, v_merged from public.account a where a.id = p_account_id for update;
  if not found then
    raise exception 'account not found' using errcode = 'P0002';
  end if;
  if v_merged is not null then
    raise exception 'this account was merged into another' using errcode = 'P0001', hint = 'merged';
  end if;
  if v_kind not in ('agency', 'parent_body') then
    raise exception 'only an agency can be disqualified' using errcode = 'P0001', hint = 'not_agency';
  end if;

  -- An open MQL: close it (same RPC, same audit row as the Leads page).
  select l.id into v_id from public.lead l
   where l.account_id = p_account_id and l.program = 'dfr' and l.status <> 'disqualified';
  if found then
    perform public.disqualify_lead(v_id, p_reason, v_note);
    return v_id;
  end if;

  -- A person's disqualification already in force: keep it (the first decision stands).
  select l.id into v_id from public.lead l
   where l.account_id = p_account_id and l.program = 'dfr' and l.status = 'disqualified'
     and l.disqualify_undone_at is null and l.disqualify_reason <> 'undone'
   order by coalesce(l.disqualified_at, l.qualified_at) desc
   limit 1;
  if found then
    return v_id;
  end if;

  insert into public.lead (account_id, status, disqualify_reason, disqualify_note, disqualified_by, disqualified_at, qualified_on)
  values (p_account_id, 'disqualified', p_reason, v_note, (select auth.uid()), now(), jsonb_build_object('mql', false))
  returning id into v_id;
  perform public.write_audit('lead', v_id, 'status', null, to_jsonb('disqualified'::text), 'ui',
    p_reason || coalesce(': ' || v_note, ''), null);
  return v_id;
end;
$$;

-- 4. undo_disqualify -------------------------------------------------------------------------------------
create or replace function public.undo_disqualify(p_lead_id uuid, p_note text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_lead public.lead%rowtype;
begin
  perform public.require_permission('lead.qualify');
  if public.is_auto_accept_user() then
    raise exception 'only a person undoes a disqualification' using errcode = '42501';
  end if;
  select * into v_lead from public.lead where id = p_lead_id for update;
  if not found then
    raise exception 'lead not found' using errcode = 'P0002';
  end if;
  if v_lead.status <> 'disqualified' then
    raise exception 'this lead is not disqualified' using errcode = 'P0001', hint = 'not_disqualified';
  end if;
  if v_lead.disqualify_undone_at is not null then
    return;
  end if;
  if v_lead.disqualify_reason = 'undone' then
    raise exception 'an undone automatic MQL stays undone; qualify it by hand instead' using errcode = 'P0001', hint = 'undone_batch';
  end if;
  update public.lead
     set disqualify_undone_at = now(), disqualify_undone_by = (select auth.uid()),
         disqualify_undo_note = nullif(trim(coalesce(p_note, '')), '')
   where id = p_lead_id;
  perform public.write_audit('lead', p_lead_id, 'disqualify_undone_at', null, to_jsonb(now()), 'ui',
    coalesce(nullif(trim(coalesce(p_note, '')), ''), 'Disqualification undone'), null);
end;
$$;

do $$
declare
  f text;
begin
  foreach f in array array[
    'public.qualify_lead(uuid, uuid, uuid, text)',
    'public.disqualify_account(uuid, text, text)',
    'public.undo_disqualify(uuid, text)'
  ] loop
    execute format('revoke execute on function %s from public, anon', f);
    execute format('grant execute on function %s to authenticated, service_role', f);
  end loop;
end;
$$;

-- 5. v_lead_board: an undone disqualification no longer counts (S-local-64 body, one filter added)
create or replace view public.v_lead_board with (security_invoker = true) as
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
     and (a.id in (select account_id from scored where tier in (1, 2)) or a.id in (select account_id from latest_lead))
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
  'S-local-34 + S-local-55 + S-local-64 + S-local-69 (rule 9.12 v2: no email needed; DJI dock live and proven in the last 24 months; an account can be disqualified without being an MQL, an undone disqualification is ignored): one row per account on the Leads board. lead_state mql|candidate|one_step_away|disqualified; '
  'board_column researching|ready_to_contact|in_outreach|replied|meeting_booked|handed_to_sales|not_now (replied and meeting_booked '
  'stay empty until lemlist is connected). Precedence handed_to_sales > in_outreach > ready_to_contact > not_now > researching. '
  'Parity with src/modules/leads/rules/board-column.ts. Read-only.';

revoke all on public.v_lead_board from anon, public;
grant select on public.v_lead_board to authenticated, service_role;
