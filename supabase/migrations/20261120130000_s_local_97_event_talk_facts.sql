-- S-local-97 (19 Nov 2026, owner approved: "turn kept event talks into facts"; "event pages count as title proof
-- for Decision maker"; remediation, pre-approved). Owner decision 23 (Auto-accept with Undo), rule 9.6.
--
-- The Auto-accept job turns a kept event appearance (speaker / panellist, with its organiser page and words) into a
-- fact through the review screen's own path (propose_answer → create_claim / add_evidence → decide_answer), so every
-- fact sits in the account's batch with Keep / Undo. What it needs from the database:
-- 1. link_appearance_proof(appearance, claim): the appearance points at the fact that proves it
--    (event_appearance.evidence_claim_id), only when it has none, only a live person_role / appearance fact of the
--    same person, only a kept row. evidence.write, audited (inside a batch the audit row carries it).
-- 2. job switch auto_accept_events, created OFF: the event-talk step of the Auto-accept job.

create or replace function public.link_appearance_proof(p_appearance_id uuid, p_claim_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_app public.event_appearance%rowtype;
begin
  perform public.require_permission('evidence.write');
  select * into v_app from public.event_appearance where id = p_appearance_id for update;
  if not found then
    raise exception 'event appearance not found' using errcode = 'P0002';
  end if;
  if v_app.review_status <> 'kept' then
    raise exception 'only a kept event appearance takes a proof fact' using errcode = 'P0001', hint = 'not_kept';
  end if;
  if v_app.evidence_claim_id is not null then
    if v_app.evidence_claim_id = p_claim_id then
      return;
    end if;
    raise exception 'this event appearance already has a proof fact' using errcode = 'P0001', hint = 'already_proved';
  end if;
  perform 1 from public.claim c
   where c.id = p_claim_id and c.subject_person_id = v_app.person_id
     and c.claim_type in ('appearance', 'person_role') and c.status <> 'archived';
  if not found then
    raise exception 'the proof must be a live fact about this person' using errcode = 'P0001', hint = 'basis_fact';
  end if;
  update public.event_appearance set evidence_claim_id = p_claim_id, updated_at = now() where id = p_appearance_id;
  perform public.write_audit('event_appearance', p_appearance_id, 'evidence_claim_id', null, to_jsonb(p_claim_id),
    'ui', 'proof fact from the event talk (S-local-97)', v_app.source_item_id);
end;
$$;
revoke execute on function public.link_appearance_proof(uuid, uuid) from public, anon;
grant execute on function public.link_appearance_proof(uuid, uuid) to authenticated, service_role;
comment on function public.link_appearance_proof(uuid, uuid) is
  'S-local-97: a kept event appearance points at the fact that proves it (once; same person; live person_role / appearance). evidence.write, audited.';

insert into public.job_switch (job, enabled, note) values
  ('auto_accept_events', false, 'Auto-accept: kept event talks become facts (a drone talk proves drone work; a head title next to the name proves the job), in the account''s batch with Keep and Undo')
on conflict do nothing;
