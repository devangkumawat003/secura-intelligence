-- S-local-96 (19 Nov 2026, owner "Yes, build it"; remediation, pre-approved): a contact status from a rule.
-- Rule 9.6, owner decision 23 (Auto-accept with Undo), precedence ladder (a person always wins).
--
-- No reader prompt proposes a contact status yet, so the Auto-accept contact lane set nobody. A code rule
-- (extraction `rules/contact-status-rule.ts`) now suggests Champion / Decision maker from accepted facts, and the
-- Auto-accept job sets it through the same RPCs, inside the account's batch (Keep / Undo, S-local-51).
--
-- 1. champion.contact_status_origin gains 'rule' (set by the Auto-accept job from an accepted fact; before:
--    manual | ai). Screens say "Added automatically" (the Auto-accept words).
-- 2. set_contact_status / add_contact take p_basis_claim_id: the fact the status rests on. With it:
--    only inside an Auto-accept batch (current_accept_batch()), only Champion or Decision maker, the fact must be
--    a live person_role / appearance fact of this person at this account, Verified or Likely; never over a status
--    a person set (origin manual), never over Not relevant, never lower than the current status. The Champion
--    guard (Verified proof, S-local-33) still applies. The previous status is kept by the S-local-51 trigger, so
--    Undo restores it.

-- 1 ------------------------------------------------------------------------------------------------------
do $$
declare
  r record;
begin
  for r in select conname from pg_constraint
            where conrelid = 'public.champion'::regclass and contype = 'c'
              and pg_get_constraintdef(oid) ~ 'contact_status_origin = ANY' loop
    execute format('alter table public.champion drop constraint %I', r.conname);
  end loop;
end;
$$;
alter table public.champion add constraint champion_contact_status_origin_check
  check (contact_status_origin in ('manual', 'ai', 'rule'));
comment on column public.champion.contact_status_origin is
  'S-local-33 / S-local-96: manual (a person) | ai (a confirmed AI suggestion, contact_status_research_answer_id) | rule (the Auto-accept job from an accepted fact, in a batch with Undo).';

-- 2 ------------------------------------------------------------------------------------------------------
drop function if exists public.set_contact_status(uuid, text, text, uuid);
create or replace function public.set_contact_status(
  p_champion_id uuid,
  p_status text,
  p_reason text default null,
  p_research_answer_id uuid default null,
  p_basis_claim_id uuid default null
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
  v_rank_old integer;
  v_rank_new integer;
begin
  perform public.require_permission('evidence.write');
  if p_status is null or p_status not in ('champion', 'decision_maker', 'drone_advocate', 'not_relevant') then
    raise exception 'pick a status' using errcode = '22023';
  end if;
  select * into v_ch from public.champion where id = p_champion_id for update;
  if not found then
    raise exception 'contact not found' using errcode = 'P0002';
  end if;
  if p_research_answer_id is not null and p_basis_claim_id is not null then
    raise exception 'a status comes from an AI suggestion or from a fact, not both' using errcode = '22023';
  end if;
  if p_research_answer_id is not null then
    select * into v_ans from public.research_answer where id = p_research_answer_id for update;
    if not found or v_ans.field <> 'contact_status' or v_ans.person_id is distinct from v_ch.person_id
       or v_ans.account_id is distinct from v_ch.agency_account_id then
      raise exception 'the AI suggestion is not about this contact' using errcode = 'P0001', hint = 'answer_mismatch';
    end if;
    if (v_ans.value #>> '{}') is distinct from p_status then
      raise exception 'the AI suggestion proposes another status' using errcode = 'P0001', hint = 'answer_mismatch';
    end if;
  end if;
  if p_basis_claim_id is not null then
    if public.current_accept_batch() is null then
      raise exception 'only the Auto-accept job sets a status from a fact' using errcode = 'P0001', hint = 'not_auto_accept';
    end if;
    if p_status not in ('champion', 'decision_maker') then
      raise exception 'a fact sets only Champion or Decision maker' using errcode = '22023';
    end if;
    if v_ch.contact_status_origin = 'manual' then
      raise exception 'a person set this contact''s status' using errcode = 'P0001', hint = 'set_by_person';
    end if;
    if v_ch.contact_status = 'not_relevant' then
      raise exception 'this contact is Not relevant' using errcode = 'P0001', hint = 'set_by_person';
    end if;
    v_rank_old := case v_ch.contact_status when 'champion' then 3 when 'decision_maker' then 2 when 'drone_advocate' then 1 else -1 end;
    v_rank_new := case p_status when 'champion' then 3 else 2 end;
    if v_rank_new <= v_rank_old then
      raise exception 'the contact already has this status or a higher one' using errcode = 'P0001', hint = 'not_higher';
    end if;
    perform 1 from public.claim c
     where c.id = p_basis_claim_id
       and c.subject_person_id = v_ch.person_id
       and c.subject_account_id = v_ch.agency_account_id
       and c.claim_type in ('person_role', 'appearance')
       and c.status <> 'archived'
       and coalesce(c.confidence_override, c.confidence) in ('verified', 'likely');
    if not found then
      raise exception 'the fact is not a live Verified or Likely fact about this person at this account' using errcode = 'P0001', hint = 'basis_fact';
    end if;
  end if;
  if p_status = 'champion' and v_ch.evidence_claim_id is null then
    v_proof := public.contact_has_proof(v_ch.person_id, v_ch.agency_account_id);
  end if;

  update public.champion
     set contact_status = p_status,
         contact_status_origin = case when p_research_answer_id is not null then 'ai'
                                      when p_basis_claim_id is not null then 'rule'
                                      else 'manual' end,
         contact_status_research_answer_id = p_research_answer_id,
         contact_status_set_by = (select auth.uid()),
         contact_status_set_at = now(),
         evidence_claim_id = coalesce(evidence_claim_id, v_proof)
   where id = p_champion_id;

  if p_research_answer_id is not null and v_ans.status = 'proposed' then
    update public.research_answer
       set status = 'accepted', decided_by = (select auth.uid()), decided_at = now()
     where id = p_research_answer_id;
    perform public.write_audit('research_answer', p_research_answer_id, 'status', to_jsonb('proposed'::text),
      to_jsonb('accepted'::text), 'ui', 'contact status confirmed', v_ans.source_item_id);
  end if;

  perform public.write_audit('champion', p_champion_id, 'contact_status',
    to_jsonb(v_ch.contact_status), to_jsonb(p_status), 'ui',
    nullif(trim(concat_ws(' ', nullif(trim(coalesce(p_reason, '')), ''),
                          case when p_basis_claim_id is not null then '(fact ' || p_basis_claim_id::text || ')' end)), ''),
    null);
end;
$$;

drop function if exists public.add_contact(uuid, uuid, text, text, uuid);
create or replace function public.add_contact(
  p_person_id uuid,
  p_account_id uuid,
  p_status text,
  p_reason text default null,
  p_research_answer_id uuid default null,
  p_basis_claim_id uuid default null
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
  perform public.set_contact_status(v_id, p_status, p_reason, p_research_answer_id, p_basis_claim_id);
  return v_id;
end;
$$;

do $$
declare
  f text;
begin
  foreach f in array array[
    'public.set_contact_status(uuid, text, text, uuid, uuid)',
    'public.add_contact(uuid, uuid, text, text, uuid, uuid)'
  ] loop
    execute format('revoke execute on function %s from public, anon', f);
    execute format('grant execute on function %s to authenticated, service_role', f);
  end loop;
end;
$$;

comment on function public.set_contact_status(uuid, text, text, uuid, uuid) is
  'S-local-33/43/96: member+ (evidence.write), audited. p_research_answer_id = a confirmed AI suggestion (origin ai); p_basis_claim_id = the accepted fact a rule-set status rests on (origin rule; Auto-accept batch only, Champion / Decision maker only, never over a person, never lower).';
comment on function public.add_contact(uuid, uuid, text, text, uuid, uuid) is
  'S-local-33/96: create the contact (champion row) if needed, then set_contact_status.';
