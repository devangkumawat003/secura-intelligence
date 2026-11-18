-- S-local-64 (owner decisions 18 Nov 2026, remediation plan Phase 1 item 3): the MQL lead gate checks the DJI dock
-- fact's stage and age, and a planned dock ("will install a DJI Dock") never counts.
-- * A Verified DJI dock fact counts only when
--   - it is not only planned: at least one supporting quote is free of the stage-word list (claims/rules/stage.ts
--     DEFAULT_FUTURE_INTENT_PHRASES, copied into rule_version 'lead'.futureIntentPhrases), and
--   - the agency's Dock stage (rule 9.3 v2, the precomputed v_dfr_account_profile.dock_stage) is in
--     'lead'.dockStages (Pilot, Deployed, Expanded) or not known yet (then the dock fact's own words decide), and
--   - its newest proof page (publish date; else claim.event_date; undated never counts) is at most
--     'lead'.dockMaxMonths (24) months old.
-- * New missing-part keys on v_lead_board.missing and lead_gate hints: dji_dock_not_live, dji_dock_too_old.
-- * The leftover key scuba_tier is renamed tier (owner decision 25 replaced SCUBA), in the hint and in missing.
-- Twins: src/modules/leads/rules/qualification.ts (dockLiveProblem, leadCandidate). Parity:
-- tests/db/s-local-64-lead-dock-age.test.ts. Every other 9.12 check is unchanged (S-local-55).

-- 1. rule name 'lead' (the S-local-56 / S-local-61 pattern)
do $$
declare
  v_def text;
  v_vals text[];
begin
  select pg_get_constraintdef(oid) into v_def from pg_constraint where conname = 'rule_version_rule_check' and conrelid = 'public.rule_version'::regclass;
  if v_def like '%{%' then
    v_vals := string_to_array(substring(v_def from '\{([^}]*)\}'), ',');
  else
    select array_agg(m[1]) into v_vals from regexp_matches(v_def, '''([a-z_]+)''', 'g') as m;
  end if;
  if v_vals is null or array_length(v_vals, 1) < 10 then
    raise exception 'could not read rule_version_rule_check: %', v_def;
  end if;
  if not ('lead' = any (v_vals)) then
    v_vals := array_append(v_vals, 'lead'::text);
    execute 'alter table public.rule_version drop constraint rule_version_rule_check';
    execute format('alter table public.rule_version add constraint rule_version_rule_check check (rule = any (%L::text[]))', v_vals);
  end if;
end;
$$;

insert into public.rule_version (rule, program, version, params, reason)
values ('lead', 'dfr', 1, jsonb_build_object(
  'dockMaxMonths', 24,
  'dockStages', jsonb_build_array('pilot', 'deployed', 'expanded'),
  'futureIntentPhrases', '["will","plans to","planning to","plan to","aims to","aim to","intends to","intend to","is set to","are set to","expects to","is expected to","is launching","are launching","scheduled to","planned","upcoming","next year","vai","ira","irao","planeia","planeja","pretende","preve","tenciona","va a","planea","planifica","prevé","tiene previsto","prevoit","envisage","devrait","projette","wird","werden","soll","sollen","beabsichtigt","künftig","zukünftig","demnächst","geplant","in zukunft","werden wird","eingesetzt werden soll","zal","zullen","skal","vil","kommer att"]'::jsonb),
  'S-local-64 (owner, 18 Nov 2026): a DJI dock makes a lead only at Dock stage Pilot, Deployed or Expanded (or no Dock stage yet), not only planned, with its newest proof page at most 24 months old');

-- 2. Future-intent words in a quote (twin of claims/rules/stage.ts futureIntentPhrases: NFKC, accents and case
-- folded, whitespace collapsed, whole words between non-letters/digits).
create or replace function public.has_future_intent_words(p_text text, p_phrases text[])
returns boolean
language sql
immutable
parallel safe
set search_path = ''
as $fn$
  with h as (select public.f_unaccent(lower(regexp_replace(normalize(coalesce(p_text, ''), NFKC), '\s+', ' ', 'g'))) as t)
  select exists (
    select 1
      from unnest(coalesce(p_phrases, '{}'::text[])) as ph, h
     where length(trim(ph)) > 0
       and h.t ~ ('(^|[^[:alnum:]])'
                  || regexp_replace(public.f_unaccent(lower(regexp_replace(normalize(ph, NFKC), '\s+', ' ', 'g'))), '([.*+?^${}()|\[\]\\])', '\\\1', 'g')
                  || '([^[:alnum:]]|$)')
  );
$fn$;
revoke execute on function public.has_future_intent_words(text, text[]) from public, anon;
grant execute on function public.has_future_intent_words(text, text[]) to authenticated, service_role;

-- 3. Why a Verified DJI dock fact does not make a lead: 'dji_dock_not_live', 'dji_dock_too_old', or null (it counts).
-- Not live is checked first. Reads the precomputed Dock stage (the value every screen shows).
create or replace function public.lead_dock_problem(p_claim_id uuid)
returns text
language plpgsql
stable
security definer
set search_path = ''
as $fn$
declare
  v_params jsonb;
  v_months integer;
  v_stages text[];
  v_phrases text[];
  v_account uuid;
  v_event date;
  v_stage text;
  v_planned boolean;
  v_date date;
begin
  select rv.params into v_params
    from public.rule_version rv
   where rv.rule = 'lead' and rv.program = 'dfr' and rv.valid_from <= now() and (rv.valid_to is null or rv.valid_to > now())
   order by rv.version desc
   limit 1;
  v_months := coalesce((v_params ->> 'dockMaxMonths')::integer, 24);
  v_stages := coalesce((select array_agg(x) from jsonb_array_elements_text(v_params -> 'dockStages') as x), array['pilot', 'deployed', 'expanded']);
  v_phrases := coalesce((select array_agg(x) from jsonb_array_elements_text(v_params -> 'futureIntentPhrases') as x), '{}'::text[]);

  select c.subject_account_id, c.event_date into v_account, v_event from public.claim c where c.id = p_claim_id;
  if not found then
    return null;
  end if;

  -- Only planned: every supporting quote has future-intent words.
  select bool_and(public.has_future_intent_words(ce.quote, v_phrases)) into v_planned
    from public.claim_evidence ce
   where ce.claim_id = p_claim_id and ce.stance = 'supports';
  if coalesce(v_planned, false) then
    return 'dji_dock_not_live';
  end if;

  select m.dock_stage into v_stage from private.mv_dfr_account_profile m where m.account_id = v_account;
  if v_stage is not null and not (v_stage = any (v_stages)) then
    return 'dji_dock_not_live';
  end if;

  select max(si.publish_date) into v_date
    from public.claim_evidence ce
    join public.source_item si on si.id = ce.source_item_id
   where ce.claim_id = p_claim_id and ce.stance = 'supports';
  v_date := coalesce(v_date, v_event);
  if v_date is null or v_date < now() - make_interval(months => v_months) then
    return 'dji_dock_too_old';
  end if;
  return null;
end;
$fn$;
revoke execute on function public.lead_dock_problem(uuid) from public, anon;
grant execute on function public.lead_dock_problem(uuid) to authenticated, service_role;

-- 4. lead_gate (S-local-55 body, plus the dock check; hint scuba_tier → tier)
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
  v_dock_problem text;
begin
  perform 1 from public.account where id = p_account_id and merged_into_id is null;
  if not found then
    raise exception 'agency not found' using errcode = 'P0002';
  end if;
  select coalesce(fit_override, tier) into v_tier from public.account_dfr_profile where account_id = p_account_id;
  if v_tier is null or v_tier not in (1, 2) then
    raise exception 'only a Tier 1 or Tier 2 agency can be a lead' using errcode = 'P0001', hint = 'tier';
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
  -- S-local-64 (owner, 18 Nov 2026): the dock is live (Dock stage Pilot, Deployed or Expanded; not only planned) and
  -- its newest proof page is at most rule_version 'lead'.dockMaxMonths old. Twin: leads/rules/qualification.ts dockLiveProblem.
  v_dock_problem := public.lead_dock_problem(p_dock_claim_id);
  if v_dock_problem = 'dji_dock_not_live' then
    raise exception 'the DJI dock must be in use: Dock stage Pilot, Deployed or Expanded, and not only planned' using errcode = 'P0001', hint = 'dji_dock_not_live';
  elsif v_dock_problem = 'dji_dock_too_old' then
    raise exception 'the DJI dock''s newest proof page is too old or has no date' using errcode = 'P0001', hint = 'dji_dock_too_old';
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

-- 5. v_lead_board (S-local-55 body, with the dock check and the new keys)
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
  'S-local-34 + S-local-55 + S-local-64 (rule 9.12 v2: no email needed; DJI dock live and proven in the last 24 months): one row per account on the Leads board. lead_state mql|candidate|one_step_away|disqualified; '
  'board_column researching|ready_to_contact|in_outreach|replied|meeting_booked|handed_to_sales|not_now (replied and meeting_booked '
  'stay empty until lemlist is connected). Precedence handed_to_sales > in_outreach > ready_to_contact > not_now > researching. '
  'Parity with src/modules/leads/rules/board-column.ts. Read-only.';

revoke all on public.v_lead_board from anon, public;
grant select on public.v_lead_board to authenticated, service_role;
