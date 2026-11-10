-- S-local-16 (1 Nov 2026, owner go-ahead): nothing the AI finds is lost.
-- 1. A suggestion (research_answer) may belong to a PENDING NAME (a mention
--    waiting in Match review) instead of an account. When a person matches or
--    creates the account, the parked suggestions follow it; when the name is
--    dismissed, they are rejected. The AI never creates the account.
-- 2. Bulk creation from visible mentions (Add all shown / Approve selected):
--    explicit, audited, strong matches held back.
-- 3. v_pending_names for the Inbox, nav_counts.inbox, discovery runs on ai_run.

-- ===========================================================================
-- 1. research_answer: account OR pending name
-- ===========================================================================
alter table public.research_answer alter column account_id drop not null;
alter table public.research_answer add column mention_id uuid references public.mention (id);
alter table public.research_answer add constraint research_answer_owner_check check (account_id is not null or mention_id is not null);
create index research_answer_mention_idx on public.research_answer (mention_id) where mention_id is not null;
comment on column public.research_answer.mention_id is 'S-local-16: the pending name this suggestion waits under until a person matches or creates the account.';

create or replace function public.propose_answer(
  p_account_id uuid,
  p_question text,
  p_field text,
  p_value jsonb,
  p_words text,
  p_source_item_id uuid,
  p_quote_start integer,
  p_quote_end integer,
  p_origin text,
  p_person_id uuid default null,
  p_group_key text default null,
  p_ai_run_id uuid default null,
  p_verifier_verdict text default null,
  p_verifier_note text default null,
  p_mention_id uuid default null
)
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
  -- A rejected answer is never proposed again (same owner, field, value, page).
  if exists (select 1 from public.research_answer r
             where r.account_id is not distinct from p_account_id and r.mention_id is not distinct from p_mention_id
               and r.field = p_field and r.value = coalesce(p_value, '{}'::jsonb)
               and r.source_item_id = p_source_item_id and r.status = 'rejected') then
    return null;
  end if;
  -- The same open proposal twice is one row.
  select r.id into v_id from public.research_answer r
   where r.account_id is not distinct from p_account_id and r.mention_id is not distinct from p_mention_id
     and r.field = p_field and r.value = coalesce(p_value, '{}'::jsonb)
     and r.source_item_id = p_source_item_id and r.status = 'proposed'
     and r.person_id is not distinct from p_person_id;
  if v_id is not null then
    return v_id;
  end if;
  insert into public.research_answer (account_id, mention_id, person_id, question, field, value, words, source_item_id,
    quote_start, quote_end, group_key, origin, ai_run_id, verifier_verdict, verifier_note)
  values (p_account_id, p_mention_id, p_person_id, p_question, trim(p_field), coalesce(p_value, '{}'::jsonb), trim(p_words),
    p_source_item_id, p_quote_start, p_quote_end, p_group_key, p_origin, p_ai_run_id, p_verifier_verdict, p_verifier_note)
  returning id into v_id;
  perform public.write_audit('research_answer', v_id, null, null,
    jsonb_build_object('account', p_account_id, 'mention', p_mention_id, 'question', p_question, 'field', p_field, 'origin', p_origin),
    case when p_origin = 'ai' then 'ai_agent' when public.is_service_role() then 'job' else 'ui' end, null, p_source_item_id);
  return v_id;
end;
$$;

-- Parked suggestions follow the account a person chose; an identical open row on the account wins.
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
                   and x.source_item_id = r.source_item_id and x.person_id is not distinct from r.person_id);
  update public.research_answer
     set account_id = p_account_id, mention_id = null
   where mention_id = p_mention_id and account_id is null;
  get diagnostics n = row_count;
  return n;
end;
$$;
revoke execute on function public.repoint_parked_answers(uuid, uuid) from public, anon, authenticated;

-- link_mention: + re-point parked suggestions (accounts).
create or replace function public.link_mention(
  p_mention_id uuid,
  p_target_id uuid,
  p_add_alias boolean default true
)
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

-- dismiss_mention: + parked suggestions are rejected (irrelevant), never re-proposed.
create or replace function public.dismiss_mention(p_mention_id uuid, p_reason text default null)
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
  perform public.write_audit('mention', p_mention_id, 'resolution', to_jsonb(v_old), to_jsonb('dismissed'::text),
    'ui', p_reason, v_item);
end;
$$;

-- create_account: + re-point parked suggestions of the mention.
create or replace function public.create_account(
  p_kind text,
  p_canonical_name text,
  p_country_code text default null,
  p_native_name text default null,
  p_region text default null,
  p_domain text default null,
  p_parent_account_id uuid default null,
  p_mention_id uuid default null,
  p_import_row_id uuid default null,
  p_reason text default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_mention public.mention%rowtype;
  v_item uuid;
  v_import uuid := p_import_row_id;
  v_best real;
  v_best_name text;
  v_id uuid;
  v_moved integer := 0;
begin
  perform public.require_permission('evidence.write');

  if p_mention_id is not null then
    select * into v_mention from public.mention m where m.id = p_mention_id for update;
    if not found or v_mention.entity_kind <> 'account' then
      raise exception 'mention not found or not an organisation' using errcode = 'P0002';
    end if;
    if v_mention.resolution in ('auto_linked', 'linked', 'created') then
      raise exception 'mention is already resolved' using errcode = 'P0001';
    end if;
    v_item := v_mention.source_item_id;
    v_import := coalesce(v_import, v_mention.import_row_id);
  elsif p_import_row_id is null then
    if not public.authorize('record.create_unsourced') or coalesce(trim(p_reason), '') = '' then
      raise exception 'an account needs a mention or import row; admins may create one with a reason'
        using errcode = '42501';
    end if;
  end if;

  select m.score, m.canonical_name into v_best, v_best_name
  from public.top_account_matches(p_canonical_name, p_country_code, 1) m;
  if coalesce(v_best, 0) > 0.6 and coalesce(trim(p_reason), '') = '' then
    raise exception 'strong existing match "%" (score %); give a reason to create anyway', v_best_name, round(v_best::numeric, 2)
      using errcode = 'P0001', hint = 'strong_match';
  end if;

  insert into public.account (kind, canonical_name, native_name, country_code, region, domain,
    parent_account_id, created_from_item_id, created_from_import_row_id)
  values (p_kind, trim(p_canonical_name), p_native_name, p_country_code, p_region, lower(nullif(trim(p_domain), '')),
    p_parent_account_id, v_item, v_import)
  returning id into v_id;

  insert into public.account_alias (account_id, alias, alias_type, source_item_id)
  values (v_id, trim(p_canonical_name), 'canonical', v_item);
  if p_native_name is not null and trim(p_native_name) <> '' then
    insert into public.account_alias (account_id, alias, alias_type, source_item_id)
    values (v_id, trim(p_native_name), 'native', v_item) on conflict do nothing;
  end if;
  if p_mention_id is not null then
    insert into public.account_alias (account_id, alias, alias_type, source_item_id)
    values (v_id, trim(v_mention.raw_text), 'as_written', v_item) on conflict do nothing;
    update public.mention
       set resolution = 'created', resolved_account_id = v_id, resolved_by = (select auth.uid())
     where id = p_mention_id;
    v_moved := public.repoint_parked_answers(p_mention_id, v_id);
    -- Other pending mentions with the same spelling and country now auto-link too, with their suggestions.
    perform public.adopt_pending_mentions(v_id, trim(v_mention.raw_text), p_country_code);
  end if;

  perform public.write_audit('account', v_id, null, null,
    jsonb_build_object('name', p_canonical_name, 'kind', p_kind, 'mention', p_mention_id, 'import_row', v_import,
                       'best_match', v_best_name, 'best_score', v_best, 'parked_moved', v_moved),
    'ui', p_reason, v_item);
  return v_id;
end;
$$;

-- The same pending spelling on other pages follows the account a person just chose (one decision per name).
create or replace function public.adopt_pending_mentions(p_account_id uuid, p_raw_text text, p_country text default null)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  m record;
  n integer := 0;
begin
  for m in
    select id from public.mention x
    where x.entity_kind = 'account' and x.resolution in ('proposed', 'review')
      and public.f_unaccent(lower(x.raw_text)) = public.f_unaccent(lower(p_raw_text))
      and (p_country is null or coalesce(x.context ->> 'country', p_country) = p_country)
  loop
    update public.mention set resolution = 'linked', resolved_account_id = p_account_id, resolved_by = (select auth.uid()) where id = m.id;
    perform public.repoint_parked_answers(m.id, p_account_id);
    n := n + 1;
  end loop;
  return n;
end;
$$;
revoke execute on function public.adopt_pending_mentions(uuid, text, text) from public, anon, authenticated;

-- ===========================================================================
-- 2. Bulk creation from visible pending names (explicit, audited; strong matches held back)
-- ===========================================================================
-- p_rows: [{ "mention_id": uuid, "agency_type": text|null, "kind": text|null }]
create or replace function public.create_accounts_from_mentions(p_rows jsonb, p_reason text default null)
returns table (mention_id uuid, outcome text, account_id uuid, detail text)
language plpgsql
security definer
set search_path = ''
as $$
declare
  r jsonb;
  v_m public.mention%rowtype;
  v_id uuid;
  v_best real;
  v_best_name text;
  v_country text;
  v_type text;
  v_kind text;
begin
  perform public.require_permission('evidence.write');
  for r in select * from jsonb_array_elements(coalesce(p_rows, '[]'::jsonb)) loop
    mention_id := (r ->> 'mention_id')::uuid;
    account_id := null;
    detail := null;
    select * into v_m from public.mention m where m.id = mention_id;
    if not found or v_m.entity_kind <> 'account' then
      outcome := 'not_found'; return next; continue;
    end if;
    if v_m.resolution in ('auto_linked', 'linked', 'created') then
      outcome := 'already_resolved'; account_id := v_m.resolved_account_id; return next; continue;
    end if;
    if v_m.resolution = 'dismissed' then
      outcome := 'dismissed'; return next; continue;
    end if;
    v_country := nullif(upper(trim(coalesce(v_m.context ->> 'country', ''))), '');
    select m.score, m.canonical_name into v_best, v_best_name from public.top_account_matches(v_m.raw_text, v_country, 1) m;
    if coalesce(v_best, 0) > 0.6 then
      outcome := 'needs_review'; detail := format('looks like %s (%s%%)', v_best_name, round(v_best * 100)); return next; continue;
    end if;
    v_kind := coalesce(nullif(r ->> 'kind', ''), 'agency');
    v_type := nullif(r ->> 'agency_type', '');
    begin
      v_id := public.create_account(v_kind, trim(v_m.raw_text), v_country, null, null, nullif(v_m.context ->> 'domain', ''), null, mention_id, null, p_reason);
      if v_type is not null and v_kind in ('agency', 'parent_body') then
        perform public.set_dfr_profile(v_id, v_type);
      end if;
      outcome := 'created'; account_id := v_id;
    exception when others then
      outcome := 'failed'; detail := left(sqlerrm, 200);
    end;
    return next;
  end loop;
end;
$$;
revoke execute on function public.create_accounts_from_mentions(jsonb, text) from public, anon;
grant execute on function public.create_accounts_from_mentions(jsonb, text) to authenticated, service_role;

-- ===========================================================================
-- 3. Pending names for the Inbox: one row per spelling and country
-- ===========================================================================
create view public.v_pending_names
with (security_invoker = true) as
with pending as (
  select m.id, m.raw_text, m.source_item_id, m.match_score, m.resolution, m.created_at,
         public.f_unaccent(lower(m.raw_text)) as name_key,
         coalesce(upper(m.context ->> 'country'), '') as country
  from public.mention m
  where m.entity_kind = 'account' and m.resolution in ('proposed', 'review') and m.blocked_by_id is null
)
select p.name_key,
       min(p.raw_text) as raw_text,
       p.country,
       array_agg(p.id order by p.created_at) as mention_ids,
       array_agg(distinct p.source_item_id) filter (where p.source_item_id is not null) as source_item_ids,
       count(*) as mentions,
       (select count(*) from public.research_answer r where r.status = 'proposed' and r.mention_id in (select x.id from pending x where x.name_key = p.name_key and x.country = p.country)) as parked,
       max(p.match_score) as best_score,
       bool_or(p.resolution = 'review') as has_candidate,
       min(p.created_at) as first_seen_at,
       max(p.created_at) as last_seen_at
from pending p
group by p.name_key, p.country;
revoke all on public.v_pending_names from anon;
grant select on public.v_pending_names to authenticated;

-- ===========================================================================
-- 4. Discovery runs: a goal and parameters on ai_run; steps 'discovery' and 'ask'
-- ===========================================================================
alter table public.ai_run add column goal text, add column params jsonb;
alter table public.ai_run drop constraint if exists ai_run_step_check;
alter table public.ai_run add constraint ai_run_step_check check (step in ('reader', 'verifier', 'relevance', 'research', 'kundli', 'account_brief', 'discovery', 'ask'));
alter table public.prompt_version drop constraint if exists prompt_version_step_check;
alter table public.prompt_version add constraint prompt_version_step_check check (step in ('reader', 'verifier', 'relevance', 'research', 'kundli', 'account_brief', 'discovery', 'ask'));

create or replace function public.ai_run_begin(
  p_step text,
  p_prompt_version_id uuid,
  p_model text,
  p_source_item_id uuid default null,
  p_account_id uuid default null,
  p_trigger text default 'job',
  p_goal text default null,
  p_params jsonb default null
)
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
  insert into public.ai_run (step, prompt_version_id, model, source_item_id, account_id, trigger, created_by, goal, params)
  values (p_step, p_prompt_version_id, p_model, p_source_item_id, p_account_id, coalesce(p_trigger, 'job'), (select auth.uid()), p_goal, p_params)
  returning id into v_id;
  return v_id;
end;
$$;
revoke execute on function public.ai_run_begin(text, uuid, text, uuid, uuid, text, text, jsonb) from public, anon;
grant execute on function public.ai_run_begin(text, uuid, text, uuid, uuid, text, text, jsonb) to authenticated, service_role;
drop function if exists public.ai_run_begin(text, uuid, text, uuid, uuid, text);

insert into public.job_switch (job, enabled, note) values ('firecrawl', true, 'Firecrawl web search and page scraping (paid API, own terms). Off stops the researcher''s web searches and the JavaScript-page fallback.')
on conflict (job) do nothing;
insert into public.ai_switch (scope, key) values ('step', 'discovery'), ('step', 'ask') on conflict do nothing;

-- ===========================================================================
-- 5. nav_counts: + inbox (accounts pending review + pending names + processing errors)
-- ===========================================================================
create or replace function public.nav_counts()
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select jsonb_build_object(
    'resolve', (select count(*) from public.v_resolve_queue),
    'signals', (select count(*) from public.v_signal_queue),
    'unread', (select count(*) from public.v_unread_pages),
    'came_back', (select count(*) from public.v_came_back),
    'review', (select coalesce(sum(open_answers), 0) from public.v_review_queue),
    'inbox', (select count(*) from public.v_review_queue)
             + (select count(*) from public.v_pending_names)
             + (select count(*) from public.page_triage t where not t.readable and t.status = 'to_read')
  );
$$;
