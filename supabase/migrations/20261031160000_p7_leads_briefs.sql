-- P7: suppression, leads and briefs (the manual V1 milestone). PRD 8.8,
-- 9.9-9.12, FR-LOOP-1/4, FR-ACCT-4, FR-BRIEF-1..6, Appendix A, G.2 `lead` and
-- `brief`, G.4 (brief CHECK, set_brief_ready), S-6 (lead status ladder),
-- S-local-2 (outcome stage 'lead' → 'pipeline_entry').
--
-- Scope (owner, 29 Oct 2026): everything up to a **Qualified** lead and its
-- Champion Brief (the hand-off pack). Progress after Qualified and outcome
-- stages are ON HOLD: the columns exist with their CHECKs, nothing writes them.
-- A lead is created only when a person qualifies it (lead.qualify); the
-- database re-checks the parts of rule 9.12 it can see: a Confirmed DJI
-- dock claim at the agency or its parent, a champion that is not lost at that
-- agency, SCUBA tier 1 or 2, and no suppression.

-- ===========================================================================
-- 1. Suppression management (9.9): add / end rows, audited
-- ===========================================================================
create or replace function public.add_suppression(
  p_account_id uuid default null,
  p_email text default null,
  p_reason text default 'do_not_contact',
  p_source text default null,
  p_verified_at timestamptz default null,
  p_note text default null,
  p_expiry_days integer default 90
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
  v_email text := lower(nullif(trim(coalesce(p_email, '')), ''));
  v_hash text;
  v_expires timestamptz;
begin
  perform public.require_permission('evidence.write');
  if p_account_id is null and v_email is null then
    raise exception 'give an agency or an email' using errcode = '22023';
  end if;
  if p_reason in ('customer', 'open_deal', 'other_crm') then
    if coalesce(trim(p_source), '') = '' or p_verified_at is null then
      raise exception 'customer and open-deal rows need a source and a verified date' using errcode = 'P0001', hint = 'source_needed';
    end if;
    v_expires := p_verified_at + make_interval(days => p_expiry_days);
  end if;
  if p_reason = 'opt_out' and v_email is not null then
    v_hash := encode(extensions.digest(v_email, 'sha256'), 'hex');
  end if;
  insert into public.suppression (account_id, email, email_hash, reason, source, verified_at, expires_at)
  values (p_account_id, v_email, v_hash, p_reason, nullif(trim(coalesce(p_source, '')), ''), p_verified_at, v_expires)
  returning id into v_id;
  perform public.write_audit('suppression', v_id, null, null,
    jsonb_build_object('account_id', p_account_id, 'email', v_email, 'reason', p_reason, 'source', p_source), 'ui', p_note, null);
  return v_id;
end;
$$;

create or replace function public.end_suppression(p_id uuid, p_reason text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.require_permission('evidence.write');
  if length(coalesce(trim(p_reason), '')) < 3 then
    raise exception 'say why' using errcode = 'P0001', hint = 'reason_needed';
  end if;
  update public.suppression set expires_at = now() where id = p_id and (expires_at is null or expires_at > now());
  if not found then
    raise exception 'suppression row not found or already ended' using errcode = 'P0002';
  end if;
  perform public.write_audit('suppression', p_id, 'expires_at', null, to_jsonb(now()), 'ui', p_reason, null);
end;
$$;

-- ===========================================================================
-- 2. lead (G.2 + S-6)
-- ===========================================================================
create table public.lead (
  id uuid primary key default gen_random_uuid(),
  account_id uuid not null references public.account (id),
  program text not null default 'dfr' check (program in ('dfr')),
  champion_id uuid not null references public.champion (id),
  brief_id uuid,
  first_signal_claim_id uuid not null references public.claim (id),
  status text not null default 'qualified'
    check (status in ('qualified', 'contacted', 'interested', 'meeting', 'pipeline_entry', 'disqualified')),
  disqualify_reason text check (disqualify_reason is null or disqualify_reason in ('wrong_unit', 'dock_decommissioned', 'champion_unreachable', 'existing_relationship', 'other')),
  disqualify_note text,
  qualified_by_user_id uuid not null references public.app_user (id),
  qualified_at timestamptz not null default now(),
  disqualified_by uuid references public.app_user (id),
  disqualified_at timestamptz,
  -- Why this agency met 9.12 when it was qualified (tier, dock claim, champion), for the record.
  qualified_on jsonb not null default '{}'::jsonb,
  crm_deal_ref text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check ((status = 'disqualified') = (disqualify_reason is not null)),
  check (disqualify_reason <> 'other' or coalesce(trim(disqualify_note), '') <> '')
);
create unique index lead_one_open_per_account on public.lead (account_id, program) where status <> 'disqualified';
create index lead_status_idx on public.lead (status, qualified_at desc);
create trigger lead_set_updated_at before update on public.lead for each row execute function public.set_updated_at();
comment on table public.lead is 'A qualified agency (9.12): a person''s decision. Progress after qualified is on hold (owner, 29 Oct 2026).';

-- ===========================================================================
-- 3. brief (G.2, G.4, Appendix A, S-local-2)
-- ===========================================================================
create table public.brief (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.lead (id),
  champion_id uuid not null references public.champion (id),
  program text not null default 'dfr' check (program in ('dfr')),
  trigger_claim_id uuid references public.claim (id),
  q1_account_why text,
  q2_trigger text,
  q3_champion text,
  q4_angle text,
  q5_path_in text,
  path_type text check (path_type is null or path_type in ('warm_intro', 'shared_event', 'partner', 'cold')),
  status text not null default 'draft' check (status in ('draft', 'ready', 'archived')),
  -- On hold (S-local-2 applied: 'lead' renamed 'pipeline_entry'); set only from activity, never backwards.
  outcome_stage text not null default 'none' check (outcome_stage in ('none', 'sent', 'replied', 'meeting', 'pipeline_entry')),
  owner_user_id uuid references public.app_user (id),
  next_action text,
  due_date date,
  -- Frozen at Ready: the accepted facts the answers rest on. A changed one marks the brief stale.
  cited_claim_ids uuid[] not null default '{}',
  ready_at timestamptz,
  ready_by uuid references public.app_user (id),
  created_at timestamptz not null default now(),
  created_by uuid default auth.uid(),
  updated_at timestamptz not null default now(),
  -- G.4: any blank answer keeps the brief in Draft.
  check (status = 'draft' or (
    coalesce(trim(q1_account_why), '') <> '' and coalesce(trim(q2_trigger), '') <> '' and coalesce(trim(q3_champion), '') <> ''
    and coalesce(trim(q4_angle), '') <> '' and coalesce(trim(q5_path_in), '') <> '')),
  check (status <> 'ready' or (owner_user_id is not null and coalesce(trim(next_action), '') <> '' and due_date is not null and ready_at is not null))
);
create unique index brief_one_per_lead on public.brief (lead_id) where status <> 'archived';
create trigger brief_set_updated_at before update on public.brief for each row execute function public.set_updated_at();
alter table public.lead add constraint lead_brief_fkey foreign key (brief_id) references public.brief (id);
comment on table public.brief is 'The Champion Brief: the hand-off pack for a qualified lead (9.10, Appendix A). Written by a person, frozen at Ready with the claim ids it cites.';

-- Stale when a cited fact changed after Ready (confidence, stage, value, or set aside).
create view public.v_brief_stale
with (security_invoker = true) as
select b.id as brief_id,
       exists (
         select 1 from public.claim c
         where c.id = any (b.cited_claim_ids)
           and (c.updated_at > b.ready_at or c.status = 'archived')
       ) as stale
from public.brief b
where b.status = 'ready';

-- ===========================================================================
-- 4. RPCs
-- ===========================================================================

-- The parts of 9.12 the database can see, as one check; raises with a hint when a part is missing.
create or replace function public.lead_gate(p_account_id uuid, p_champion_id uuid, p_dock_claim_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_parent uuid;
  v_tier smallint;
  v_vendor text;
begin
  select parent_account_id into v_parent from public.account where id = p_account_id and merged_into_id is null;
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
    and coalesce(c.confidence_override, c.confidence) = 'confirmed'
    and (c.subject_account_id = p_account_id or (v_parent is not null and c.subject_account_id = v_parent));
  if v_vendor is null then
    raise exception 'the dock fact must be a Proven dock fact of this agency or its parent' using errcode = 'P0001', hint = 'dock_claim';
  end if;
  if lower(split_part(trim(v_vendor), ' ', 1)) <> 'dji' then
    raise exception 'only a DJI dock makes a lead (owner decision 2)' using errcode = 'P0001', hint = 'not_dji';
  end if;
  if not exists (select 1 from public.champion ch where ch.id = p_champion_id and ch.agency_account_id = p_account_id and ch.status <> 'lost') then
    raise exception 'the champion must be at this agency and not lost' using errcode = 'P0001', hint = 'champion';
  end if;
  if exists (select 1 from public.v_suppression_effective s where s.account_id = p_account_id) then
    raise exception 'this agency is suppressed (a customer, an open deal, in another CRM, or do not contact)' using errcode = 'P0001', hint = 'suppressed';
  end if;
end;
$$;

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

create or replace function public.disqualify_lead(p_lead_id uuid, p_reason text, p_note text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_old text;
begin
  perform public.require_permission('lead.qualify');
  select status into v_old from public.lead where id = p_lead_id for update;
  if not found then
    raise exception 'lead not found' using errcode = 'P0002';
  end if;
  if v_old = 'disqualified' then return; end if;
  update public.lead
     set status = 'disqualified', disqualify_reason = p_reason, disqualify_note = nullif(trim(coalesce(p_note, '')), ''),
         disqualified_by = (select auth.uid()), disqualified_at = now()
   where id = p_lead_id;
  perform public.write_audit('lead', p_lead_id, 'status', to_jsonb(v_old), to_jsonb('disqualified'::text), 'ui',
    p_reason || coalesce(': ' || p_note, ''), null);
end;
$$;

-- A brief for a qualified lead, pre-filled by the app from accepted facts (a person edits every answer).
create or replace function public.create_brief(
  p_lead_id uuid,
  p_answers jsonb default '{}'::jsonb,
  p_trigger_claim_id uuid default null,
  p_path_type text default null,
  p_owner_user_id uuid default null,
  p_next_action text default null,
  p_due_date date default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_lead public.lead%rowtype;
  v_id uuid;
begin
  perform public.require_permission('evidence.write');
  select * into v_lead from public.lead where id = p_lead_id for update;
  if not found then
    raise exception 'lead not found' using errcode = 'P0002';
  end if;
  if v_lead.status = 'disqualified' then
    raise exception 'a disqualified lead gets no brief' using errcode = 'P0001', hint = 'disqualified';
  end if;
  if exists (select 1 from public.brief b where b.lead_id = p_lead_id and b.status <> 'archived') then
    raise exception 'this lead already has a brief' using errcode = 'P0001', hint = 'has_brief';
  end if;
  insert into public.brief (lead_id, champion_id, trigger_claim_id, q1_account_why, q2_trigger, q3_champion, q4_angle, q5_path_in, path_type, owner_user_id, next_action, due_date)
  values (p_lead_id, v_lead.champion_id, p_trigger_claim_id,
          nullif(trim(coalesce(p_answers ->> 'q1_account_why', '')), ''), nullif(trim(coalesce(p_answers ->> 'q2_trigger', '')), ''),
          nullif(trim(coalesce(p_answers ->> 'q3_champion', '')), ''), nullif(trim(coalesce(p_answers ->> 'q4_angle', '')), ''),
          nullif(trim(coalesce(p_answers ->> 'q5_path_in', '')), ''),
          p_path_type, coalesce(p_owner_user_id, (select auth.uid())), nullif(trim(coalesce(p_next_action, '')), ''), p_due_date)
  returning id into v_id;
  update public.lead set brief_id = v_id where id = p_lead_id;
  perform public.write_audit('brief', v_id, null, null, jsonb_build_object('lead_id', p_lead_id), 'ui', 'created', null);
  return v_id;
end;
$$;

create or replace function public.update_brief(
  p_brief_id uuid,
  p_answers jsonb,
  p_path_type text default null,
  p_owner_user_id uuid default null,
  p_next_action text default null,
  p_due_date date default null,
  p_trigger_claim_id uuid default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_status text;
begin
  perform public.require_permission('evidence.write');
  select status into v_status from public.brief where id = p_brief_id for update;
  if not found then
    raise exception 'brief not found' using errcode = 'P0002';
  end if;
  if v_status <> 'draft' then
    raise exception 'only a draft brief can be edited; set it back to draft first' using errcode = 'P0001', hint = 'not_draft';
  end if;
  update public.brief
     set q1_account_why = nullif(trim(coalesce(p_answers ->> 'q1_account_why', '')), ''),
         q2_trigger = nullif(trim(coalesce(p_answers ->> 'q2_trigger', '')), ''),
         q3_champion = nullif(trim(coalesce(p_answers ->> 'q3_champion', '')), ''),
         q4_angle = nullif(trim(coalesce(p_answers ->> 'q4_angle', '')), ''),
         q5_path_in = nullif(trim(coalesce(p_answers ->> 'q5_path_in', '')), ''),
         path_type = p_path_type,
         owner_user_id = p_owner_user_id,
         next_action = nullif(trim(coalesce(p_next_action, '')), ''),
         due_date = p_due_date,
         trigger_claim_id = p_trigger_claim_id
   where id = p_brief_id;
  perform public.write_audit('brief', p_brief_id, 'answers', null, p_answers, 'ui', null, null);
end;
$$;

-- Ready (9.9, 9.10, FR-CHAMP-6): approver/admin; blanks, owner/next action/date, suppression
-- (agency and the champion's emails) and still-in-role (≤ p_months) are checked here; the
-- cited claim ids are frozen with it.
create or replace function public.set_brief_ready(p_brief_id uuid, p_cited_claim_ids uuid[] default '{}', p_months integer default 12)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  b public.brief%rowtype;
  v_account uuid;
  v_person uuid;
  v_verified timestamptz;
  v_ended boolean;
begin
  perform public.require_permission('brief.ready');
  select * into b from public.brief where id = p_brief_id for update;
  if not found then
    raise exception 'brief not found' using errcode = 'P0002';
  end if;
  if b.status = 'archived' then
    raise exception 'an archived brief cannot be ready' using errcode = 'P0001', hint = 'archived';
  end if;
  if coalesce(trim(b.q1_account_why), '') = '' or coalesce(trim(b.q2_trigger), '') = '' or coalesce(trim(b.q3_champion), '') = ''
     or coalesce(trim(b.q4_angle), '') = '' or coalesce(trim(b.q5_path_in), '') = '' then
    raise exception 'answer all five questions first' using errcode = 'P0001', hint = 'blank_answer';
  end if;
  if b.owner_user_id is null or coalesce(trim(b.next_action), '') = '' or b.due_date is null then
    raise exception 'set the owner, the next action and the due date' using errcode = 'P0001', hint = 'missing_owner';
  end if;
  select ch.agency_account_id, ch.person_id into v_account, v_person from public.champion ch where ch.id = b.champion_id;
  if exists (select 1 from public.v_suppression_effective s where s.account_id = v_account) then
    raise exception 'this agency is suppressed' using errcode = 'P0001', hint = 'suppressed';
  end if;
  if exists (select 1 from public.v_suppression_effective s
             join public.person_email pe on pe.person_id = v_person
             where s.email = lower(pe.email) or s.email_hash = encode(extensions.digest(lower(pe.email), 'sha256'), 'hex')) then
    raise exception 'the champion''s email is suppressed' using errcode = 'P0001', hint = 'suppressed';
  end if;
  select max(e.last_verified_at), bool_and(e.end_date is not null) into v_verified, v_ended
  from public.employment e where e.person_id = v_person and e.account_id = v_account;
  if v_verified is null or coalesce(v_ended, true) or v_verified < now() - make_interval(months => p_months) then
    raise exception 'the champion''s job was not checked within % months', p_months using errcode = 'P0001', hint = 'champion_not_verified';
  end if;
  update public.brief
     set status = 'ready', ready_at = now(), ready_by = (select auth.uid()), cited_claim_ids = coalesce(p_cited_claim_ids, '{}')
   where id = p_brief_id;
  perform public.write_audit('brief', p_brief_id, 'status', to_jsonb(b.status), to_jsonb('ready'::text), 'ui', null, null);
end;
$$;

create or replace function public.set_brief_status(p_brief_id uuid, p_status text, p_reason text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_old text;
begin
  if p_status = 'draft' then
    perform public.require_permission('brief.ready');
  elsif p_status = 'archived' then
    perform public.require_permission('evidence.write');
  else
    raise exception 'use set_brief_ready for ready' using errcode = '22023';
  end if;
  select status into v_old from public.brief where id = p_brief_id for update;
  if not found then
    raise exception 'brief not found' using errcode = 'P0002';
  end if;
  if v_old = 'archived' then
    raise exception 'an archived brief is final' using errcode = 'P0001', hint = 'archived';
  end if;
  update public.brief set status = p_status, ready_at = case when p_status = 'draft' then null else ready_at end where id = p_brief_id;
  perform public.write_audit('brief', p_brief_id, 'status', to_jsonb(v_old), to_jsonb(p_status), 'ui', p_reason, null);
end;
$$;

-- ===========================================================================
-- 5. Privileges
-- ===========================================================================
alter table public.lead enable row level security;
alter table public.brief enable row level security;
revoke all on public.lead, public.brief, public.v_brief_stale from anon;
revoke insert, update, delete, truncate on public.lead, public.brief from authenticated;
grant select on public.lead, public.brief, public.v_brief_stale to authenticated;
create policy lead_read on public.lead for select to authenticated using ((select public.authorize('evidence.write')));
create policy brief_read on public.brief for select to authenticated using ((select public.authorize('evidence.write')));

do $$
declare
  f text;
begin
  foreach f in array array[
    'public.add_suppression(uuid, text, text, text, timestamptz, text, integer)',
    'public.end_suppression(uuid, text)',
    'public.qualify_lead(uuid, uuid, uuid, text)',
    'public.disqualify_lead(uuid, text, text)',
    'public.create_brief(uuid, jsonb, uuid, text, uuid, text, date)',
    'public.update_brief(uuid, jsonb, text, uuid, text, date, uuid)',
    'public.set_brief_ready(uuid, uuid[], integer)',
    'public.set_brief_status(uuid, text, text)'
  ] loop
    execute format('revoke execute on function %s from public, anon', f);
    execute format('grant execute on function %s to authenticated, service_role', f);
  end loop;
end;
$$;
revoke execute on function public.lead_gate(uuid, uuid, uuid) from public, anon, authenticated;
