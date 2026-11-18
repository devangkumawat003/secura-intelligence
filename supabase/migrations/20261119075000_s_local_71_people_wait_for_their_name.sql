-- S-local-71 (19 Nov 2026, remediation plan Phase 3 item 5, pre-approved by the owner):
-- keep new people the AI finds instead of dropping them.
--
-- Before: a people suggestion (role, proof type, contact status) whose person we did not hold was dropped by the
-- reader (only in ai_run.dropped), and the page was never read again. Parked agencies already kept their rows under
-- the pending name (S-local-16); people did not.
-- Now: the row keeps the person's MENTION (`person_mention_id`). When a person links or creates that name in Match
-- review, the waiting rows get the person; when the name is dismissed, they are rejected. The AI still creates no
-- person (FR-SIG-9, mentions before records) and links no one: a person decides.
--
-- 1. research_answer.person_mention_id (+ index).
-- 2. propose_answer: + p_person_mention_id; two waiting people with the same value on one page stay two rows.
-- 3. follow_person_mention(): the waiting rows follow the person chosen for the name.
-- 4. link_mention / create_person: call it. dismiss_mention: reject the waiting rows.
-- 5. repoint_parked_answers: two waiting people are not one duplicate.

-- 1 ------------------------------------------------------------------------------------------------------
alter table public.research_answer add column person_mention_id uuid references public.mention (id);
create index research_answer_person_mention_idx on public.research_answer (person_mention_id) where person_mention_id is not null;
comment on column public.research_answer.person_mention_id is
  'S-local-71: the person''s name (a person mention on the page) this people suggestion waits under until a person links or creates the person.';

-- 2 ------------------------------------------------------------------------------------------------------
drop function if exists public.propose_answer(uuid, text, text, jsonb, text, uuid, integer, integer, text, uuid, text, uuid, text, text, uuid, text);
create or replace function public.propose_answer(p_account_id uuid, p_question text, p_field text, p_value jsonb, p_words text, p_source_item_id uuid, p_quote_start integer, p_quote_end integer, p_origin text, p_person_id uuid default null::uuid, p_group_key text default null::text, p_ai_run_id uuid default null::uuid, p_verifier_verdict text default null::text, p_verifier_note text default null::text, p_mention_id uuid default null::uuid, p_words_en text default null::text, p_person_mention_id uuid default null::uuid)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
  v_pm uuid := case when p_person_id is null then p_person_mention_id end;
begin
  if not public.is_service_role() then
    perform public.require_permission('evidence.write');
  end if;
  if p_account_id is null and p_mention_id is null then
    raise exception 'a suggestion needs an account or a pending name' using errcode = '22023';
  end if;
  if v_pm is not null and not exists (select 1 from public.mention m where m.id = v_pm and m.entity_kind = 'person') then
    raise exception 'the person''s name is not a person mention' using errcode = '22023';
  end if;
  -- A rejected or undone answer is never proposed again (for a waiting person: the same name).
  if exists (select 1 from public.research_answer r
             where r.account_id is not distinct from p_account_id and r.mention_id is not distinct from p_mention_id
               and r.field = p_field and r.value = coalesce(p_value, '{}'::jsonb)
               and r.source_item_id = p_source_item_id and r.status in ('rejected', 'undone')
               and (v_pm is null or r.person_mention_id = v_pm)) then
    return null;
  end if;
  select r.id into v_id from public.research_answer r
   where r.account_id is not distinct from p_account_id and r.mention_id is not distinct from p_mention_id
     and r.field = p_field and r.value = coalesce(p_value, '{}'::jsonb)
     and r.source_item_id = p_source_item_id and r.status = 'proposed'
     and r.person_id is not distinct from p_person_id
     and (p_person_id is not null or r.person_mention_id is not distinct from v_pm);
  if v_id is not null then
    if p_words_en is not null then
      update public.research_answer set words_en = coalesce(words_en, p_words_en) where id = v_id;
    end if;
    return v_id;
  end if;
  insert into public.research_answer (account_id, mention_id, person_id, person_mention_id, question, field, value, words, words_en, source_item_id,
    quote_start, quote_end, group_key, origin, ai_run_id, verifier_verdict, verifier_note)
  values (p_account_id, p_mention_id, p_person_id, v_pm, p_question, trim(p_field), coalesce(p_value, '{}'::jsonb), trim(p_words), nullif(trim(coalesce(p_words_en, '')), ''),
    p_source_item_id, p_quote_start, p_quote_end, p_group_key, p_origin, p_ai_run_id, p_verifier_verdict, p_verifier_note)
  returning id into v_id;
  perform public.write_audit('research_answer', v_id, null, null,
    jsonb_build_object('account', p_account_id, 'mention', p_mention_id, 'person_mention', v_pm, 'question', p_question, 'field', p_field, 'origin', p_origin),
    case when p_origin = 'ai' then 'ai_agent' when public.is_service_role() then 'job' else 'ui' end, null, p_source_item_id);
  return v_id;
end;
$$;

-- 3 ------------------------------------------------------------------------------------------------------
-- Waiting people rows follow the person chosen for their name; an identical open row with that person wins.
create or replace function public.follow_person_mention(p_mention_id uuid, p_person_id uuid)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  n integer := 0;
begin
  delete from public.research_answer r
   where r.person_mention_id = p_mention_id and r.person_id is null and r.status = 'proposed'
     and exists (select 1 from public.research_answer x
                 where x.id <> r.id and x.person_id = p_person_id and x.status = 'proposed'
                   and x.account_id is not distinct from r.account_id and x.mention_id is not distinct from r.mention_id
                   and x.field = r.field and x.value = r.value and x.source_item_id = r.source_item_id);
  update public.research_answer
     set person_id = p_person_id
   where person_mention_id = p_mention_id and person_id is null and status = 'proposed';
  get diagnostics n = row_count;
  return n;
end;
$$;
revoke execute on function public.follow_person_mention(uuid, uuid) from public, anon, authenticated;

-- 4 ------------------------------------------------------------------------------------------------------
-- link_mention: live body (S-local-16) + a person's waiting rows follow the person.
create or replace function public.link_mention(p_mention_id uuid, p_target_id uuid, p_add_alias boolean default true)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_m public.mention%rowtype;
  v_live uuid;
  v_moved integer := 0;
begin
  perform public.require_permission('evidence.write');
  select * into v_m from public.mention m where m.id = p_mention_id for update;
  if not found then
    raise exception 'mention not found' using errcode = 'P0002';
  end if;

  if v_m.entity_kind = 'account' then
    select coalesce(a.merged_into_id, a.id) into v_live from public.account a where a.id = p_target_id;
    if v_live is null then raise exception 'account not found' using errcode = 'P0002'; end if;
    update public.mention set resolution = 'linked', resolved_account_id = v_live,
           resolved_by = (select auth.uid()) where id = p_mention_id;
    if p_add_alias then
      insert into public.account_alias (account_id, alias, alias_type, source_item_id)
      values (v_live, trim(v_m.raw_text), 'as_written', v_m.source_item_id)
      on conflict do nothing;
    end if;
    v_moved := public.repoint_parked_answers(p_mention_id, v_live);
  elsif v_m.entity_kind = 'person' then
    select coalesce(p.merged_into_id, p.id) into v_live from public.person p where p.id = p_target_id;
    if v_live is null then raise exception 'person not found' using errcode = 'P0002'; end if;
    update public.mention set resolution = 'linked', resolved_person_id = v_live,
           resolved_by = (select auth.uid()) where id = p_mention_id;
    v_moved := public.follow_person_mention(p_mention_id, v_live);
  else
    select e.id into v_live from public.event_edition e where e.id = p_target_id;
    if v_live is null then raise exception 'event edition not found' using errcode = 'P0002'; end if;
    update public.mention set resolution = 'linked', resolved_edition_id = v_live,
           resolved_by = (select auth.uid()) where id = p_mention_id;
  end if;

  perform public.write_audit('mention', p_mention_id, 'resolution', to_jsonb(v_m.resolution), to_jsonb('linked'::text),
    'ui', case when v_moved > 0 then format('%s parked suggestions moved', v_moved) else null end, v_m.source_item_id);
end;
$$;

-- create_person: live body (P3.5) + the mention's waiting rows follow the new person.
create or replace function public.create_person(p_full_name text, p_native_name text default null::text, p_country_code text default null::text, p_linkedin_url text default null::text, p_mention_id uuid default null::uuid, p_import_row_id uuid default null::uuid, p_reason text default null::text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_mention public.mention%rowtype;
  v_id uuid;
  v_moved integer := 0;
begin
  perform public.require_permission('evidence.write');

  if p_mention_id is not null then
    select * into v_mention from public.mention m where m.id = p_mention_id for update;
    if not found or v_mention.entity_kind <> 'person' then
      raise exception 'mention not found or not a person' using errcode = 'P0002';
    end if;
    if v_mention.resolution in ('auto_linked', 'linked', 'created') then
      raise exception 'mention is already resolved' using errcode = 'P0001';
    end if;
  elsif p_import_row_id is null and coalesce(trim(p_reason), '') = '' then
    raise exception 'a person needs a mention, an import row or a reason' using errcode = '42501';
  end if;

  insert into public.person (full_name, native_name, country_code, linkedin_url)
  values (trim(p_full_name), p_native_name, p_country_code, nullif(trim(p_linkedin_url), ''))
  returning id into v_id;

  if p_mention_id is not null then
    update public.mention
       set resolution = 'created', resolved_person_id = v_id, resolved_by = (select auth.uid())
     where id = p_mention_id;
    v_moved := public.follow_person_mention(p_mention_id, v_id);
  end if;

  perform public.write_audit('person', v_id, null, null,
    jsonb_build_object('name', p_full_name, 'mention', p_mention_id, 'import_row', p_import_row_id, 'suggestions_moved', v_moved),
    'ui', p_reason, v_mention.source_item_id);
  return v_id;
end;
$$;

-- dismiss_mention: live body (S-local-16) + a dismissed person's waiting rows are rejected, never re-proposed.
create or replace function public.dismiss_mention(p_mention_id uuid, p_reason text default null::text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_old text;
  v_item uuid;
begin
  perform public.require_permission('evidence.write');
  select m.resolution, m.source_item_id into v_old, v_item from public.mention m where m.id = p_mention_id for update;
  if not found then
    raise exception 'mention not found' using errcode = 'P0002';
  end if;
  update public.mention set resolution = 'dismissed', resolved_account_id = null, resolved_person_id = null,
         resolved_edition_id = null, resolved_by = (select auth.uid())
   where id = p_mention_id;
  update public.research_answer
     set status = 'rejected', reason = 'irrelevant', reason_note = 'the name was dismissed', decided_by = (select auth.uid()), decided_at = now()
   where mention_id = p_mention_id and account_id is null and status = 'proposed';
  update public.research_answer
     set status = 'rejected', reason = 'irrelevant', reason_note = 'the person''s name was dismissed', decided_by = (select auth.uid()), decided_at = now()
   where person_mention_id = p_mention_id and person_id is null and status = 'proposed';
  perform public.write_audit('mention', p_mention_id, 'resolution', to_jsonb(v_old), to_jsonb('dismissed'::text),
    'ui', p_reason, v_item);
end;
$$;

-- 5 ------------------------------------------------------------------------------------------------------
-- repoint_parked_answers: live body (S-local-16); two waiting people with the same value are not duplicates.
create or replace function public.repoint_parked_answers(p_mention_id uuid, p_account_id uuid)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  n integer := 0;
begin
  delete from public.research_answer r
   where r.mention_id = p_mention_id and r.account_id is null
     and exists (select 1 from public.research_answer x
                 where x.account_id = p_account_id and x.field = r.field and x.value = r.value
                   and x.source_item_id = r.source_item_id and x.person_id is not distinct from r.person_id
                   and (r.person_id is not null or x.person_mention_id is not distinct from r.person_mention_id));
  update public.research_answer
     set account_id = p_account_id, mention_id = null
   where mention_id = p_mention_id and account_id is null;
  get diagnostics n = row_count;
  return n;
end;
$$;
revoke execute on function public.repoint_parked_answers(uuid, uuid) from public, anon, authenticated;
