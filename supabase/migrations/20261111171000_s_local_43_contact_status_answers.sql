-- S-local-43 (V7-10d, approved under the V7 go-ahead, owner 10 Nov 2026; S-local-33 already named the
-- research_answer field `contact_status` and set_contact_status(…, p_research_answer_id)).
--
-- The page reader (reader v4) proposes a contact status as a research_answer row (question people,
-- field contact_status, value champion / decision_maker / drone_advocate). It is decided on the
-- Contact record (Confirm status), never on the account review screen, so:
-- 1. research_answer: an accepted contact_status row needs no claim (it sets champion.contact_status,
--    not a fact); every other accepted row still needs its claim.
-- 2. set_contact_status: confirming with the AI suggestion marks that suggestion accepted by the person
--    (FR-AIC-4: every accepted row records who accepted it). Setting another status by hand leaves the
--    suggestion as it is.
-- 3. v_review_queue leaves contact_status rows out (they are not account facts to review).

-- 1 ------------------------------------------------------------------------------------------------
alter table public.research_answer drop constraint research_answer_check3;
alter table public.research_answer add constraint research_answer_check3
  check (status not in ('accepted', 'edited') or claim_id is not null or field = 'contact_status');

-- 2 ------------------------------------------------------------------------------------------------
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
    select * into v_ans from public.research_answer where id = p_research_answer_id for update;
    if not found or v_ans.field <> 'contact_status' or v_ans.person_id is distinct from v_ch.person_id
       or v_ans.account_id is distinct from v_ch.agency_account_id then
      raise exception 'the AI suggestion is not about this contact' using errcode = 'P0001', hint = 'answer_mismatch';
    end if;
    if (v_ans.value #>> '{}') is distinct from p_status then
      raise exception 'the AI suggestion proposes another status' using errcode = 'P0001', hint = 'answer_mismatch';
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

  if p_research_answer_id is not null and v_ans.status = 'proposed' then
    update public.research_answer
       set status = 'accepted', decided_by = (select auth.uid()), decided_at = now()
     where id = p_research_answer_id;
    perform public.write_audit('research_answer', p_research_answer_id, 'status', to_jsonb('proposed'::text),
      to_jsonb('accepted'::text), 'ui', 'contact status confirmed', v_ans.source_item_id);
  end if;

  perform public.write_audit('champion', p_champion_id, 'contact_status',
    to_jsonb(v_ch.contact_status), to_jsonb(p_status), 'ui', nullif(trim(coalesce(p_reason, '')), ''), null);
end;
$$;

-- 3 ------------------------------------------------------------------------------------------------
create or replace view public.v_review_queue
with (security_invoker = true) as
select r.account_id,
       a.canonical_name,
       a.country_code,
       count(*) as open_answers,
       count(*) filter (where r.question = any (array['dock'::text, 'stage'::text])) as lead_answers,
       count(*) filter (where r.verifier_verdict = any (array['wrong'::text, 'not_supported'::text])) as flagged_answers,
       min(r.created_at) as oldest_at,
       max(r.created_at) as newest_at,
       (select c.systems from public.v_account_crm c where c.account_id = r.account_id) as crm_systems
  from public.research_answer r
  join public.account a on a.id = r.account_id
 where r.status = 'proposed' and a.merged_into_id is null and r.field <> 'contact_status'
 group by r.account_id, a.canonical_name, a.country_code;
