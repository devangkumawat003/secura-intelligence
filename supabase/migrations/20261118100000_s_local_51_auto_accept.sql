-- S-local-51 — Auto-accept with Undo (owner decision 23, 17 Nov 2026; approved 18 Nov 2026).
--
-- The Auto-accept job signs in as one app_user (`auto-accept@flytbase.com`, role approver, created by
-- scripts/dev/create-auto-accept-user.ts) and calls the SAME write RPCs a person uses (create_claim,
-- add_evidence, decide_answer, set_contact_status / add_contact, verify_employment, link_mention,
-- qualify_lead). authorize(), RLS and the RPC signatures do not change.
--
-- How rows are tied to a batch: the job sends its batch id in the `x-accept-batch` request header (or,
-- inside SQL, `set_config('app.accept_batch', …, true)`). public.current_accept_batch() returns it only when
-- the batch is pending AND was opened by the signed-in user, so a person can never tag rows into a batch.
-- BEFORE triggers on research_answer, claim, claim_evidence, lead, employment, person_email and champion
-- copy it into the row's accept_batch_id (a person's later write clears it: "a person always wins"), and
-- write_audit() stamps it on every audit row (actor_source 'job'). The audit rows are the batch's history:
-- the previous contact status and job check are kept there, and Undo restores them.
--
-- 1. auto_accept_batch, auto_accept_item_review (+ RLS)        6. v_auto_accept_item (one row per item)
-- 2. accept_batch_id columns; research_answer 'undone';         7. begin / finish batch (Auto-accept user only)
--    lead disqualify reason 'undone'                            8. undo / keep (item, batch, all for an account)
-- 3. current_accept_batch(), write_audit() stamps the batch      9. job_switch rows; set_job_switch by the job
-- 4. tagging triggers                                          10. v_ai_acceptance undone/kept, ai_budget v5,
-- 5. propose_answer treats 'undone' like 'rejected'                nav_counts().accounts_pending_auto

-- 1 ------------------------------------------------------------------------------------------------------
create table public.auto_accept_batch (
  id uuid primary key default gen_random_uuid(),
  account_id uuid not null references public.account (id),
  run_ref uuid references public.job_run (id),
  created_at timestamptz not null default now(),
  created_by uuid not null default auth.uid() references public.app_user (id),
  review_state text not null default 'pending' check (review_state in ('pending', 'kept', 'undone')),
  reviewed_by uuid references public.app_user (id),
  reviewed_at timestamptz,
  undo_reason text,
  items integer not null default 0 check (items >= 0),
  check ((review_state = 'pending') = (reviewed_at is null)),
  unique (account_id, run_ref)
);
comment on table public.auto_accept_batch is
  'S-local-51 / decision 23: what one Auto-accept run accepted for one account. Written only by begin_accept_batch, finish_accept_batch and the keep/undo RPCs.';
create index auto_accept_batch_pending_idx on public.auto_accept_batch (account_id) where review_state = 'pending';

-- A person's Keep or Undo of one item of a batch (final).
create table public.auto_accept_item_review (
  id uuid primary key default gen_random_uuid(),
  batch_id uuid not null references public.auto_accept_batch (id),
  kind text not null check (kind in ('fact', 'contact_status', 'email', 'employment', 'name', 'lead')),
  ref_id uuid not null,
  review_state text not null check (review_state in ('kept', 'undone')),
  reviewed_by uuid references public.app_user (id),
  reviewed_at timestamptz not null default now(),
  reason text,
  unique (batch_id, kind, ref_id)
);
comment on table public.auto_accept_item_review is
  'S-local-51: Keep / Undo per item of an Auto-accept batch (kind + the row it is about). Final: never re-decided.';

alter table public.auto_accept_batch enable row level security;
alter table public.auto_accept_item_review enable row level security;
create policy auto_accept_batch_read on public.auto_accept_batch
  for select to authenticated using ((select public.authorize('evidence.write')));
create policy auto_accept_item_review_read on public.auto_accept_item_review
  for select to authenticated using ((select public.authorize('evidence.write')));
revoke all on public.auto_accept_batch, public.auto_accept_item_review from anon;
revoke insert, update, delete on public.auto_accept_batch, public.auto_accept_item_review from authenticated;
grant select on public.auto_accept_batch, public.auto_accept_item_review to authenticated;

-- 2 ------------------------------------------------------------------------------------------------------
alter table public.research_answer add column accept_batch_id uuid references public.auto_accept_batch (id);
alter table public.claim add column accept_batch_id uuid references public.auto_accept_batch (id);
alter table public.claim_evidence add column accept_batch_id uuid references public.auto_accept_batch (id);
alter table public.lead add column accept_batch_id uuid references public.auto_accept_batch (id);
alter table public.employment add column accept_batch_id uuid references public.auto_accept_batch (id);
alter table public.person_email add column accept_batch_id uuid references public.auto_accept_batch (id);
-- The "contact status history row" of the spec: the contact status itself carries the batch that set it
-- last; the previous value is in audit_log (field 'contact_status_prev').
alter table public.champion add column contact_status_accept_batch_id uuid references public.auto_accept_batch (id);
alter table public.audit_log add column accept_batch_id uuid references public.auto_accept_batch (id);

create index research_answer_accept_batch_idx on public.research_answer (accept_batch_id) where accept_batch_id is not null;
create index claim_evidence_accept_batch_idx on public.claim_evidence (accept_batch_id) where accept_batch_id is not null;
create index audit_log_accept_batch_idx on public.audit_log (accept_batch_id, entity_table) where accept_batch_id is not null;

alter table public.research_answer drop constraint research_answer_status_check;
alter table public.research_answer add constraint research_answer_status_check
  check (status in ('proposed', 'accepted', 'edited', 'rejected', 'undone'));
comment on column public.research_answer.status is
  'proposed | accepted | edited | rejected | undone (S-local-51: accepted automatically, then undone by a person; never proposed again)';

alter table public.lead drop constraint lead_disqualify_reason_check;
alter table public.lead add constraint lead_disqualify_reason_check
  check (disqualify_reason is null or disqualify_reason in
    ('wrong_unit', 'dock_decommissioned', 'champion_unreachable', 'existing_relationship', 'other', 'undone'));

-- 3 ------------------------------------------------------------------------------------------------------
create or replace function public.auto_accept_email()
returns text language sql immutable set search_path = '' as $$ select 'auto-accept@flytbase.com'::text $$;

create or replace function public.is_auto_accept_user()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.app_user u
                  where u.id = (select auth.uid()) and lower(u.email) = public.auto_accept_email() and u.active);
$$;

-- The pending batch the current request writes for (header x-accept-batch or app.accept_batch), or null.
create or replace function public.current_accept_batch()
returns uuid
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_raw text := nullif(current_setting('app.accept_batch', true), '');
  v_id uuid;
begin
  if v_raw is null then
    begin
      v_raw := nullif(current_setting('request.headers', true), '')::json ->> 'x-accept-batch';
    exception when others then
      v_raw := null;
    end;
  end if;
  if v_raw is null or v_raw !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
    return null;
  end if;
  select b.id into v_id from public.auto_accept_batch b
   where b.id = v_raw::uuid and b.review_state = 'pending' and b.created_by = (select auth.uid());
  return v_id;
end;
$$;
revoke execute on function public.current_accept_batch() from public, anon;

-- Same signature as P1; adds the batch and marks batch writes as the job's.
create or replace function public.write_audit(
  p_entity_table text,
  p_entity_id uuid,
  p_field text,
  p_old jsonb,
  p_new jsonb,
  p_actor_source text default 'ui',
  p_reason text default null,
  p_source_item_id uuid default null
)
returns void
language sql
security definer
set search_path = ''
as $$
  insert into public.audit_log
    (entity_table, entity_id, field, old_value, new_value,
     actor_user_id, actor_source, reason, source_item_id, accept_batch_id)
  select p_entity_table, p_entity_id, p_field, p_old, p_new,
         (select auth.uid()), case when b.id is not null then 'job' else p_actor_source end,
         p_reason, p_source_item_id, b.id
    from (select public.current_accept_batch() as id) b;
$$;
revoke execute on function public.write_audit(text, uuid, text, jsonb, jsonb, text, text, uuid)
  from public, anon, authenticated;

-- 4 ------------------------------------------------------------------------------------------------------
-- Inserts made for a batch carry it (claim, claim_evidence, lead, person_email, employment).
create or replace function public.tg_accept_batch_on_insert()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  new.accept_batch_id := public.current_accept_batch();
  return new;
end;
$$;
create trigger claim_accept_batch before insert on public.claim
  for each row execute function public.tg_accept_batch_on_insert();
create trigger claim_evidence_accept_batch before insert on public.claim_evidence
  for each row execute function public.tg_accept_batch_on_insert();
create trigger lead_accept_batch before insert on public.lead
  for each row execute function public.tg_accept_batch_on_insert();
create trigger person_email_accept_batch before insert on public.person_email
  for each row execute function public.tg_accept_batch_on_insert();
create trigger employment_accept_batch before insert on public.employment
  for each row execute function public.tg_accept_batch_on_insert();

-- An email status set for a batch carries it; a person's later change clears it.
create or replace function public.tg_person_email_status_batch()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.status is distinct from old.status or new.verified_at is distinct from old.verified_at then
    new.accept_batch_id := public.current_accept_batch();
  end if;
  return new;
end;
$$;
create trigger person_email_status_batch before update of status on public.person_email
  for each row execute function public.tg_person_email_status_batch();

-- A job check made for a batch keeps the previous check in audit_log; a person's later check clears the tag.
create or replace function public.tg_employment_verify_batch()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  v_b uuid;
begin
  if new.last_verified_at is distinct from old.last_verified_at then
    v_b := public.current_accept_batch();
    if v_b is not null then
      perform public.write_audit('employment', new.id, 'verification_prev',
        jsonb_build_object('last_verified_at', old.last_verified_at, 'verified_by_claim_id', old.verified_by_claim_id),
        null, 'job', 'previous job check (S-local-51)', null);
    end if;
    new.accept_batch_id := v_b;
  end if;
  return new;
end;
$$;
create trigger employment_verify_batch before update of last_verified_at on public.employment
  for each row execute function public.tg_employment_verify_batch();

-- A contact status set for a batch keeps the previous one in audit_log; a person's later change clears it.
create or replace function public.tg_champion_status_batch()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  v_b uuid := public.current_accept_batch();
begin
  if tg_op = 'UPDATE' and v_b is not null then
    perform public.write_audit('champion', new.id, 'contact_status_prev',
      jsonb_build_object('contact_status', old.contact_status, 'contact_status_origin', old.contact_status_origin,
        'contact_status_research_answer_id', old.contact_status_research_answer_id,
        'contact_status_set_by', old.contact_status_set_by, 'contact_status_set_at', old.contact_status_set_at,
        'evidence_claim_id', old.evidence_claim_id),
      null, 'job', 'previous contact status (S-local-51)', null);
  end if;
  new.contact_status_accept_batch_id := v_b;
  return new;
end;
$$;
create trigger champion_accept_batch before insert or update of contact_status on public.champion
  for each row execute function public.tg_champion_status_batch();

-- An answer accepted for a batch carries it; a parked answer moved to an account by a batch's name link
-- is recorded (audit field 'mention_id') so Undo can move it back.
create or replace function public.tg_research_answer_batch()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  v_b uuid;
begin
  if new.status is distinct from old.status and new.status in ('accepted', 'edited') then
    new.accept_batch_id := public.current_accept_batch();
  end if;
  if old.mention_id is not null and new.mention_id is null and old.account_id is null and new.account_id is not null then
    v_b := public.current_accept_batch();
    if v_b is not null then
      perform public.write_audit('research_answer', new.id, 'mention_id', to_jsonb(old.mention_id), to_jsonb(new.account_id),
        'job', 'moved with the name link (S-local-51)', new.source_item_id);
    end if;
  end if;
  return new;
end;
$$;
create trigger research_answer_accept_batch before update on public.research_answer
  for each row execute function public.tg_research_answer_batch();

revoke execute on function public.tg_accept_batch_on_insert(), public.tg_person_email_status_batch(),
  public.tg_employment_verify_batch(), public.tg_champion_status_batch(), public.tg_research_answer_batch()
  from public, anon, authenticated;

-- 5 ------------------------------------------------------------------------------------------------------
-- Latest body (20261101130000_translations) with one change: an undone answer is never proposed again.
create or replace function public.propose_answer(p_account_id uuid, p_question text, p_field text, p_value jsonb, p_words text, p_source_item_id uuid, p_quote_start integer, p_quote_end integer, p_origin text, p_person_id uuid default null::uuid, p_group_key text default null::text, p_ai_run_id uuid default null::uuid, p_verifier_verdict text default null::text, p_verifier_note text default null::text, p_mention_id uuid default null::uuid, p_words_en text default null::text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
begin
  if not public.is_service_role() then
    perform public.require_permission('evidence.write');
  end if;
  if p_account_id is null and p_mention_id is null then
    raise exception 'a suggestion needs an account or a pending name' using errcode = '22023';
  end if;
  if exists (select 1 from public.research_answer r
             where r.account_id is not distinct from p_account_id and r.mention_id is not distinct from p_mention_id
               and r.field = p_field and r.value = coalesce(p_value, '{}'::jsonb)
               and r.source_item_id = p_source_item_id and r.status in ('rejected', 'undone')) then
    return null;
  end if;
  select r.id into v_id from public.research_answer r
   where r.account_id is not distinct from p_account_id and r.mention_id is not distinct from p_mention_id
     and r.field = p_field and r.value = coalesce(p_value, '{}'::jsonb)
     and r.source_item_id = p_source_item_id and r.status = 'proposed'
     and r.person_id is not distinct from p_person_id;
  if v_id is not null then
    if p_words_en is not null then
      update public.research_answer set words_en = coalesce(words_en, p_words_en) where id = v_id;
    end if;
    return v_id;
  end if;
  insert into public.research_answer (account_id, mention_id, person_id, question, field, value, words, words_en, source_item_id,
    quote_start, quote_end, group_key, origin, ai_run_id, verifier_verdict, verifier_note)
  values (p_account_id, p_mention_id, p_person_id, p_question, trim(p_field), coalesce(p_value, '{}'::jsonb), trim(p_words), nullif(trim(coalesce(p_words_en, '')), ''),
    p_source_item_id, p_quote_start, p_quote_end, p_group_key, p_origin, p_ai_run_id, p_verifier_verdict, p_verifier_note)
  returning id into v_id;
  perform public.write_audit('research_answer', v_id, null, null,
    jsonb_build_object('account', p_account_id, 'mention', p_mention_id, 'question', p_question, 'field', p_field, 'origin', p_origin),
    case when p_origin = 'ai' then 'ai_agent' when public.is_service_role() then 'job' else 'ui' end, null, p_source_item_id);
  return v_id;
end;
$$;

-- 6 ------------------------------------------------------------------------------------------------------
-- One row per thing a batch did: a fact (claim), a contact status (champion), an email, a job check
-- (employment), a name link (mention) or an MQL (lead). Built from the rows and audit rows the batch
-- tagged; runs as its owner (audit_log is approver-only) but only for users with evidence.write.
create or replace view public.v_auto_accept_item as
with items as (
  select ra.accept_batch_id as batch_id, 'fact'::text as kind, ra.claim_id as ref_id,
         array_agg(ra.id order by ra.created_at) as answer_ids, min(ra.decided_at) as accepted_at
    from public.research_answer ra
   where ra.accept_batch_id is not null and ra.field <> 'contact_status' and ra.claim_id is not null
   group by ra.accept_batch_id, ra.claim_id
  union all
  select al.accept_batch_id, 'contact_status', al.entity_id,
         coalesce((select array_agg(ra.id order by ra.created_at)
                     from public.research_answer ra
                     join public.champion ch on ch.id = al.entity_id
                    where ra.accept_batch_id = al.accept_batch_id and ra.field = 'contact_status'
                      and ra.person_id = ch.person_id and ra.account_id = ch.agency_account_id), '{}'::uuid[]),
         min(al.at)
    from public.audit_log al
   where al.accept_batch_id is not null and al.entity_table = 'champion' and al.field = 'contact_status'
   group by al.accept_batch_id, al.entity_id
  union all
  select al.accept_batch_id, 'email', al.entity_id, '{}'::uuid[], min(al.at)
    from public.audit_log al
   where al.accept_batch_id is not null and al.entity_table = 'person_email' and (al.field is null or al.field = 'status')
   group by al.accept_batch_id, al.entity_id
  union all
  select al.accept_batch_id, 'employment', al.entity_id, '{}'::uuid[], min(al.at)
    from public.audit_log al
   where al.accept_batch_id is not null and al.entity_table = 'employment' and (al.field is null or al.field = 'last_verified_at')
   group by al.accept_batch_id, al.entity_id
  union all
  select al.accept_batch_id, 'name', al.entity_id, '{}'::uuid[], min(al.at)
    from public.audit_log al
   where al.accept_batch_id is not null and al.entity_table = 'mention' and al.field = 'resolution'
     and al.new_value = to_jsonb('linked'::text)
   group by al.accept_batch_id, al.entity_id
  union all
  select al.accept_batch_id, 'lead', al.entity_id, '{}'::uuid[], min(al.at)
    from public.audit_log al
   where al.accept_batch_id is not null and al.entity_table = 'lead' and al.field = 'status'
     and al.old_value is null and al.new_value = to_jsonb('qualified'::text)
   group by al.accept_batch_id, al.entity_id
)
select i.batch_id, b.account_id, i.kind, i.ref_id, i.answer_ids, i.accepted_at,
       coalesce(r.review_state, 'pending') as review_state, r.reviewed_by, r.reviewed_at, r.reason
  from items i
  join public.auto_accept_batch b on b.id = i.batch_id
  left join public.auto_accept_item_review r on r.batch_id = i.batch_id and r.kind = i.kind and r.ref_id = i.ref_id
 where (select public.authorize('evidence.write'));
comment on view public.v_auto_accept_item is 'S-local-51: one row per item an Auto-accept batch added (fact, contact_status, email, employment, name, lead), with its Keep/Undo state.';
revoke all on public.v_auto_accept_item from anon;
grant select on public.v_auto_accept_item to authenticated;

-- 7 ------------------------------------------------------------------------------------------------------
create or replace function public.begin_accept_batch(p_account_id uuid, p_run_ref uuid default null)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
begin
  perform public.require_permission('evidence.write');
  if not public.is_auto_accept_user() then
    raise exception 'only the Auto-accept user opens a batch' using errcode = '42501';
  end if;
  perform 1 from public.account where id = p_account_id and merged_into_id is null;
  if not found then
    raise exception 'account not found' using errcode = 'P0002';
  end if;
  select id into v_id from public.auto_accept_batch
   where account_id = p_account_id and run_ref is not distinct from p_run_ref and review_state = 'pending'
     and p_run_ref is not null;
  if v_id is not null then
    return v_id;
  end if;
  insert into public.auto_accept_batch (account_id, run_ref) values (p_account_id, p_run_ref) returning id into v_id;
  perform public.write_audit('auto_accept_batch', v_id, null, null,
    jsonb_build_object('account', p_account_id, 'run', p_run_ref), 'job', 'Auto-accept run', null);
  return v_id;
end;
$$;

create or replace function public.finish_accept_batch(p_batch_id uuid)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_n integer;
begin
  perform public.require_permission('evidence.write');
  if not public.is_auto_accept_user() then
    raise exception 'only the Auto-accept user closes its batch' using errcode = '42501';
  end if;
  perform 1 from public.auto_accept_batch where id = p_batch_id and created_by = (select auth.uid()) for update;
  if not found then
    raise exception 'batch not found' using errcode = 'P0002';
  end if;
  select count(*) into v_n from public.v_auto_accept_item where batch_id = p_batch_id;
  update public.auto_accept_batch set items = v_n where id = p_batch_id;
  return v_n;
end;
$$;

-- 8 ------------------------------------------------------------------------------------------------------
-- Batch state once no item is pending: undone if anything was undone, else kept.
create or replace function public.aa_settle_batch(p_batch_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_state text;
  v_reason text;
begin
  if exists (select 1 from public.v_auto_accept_item where batch_id = p_batch_id and review_state = 'pending') then
    return;
  end if;
  select case when bool_or(r.review_state = 'undone') then 'undone' else 'kept' end,
         (array_agg(r.reason order by r.reviewed_at desc) filter (where r.review_state = 'undone'))[1]
    into v_state, v_reason
    from public.auto_accept_item_review r where r.batch_id = p_batch_id;
  update public.auto_accept_batch
     set review_state = coalesce(v_state, 'kept'), reviewed_by = (select auth.uid()), reviewed_at = now(),
         undo_reason = v_reason,
         items = greatest(items, (select count(*) from public.v_auto_accept_item where batch_id = p_batch_id))
   where id = p_batch_id and review_state = 'pending';
  if found then
    perform public.write_audit('auto_accept_batch', p_batch_id, 'review_state', to_jsonb('pending'::text),
      to_jsonb(coalesce(v_state, 'kept')), 'ui', v_reason, null);
  end if;
end;
$$;

-- Undoes one item of a batch. p_strict: raise instead of keeping a name that other accepted suggestions use.
-- Returns 'undone', or 'kept' when the item could not be undone without undoing a person's decision.
create or replace function public.aa_undo_item(p_batch_id uuid, p_kind text, p_ref_id uuid, p_reason text, p_strict boolean)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_note text := coalesce(nullif(trim(p_reason), ''), 'Undone');
  v_why text := 'undone: ' || coalesce(nullif(trim(p_reason), ''), 'Undone');
  v_outcome text := 'undone';
  v_bot uuid;
  r record;
  v_prev jsonb;
  v_field text;
  v_old_status text;
  v_ch public.champion%rowtype;
  v_pe public.person_email%rowtype;
  v_e public.employment%rowtype;
  v_m public.mention%rowtype;
  v_lead public.lead%rowtype;
begin
  if exists (select 1 from public.auto_accept_item_review x
              where x.batch_id = p_batch_id and x.kind = p_kind and x.ref_id = p_ref_id) then
    raise exception 'this item was already kept or undone' using errcode = 'P0001', hint = 'already_reviewed';
  end if;
  select created_by into v_bot from public.auto_accept_batch where id = p_batch_id;

  if p_kind = 'lead' then
    perform public.require_permission('lead.qualify');
    select * into v_lead from public.lead where id = p_ref_id for update;
    if found and v_lead.accept_batch_id = p_batch_id and v_lead.status <> 'disqualified' then
      update public.lead
         set status = 'disqualified', disqualify_reason = 'undone', disqualify_note = v_note,
             disqualified_by = v_uid, disqualified_at = now()
       where id = p_ref_id;
      perform public.write_audit('lead', p_ref_id, 'status', to_jsonb(v_lead.status), to_jsonb('disqualified'::text),
        'ui', v_why, null);
    end if;

  elsif p_kind = 'fact' then
    -- The batch's MQL rests on what it accepted: close it first.
    for r in select i.ref_id from public.v_auto_accept_item i
              where i.batch_id = p_batch_id and i.kind = 'lead' and i.review_state = 'pending' loop
      perform public.aa_undo_item(p_batch_id, 'lead', r.ref_id, p_reason, false);
    end loop;
    select status into v_old_status from public.claim where id = p_ref_id for update;
    for r in select e.id, e.claim_id, e.quote, e.stance, e.source_item_id from public.claim_evidence e
              where e.claim_id = p_ref_id and e.accept_batch_id = p_batch_id loop
      delete from public.claim_evidence where id = r.id;
      perform public.write_audit('claim_evidence', r.id, null,
        jsonb_build_object('claim', r.claim_id, 'quote', r.quote, 'stance', r.stance), null, 'ui', v_why, r.source_item_id);
    end loop;
    -- A fact left with no proof is set aside (never deleted); one a person also proved stays.
    if v_old_status is not null and v_old_status <> 'archived'
       and not exists (select 1 from public.claim_evidence e where e.claim_id = p_ref_id) then
      update public.claim set status = 'archived' where id = p_ref_id;
      perform public.write_audit('claim', p_ref_id, 'triage', jsonb_build_object('status', v_old_status),
        jsonb_build_object('status', 'archived'), 'ui', v_why, null);
    end if;
    for r in select ra.id, ra.status from public.research_answer ra
              where ra.accept_batch_id = p_batch_id and ra.claim_id = p_ref_id and ra.field <> 'contact_status'
                and ra.status in ('accepted', 'edited') loop
      update public.research_answer set status = 'undone', reason_note = v_note, decided_by = v_uid, decided_at = now()
       where id = r.id;
      perform public.write_audit('research_answer', r.id, 'status', to_jsonb(r.status), to_jsonb('undone'::text), 'ui', v_note, null);
    end loop;

  elsif p_kind = 'contact_status' then
    for r in select i.ref_id from public.v_auto_accept_item i
              where i.batch_id = p_batch_id and i.kind = 'lead' and i.review_state = 'pending' loop
      perform public.aa_undo_item(p_batch_id, 'lead', r.ref_id, p_reason, false);
    end loop;
    select * into v_ch from public.champion where id = p_ref_id for update;
    -- A person changed it since: their value stands.
    if found and v_ch.contact_status_accept_batch_id = p_batch_id then
      select al.old_value into v_prev from public.audit_log al
       where al.accept_batch_id = p_batch_id and al.entity_table = 'champion' and al.entity_id = p_ref_id
         and al.field = 'contact_status_prev'
       order by al.at asc limit 1;
      update public.champion
         set contact_status = v_prev ->> 'contact_status',
             contact_status_origin = v_prev ->> 'contact_status_origin',
             contact_status_research_answer_id = (v_prev ->> 'contact_status_research_answer_id')::uuid,
             contact_status_set_by = (v_prev ->> 'contact_status_set_by')::uuid,
             contact_status_set_at = (v_prev ->> 'contact_status_set_at')::timestamptz,
             evidence_claim_id = case when v_prev is null then evidence_claim_id else (v_prev ->> 'evidence_claim_id')::uuid end
       where id = p_ref_id;
      perform public.write_audit('champion', p_ref_id, 'contact_status', to_jsonb(v_ch.contact_status),
        coalesce(v_prev -> 'contact_status', 'null'::jsonb), 'ui', v_why, null);
    end if;
    for r in select ra.id, ra.status from public.research_answer ra
              where ra.accept_batch_id = p_batch_id and ra.field = 'contact_status' and ra.status in ('accepted', 'edited')
                and ra.person_id = v_ch.person_id and ra.account_id = v_ch.agency_account_id loop
      update public.research_answer set status = 'undone', reason_note = v_note, decided_by = v_uid, decided_at = now()
       where id = r.id;
      perform public.write_audit('research_answer', r.id, 'status', to_jsonb(r.status), to_jsonb('undone'::text), 'ui', v_note, null);
    end loop;

  elsif p_kind = 'email' then
    for r in select i.ref_id from public.v_auto_accept_item i
              where i.batch_id = p_batch_id and i.kind = 'lead' and i.review_state = 'pending' loop
      perform public.aa_undo_item(p_batch_id, 'lead', r.ref_id, p_reason, false);
    end loop;
    select * into v_pe from public.person_email where id = p_ref_id for update;
    if found and v_pe.accept_batch_id = p_batch_id then
      select al.field, al.old_value into v_field, v_prev from public.audit_log al
       where al.accept_batch_id = p_batch_id and al.entity_table = 'person_email' and al.entity_id = p_ref_id
       order by al.at asc limit 1;
      if v_field is null then
        -- Added by the batch: it no longer counts as a valid address (no hard delete).
        update public.person_email set status = 'risky', verified_by = null, verified_at = null where id = p_ref_id;
        perform public.write_audit('person_email', p_ref_id, 'status', to_jsonb(v_pe.status), to_jsonb('risky'::text), 'ui', v_why, null);
      else
        update public.person_email set status = coalesce(v_prev #>> '{}', status) where id = p_ref_id;
        perform public.write_audit('person_email', p_ref_id, 'status', to_jsonb(v_pe.status), v_prev, 'ui', v_why, null);
      end if;
    end if;

  elsif p_kind = 'employment' then
    for r in select i.ref_id from public.v_auto_accept_item i
              where i.batch_id = p_batch_id and i.kind = 'lead' and i.review_state = 'pending' loop
      perform public.aa_undo_item(p_batch_id, 'lead', r.ref_id, p_reason, false);
    end loop;
    select * into v_e from public.employment where id = p_ref_id for update;
    if found and v_e.accept_batch_id = p_batch_id then
      select al.old_value into v_prev from public.audit_log al
       where al.accept_batch_id = p_batch_id and al.entity_table = 'employment' and al.entity_id = p_ref_id
         and al.field = 'verification_prev'
       order by al.at asc limit 1;
      if v_prev is not null then
        update public.employment
           set last_verified_at = (v_prev ->> 'last_verified_at')::timestamptz,
               verified_by_claim_id = (v_prev ->> 'verified_by_claim_id')::uuid
         where id = p_ref_id;
        perform public.write_audit('employment', p_ref_id, 'last_verified_at', to_jsonb(v_e.last_verified_at),
          v_prev -> 'last_verified_at', 'ui', v_why, null);
      elsif v_e.end_date is null then
        -- A job the batch added: ended, never deleted.
        update public.employment set end_date = current_date, accept_batch_id = null where id = p_ref_id;
        perform public.write_audit('employment', p_ref_id, 'end_date', null, to_jsonb(current_date), 'ui', v_why, null);
      end if;
    end if;

  elsif p_kind = 'name' then
    select * into v_m from public.mention where id = p_ref_id for update;
    if found and v_m.resolution = 'linked' and v_m.resolved_by is not distinct from v_bot then
      -- Suggestions that moved with the link and were accepted by a person (or kept) depend on it.
      if exists (
        select 1 from public.audit_log al
          join public.research_answer ra on ra.id = al.entity_id
         where al.accept_batch_id = p_batch_id and al.entity_table = 'research_answer' and al.field = 'mention_id'
           and al.old_value = to_jsonb(p_ref_id)
           and ra.status in ('accepted', 'edited')
           and (ra.accept_batch_id is distinct from p_batch_id
                or exists (select 1 from public.auto_accept_item_review x
                            where x.batch_id = p_batch_id and x.kind = 'fact' and x.ref_id = ra.claim_id and x.review_state = 'kept')))
      then
        if p_strict then
          raise exception 'suggestions accepted under this name depend on the link' using errcode = 'P0001', hint = 'name_in_use';
        end if;
        v_outcome := 'kept';
      else
        for r in select i.ref_id from public.v_auto_accept_item i
                  where i.batch_id = p_batch_id and i.kind = 'lead' and i.review_state = 'pending' loop
          perform public.aa_undo_item(p_batch_id, 'lead', r.ref_id, p_reason, false);
        end loop;
        -- The batch's facts made from suggestions that came with the name go first.
        for r in select distinct ra.claim_id from public.audit_log al
                   join public.research_answer ra on ra.id = al.entity_id
                  where al.accept_batch_id = p_batch_id and al.entity_table = 'research_answer' and al.field = 'mention_id'
                    and al.old_value = to_jsonb(p_ref_id) and ra.accept_batch_id = p_batch_id
                    and ra.status in ('accepted', 'edited') and ra.claim_id is not null
                    and not exists (select 1 from public.auto_accept_item_review x
                                     where x.batch_id = p_batch_id and x.kind = 'fact' and x.ref_id = ra.claim_id) loop
          perform public.aa_undo_item(p_batch_id, 'fact', r.claim_id, p_reason, false);
        end loop;
        select al.old_value into v_prev from public.audit_log al
         where al.accept_batch_id = p_batch_id and al.entity_table = 'mention' and al.entity_id = p_ref_id and al.field = 'resolution'
         order by al.at asc limit 1;
        update public.mention
           set resolution = coalesce(nullif(v_prev #>> '{}', 'linked'), 'review'), resolved_account_id = null, resolved_by = v_uid
         where id = p_ref_id;
        update public.research_answer ra
           set account_id = null, mention_id = p_ref_id
         where ra.account_id = v_m.resolved_account_id and ra.status in ('proposed', 'undone')
           and ra.id in (select al.entity_id from public.audit_log al
                          where al.accept_batch_id = p_batch_id and al.entity_table = 'research_answer'
                            and al.field = 'mention_id' and al.old_value = to_jsonb(p_ref_id));
        perform public.write_audit('mention', p_ref_id, 'resolution', to_jsonb('linked'::text),
          to_jsonb(coalesce(nullif(v_prev #>> '{}', 'linked'), 'review')), 'ui', v_why, v_m.source_item_id);
      end if;
    end if;
  else
    raise exception 'unknown item kind %', p_kind using errcode = '22023';
  end if;

  insert into public.auto_accept_item_review (batch_id, kind, ref_id, review_state, reviewed_by, reason)
  values (p_batch_id, p_kind, p_ref_id, v_outcome, v_uid,
          case when v_outcome = 'kept' then 'kept: suggestions accepted under this name depend on it' else v_note end)
  on conflict (batch_id, kind, ref_id) do nothing;
  perform public.write_audit('auto_accept_batch', p_batch_id, p_kind || ':' || p_ref_id::text, to_jsonb('pending'::text),
    to_jsonb(v_outcome), 'ui', v_note, null);
  return v_outcome;
end;
$$;

create or replace function public.undo_accept_batch(p_batch_id uuid, p_reason text)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  r record;
  n integer := 0;
begin
  perform public.require_permission('proposal.review');
  if coalesce(trim(p_reason), '') = '' then
    raise exception 'undo needs a reason' using errcode = '22023';
  end if;
  perform 1 from public.auto_accept_batch where id = p_batch_id and review_state = 'pending' for update;
  if not found then
    raise exception 'this batch was already kept or undone' using errcode = 'P0001', hint = 'already_reviewed';
  end if;
  -- The MQL first, then names (they undo their own facts), then the rest.
  for r in select i.kind, i.ref_id from public.v_auto_accept_item i
            where i.batch_id = p_batch_id and i.review_state = 'pending'
            order by array_position(array['lead', 'name', 'fact', 'contact_status', 'email', 'employment'], i.kind), i.accepted_at loop
    if exists (select 1 from public.auto_accept_item_review x where x.batch_id = p_batch_id and x.kind = r.kind and x.ref_id = r.ref_id) then
      continue;
    end if;
    if public.aa_undo_item(p_batch_id, r.kind, r.ref_id, p_reason, false) = 'undone' then
      n := n + 1;
    end if;
  end loop;
  perform public.aa_settle_batch(p_batch_id);
  -- An empty batch (nothing left pending) still gets its state.
  update public.auto_accept_batch set review_state = 'undone', reviewed_by = (select auth.uid()), reviewed_at = now(), undo_reason = trim(p_reason)
   where id = p_batch_id and review_state = 'pending';
  return n;
end;
$$;

create or replace function public.undo_accept_item(p_batch_id uuid, p_kind text, p_ref_id uuid, p_reason text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.require_permission('proposal.review');
  if coalesce(trim(p_reason), '') = '' then
    raise exception 'undo needs a reason' using errcode = '22023';
  end if;
  perform 1 from public.auto_accept_batch where id = p_batch_id and review_state = 'pending' for update;
  if not found then
    raise exception 'this batch was already kept or undone' using errcode = 'P0001', hint = 'already_reviewed';
  end if;
  if not exists (select 1 from public.v_auto_accept_item i
                  where i.batch_id = p_batch_id and i.kind = p_kind and i.ref_id = p_ref_id and i.review_state = 'pending') then
    raise exception 'item not found or already kept or undone' using errcode = 'P0002';
  end if;
  perform public.aa_undo_item(p_batch_id, p_kind, p_ref_id, p_reason, true);
  perform public.aa_settle_batch(p_batch_id);
end;
$$;

create or replace function public.keep_accept_item(p_batch_id uuid, p_kind text, p_ref_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.require_permission('proposal.review');
  perform 1 from public.auto_accept_batch where id = p_batch_id and review_state = 'pending' for update;
  if not found then
    raise exception 'this batch was already kept or undone' using errcode = 'P0001', hint = 'already_reviewed';
  end if;
  if not exists (select 1 from public.v_auto_accept_item i
                  where i.batch_id = p_batch_id and i.kind = p_kind and i.ref_id = p_ref_id and i.review_state = 'pending') then
    raise exception 'item not found or already kept or undone' using errcode = 'P0002';
  end if;
  insert into public.auto_accept_item_review (batch_id, kind, ref_id, review_state, reviewed_by)
  values (p_batch_id, p_kind, p_ref_id, 'kept', (select auth.uid()));
  perform public.write_audit('auto_accept_batch', p_batch_id, p_kind || ':' || p_ref_id::text, to_jsonb('pending'::text),
    to_jsonb('kept'::text), 'ui', null, null);
  perform public.aa_settle_batch(p_batch_id);
end;
$$;

create or replace function public.keep_accept_batch(p_batch_id uuid)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  n integer;
begin
  perform public.require_permission('proposal.review');
  perform 1 from public.auto_accept_batch where id = p_batch_id and review_state = 'pending' for update;
  if not found then
    raise exception 'this batch was already kept or undone' using errcode = 'P0001', hint = 'already_reviewed';
  end if;
  insert into public.auto_accept_item_review (batch_id, kind, ref_id, review_state, reviewed_by)
  select i.batch_id, i.kind, i.ref_id, 'kept', (select auth.uid())
    from public.v_auto_accept_item i where i.batch_id = p_batch_id and i.review_state = 'pending'
  on conflict (batch_id, kind, ref_id) do nothing;
  get diagnostics n = row_count;
  perform public.aa_settle_batch(p_batch_id);
  update public.auto_accept_batch set review_state = 'kept', reviewed_by = (select auth.uid()), reviewed_at = now()
   where id = p_batch_id and review_state = 'pending';
  perform public.write_audit('auto_accept_batch', p_batch_id, 'keep', null, jsonb_build_object('items', n), 'ui', 'Keep', null);
  return n;
end;
$$;

create or replace function public.keep_all_for_account(p_account_id uuid)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  r record;
  n integer := 0;
begin
  perform public.require_permission('proposal.review');
  for r in select b.id from public.auto_accept_batch b
            where b.account_id = p_account_id and b.review_state = 'pending' order by b.created_at loop
    n := n + public.keep_accept_batch(r.id);
  end loop;
  return n;
end;
$$;

revoke execute on function public.aa_undo_item(uuid, text, uuid, text, boolean), public.aa_settle_batch(uuid)
  from public, anon, authenticated;
revoke execute on function public.begin_accept_batch(uuid, uuid), public.finish_accept_batch(uuid),
  public.undo_accept_batch(uuid, text), public.undo_accept_item(uuid, text, uuid, text),
  public.keep_accept_item(uuid, text, uuid), public.keep_accept_batch(uuid), public.keep_all_for_account(uuid),
  public.is_auto_accept_user()
  from public, anon;
grant execute on function public.begin_accept_batch(uuid, uuid), public.finish_accept_batch(uuid),
  public.undo_accept_batch(uuid, text), public.undo_accept_item(uuid, text, uuid, text),
  public.keep_accept_item(uuid, text, uuid), public.keep_accept_batch(uuid), public.keep_all_for_account(uuid),
  public.is_auto_accept_user()
  to authenticated;

-- 9 ------------------------------------------------------------------------------------------------------
insert into public.job_switch (job, enabled, note) values
  ('auto_accept', true, 'Auto-accept (owner decision 23): accepts checked AI suggestions and qualifies MQLs; each account shows Added automatically with Keep and Undo'),
  ('auto_accept_facts', true, 'Auto-accept: facts (dock, stage, money, people) and job checks from a dated page within 12 months'),
  ('auto_accept_contacts', false, 'Auto-accept: contact status suggestions. Off until the reader prompt with contact status passes the gate'),
  ('auto_accept_names', true, 'Auto-accept: links a name when exactly one account in the same country matches at 0.6 or more, not blocked, never decided by a person'),
  ('auto_qualify', true, 'Auto-accept: qualifies an MQL when the lead rule (9.12) passes'),
  ('radar', true, 'The radar worker (owner decision 20): every lane'),
  ('ai_extract', true, 'The AI page reader over new pages')
on conflict do nothing;

-- The undo-rate auto-pause (decision 23) switches auto_accept off as the job: same RPC, audited as 'job'.
create or replace function public.set_job_switch(p_job text, p_enabled boolean, p_reason text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
  v_old boolean;
  v_job boolean := public.is_service_role();
begin
  if not v_job then
    perform public.require_permission('collector.manage');
  end if;
  select id, enabled into v_id, v_old from public.job_switch where job = p_job for update;
  if v_id is null then
    raise exception 'unknown job %', p_job using errcode = 'P0002';
  end if;
  update public.job_switch set enabled = p_enabled, changed_by = (select auth.uid()), changed_at = now()
   where job = p_job;
  perform public.write_audit('job_switch', v_id, 'enabled', to_jsonb(v_old), to_jsonb(p_enabled),
    case when v_job then 'job' else 'ui' end, p_reason, null);
end;
$$;

-- 10 -----------------------------------------------------------------------------------------------------
create or replace view public.v_ai_acceptance
with (security_invoker = true) as
select (date_trunc('week', ra.decided_at))::date as week,
       r.step,
       r.prompt_version_id,
       pv.label as prompt_label,
       ra.question,
       si.source_id,
       s.name as source_name,
       count(*)::integer as decided,
       count(*) filter (where ra.status = 'accepted')::integer as accepted,
       count(*) filter (where ra.status = 'edited')::integer as edited,
       count(*) filter (where ra.status = 'rejected')::integer as rejected,
       count(*) filter (where ra.reason = 'wrong_entity')::integer as rejected_wrong_entity,
       count(*) filter (where ra.reason = 'not_in_text')::integer as rejected_not_in_text,
       count(*) filter (where ra.reason = 'overstated')::integer as rejected_overstated,
       count(*) filter (where ra.reason = 'outdated')::integer as rejected_outdated,
       count(*) filter (where ra.reason = 'irrelevant')::integer as rejected_irrelevant,
       count(*) filter (where ra.reason = 'duplicate')::integer as rejected_duplicate,
       count(*) filter (where ra.status = 'undone')::integer as undone,
       count(*) filter (where ra.accept_batch_id is not null and ra.status in ('accepted', 'edited')
                          and exists (select 1 from public.auto_accept_item_review x
                                       where x.batch_id = ra.accept_batch_id and x.review_state = 'kept'
                                         and ((x.kind = 'fact' and x.ref_id = ra.claim_id)
                                              or (x.kind = 'contact_status' and ra.field = 'contact_status'))))::integer as kept
  from public.research_answer ra
  join public.ai_run r on r.id = ra.ai_run_id
  left join public.prompt_version pv on pv.id = r.prompt_version_id
  join public.source_item si on si.id = ra.source_item_id
  left join public.source s on s.id = si.source_id
 where ra.origin = 'ai' and ra.status <> 'proposed'
 group by 1, 2, 3, 4, 5, 6, 7;
comment on view public.v_ai_acceptance is 'Decided AI suggestions per week, step, prompt version, claim type (question) and source (PRD 3.3, 15.2). Acceptance = (accepted + edited) / decided. S-local-51: undone = accepted automatically then undone; kept = accepted automatically and kept by a person.';

update public.rule_version set valid_to = now()
 where rule = 'ai_budget' and program = 'dfr' and valid_to is null;
insert into public.rule_version (rule, program, version, params, reason)
select 'ai_budget', 'dfr', coalesce(max(version), 0) + 1,
       (select params from public.rule_version where rule = 'ai_budget' and program = 'dfr' order by version desc limit 1)
         || jsonb_build_object('pauseAboveUndoRate', 0.30),
       'Owner decision 23 (S-local-51): auto-pause Auto-accept when more than 30% of reviewed batches are undone over pauseAfterDays'
  from public.rule_version where rule = 'ai_budget' and program = 'dfr';

create or replace function public.nav_counts()
returns jsonb
language sql
stable
set search_path = ''
as $$
  select coalesce(
    (select m.counts || jsonb_build_object('refreshed_at', m.refreshed_at)
       from private.mv_nav_counts m
      where (select public.authorize('evidence.write')) or (select public.is_service_role())),
    '{}'::jsonb)
  || case when (select public.authorize('evidence.write')) or (select public.is_service_role())
          then jsonb_build_object('accounts_pending_auto',
                 (select count(distinct b.account_id) from public.auto_accept_batch b
                   where b.review_state = 'pending' and b.items > 0))
          else '{}'::jsonb end;
$$;

notify pgrst, 'reload schema';
