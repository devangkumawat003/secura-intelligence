-- S-local-43 (approved under the V7 go-ahead, owner 10 Nov 2026: "go ahead and build it phase by phase";
-- docs/v7-build-plan.md › "AI features in scope", phase V7-10). Owner module: extraction.
--
-- AI text fields: single model calls that write words only from ACCEPTED facts and cite them. Every
-- sentence cites at least one fact that was in the input or it is dropped (the validateBrief pattern,
-- extraction/rules/ai-text.ts); "Why now" needs a cited fact whose known date is under 12 months old.
-- The text is a cache: never a fact, shown with the AI mark, rebuilt by the `ai_text` job when the hash
-- of its input facts changes. With AI off every screen shows "Not written yet" (the getters check
-- ai_enabled(step)).
--
-- 1. ai_run.step / prompt_version.step gain signal_summary, contact_summary, country_summary,
--    event_why_go, personal_fields (account_brief was already there).
-- 2. ai_switch rows per step; job switch `ai_text`; permission `ai.write` (approver, admin: "Write now").
-- 3. Cache tables: account_brief (fields jsonb: summary / why_now / what_to_say / open_questions),
--    contact_summary (person), country_summary (country; cites country_fact ids), event_why_go
--    (edition; cites event_presence / event_appearance ids); signal_summary (S-local-35) gains
--    input_hash + prompt_version_id, and text may be null (every sentence dropped: nothing to show).
-- 4. campaign_contact gains the personal fields (Opening line, Why now): proposed by AI or written by a
--    person, APPROVED by a person before the contact can be Ready (v_campaign_contact sending_state
--    'needs_approval'; TS twin outreach/rules/sending-state.ts).
-- 5. RPCs: save_ai_text (service role or ai.write), save_personal_fields (AI proposal; service role or
--    outreach.write; never overwrites an approved row), approve_personal_fields / reject_personal_fields
--    (outreach.write). All security definer, fixed search_path, audited.

-- 1. step CHECKs ----------------------------------------------------------------------------------
alter table public.ai_run drop constraint if exists ai_run_step_check;
alter table public.ai_run add constraint ai_run_step_check check (step in (
  'reader', 'verifier', 'relevance', 'research', 'kundli', 'account_brief', 'discovery', 'ask', 'translate', 'chat',
  'signal_summary', 'contact_summary', 'country_summary', 'event_why_go', 'personal_fields'));
alter table public.prompt_version drop constraint if exists prompt_version_step_check;
alter table public.prompt_version add constraint prompt_version_step_check check (step in (
  'reader', 'verifier', 'relevance', 'research', 'kundli', 'account_brief', 'discovery', 'ask', 'translate', 'chat',
  'signal_summary', 'contact_summary', 'country_summary', 'event_why_go', 'personal_fields'));

-- 2. switches and permission ------------------------------------------------------------------------
insert into public.ai_switch (scope, key)
values ('step', 'account_brief'), ('step', 'signal_summary'), ('step', 'contact_summary'),
       ('step', 'country_summary'), ('step', 'event_why_go'), ('step', 'personal_fields')
on conflict (scope, key) do nothing;

insert into public.job_switch (job, note)
values ('ai_text', 'AI text fields (V7-10): rebuilds Account Brief, signal, contact, country and event texts whose accepted facts changed (S-local-43)')
on conflict (job) do nothing;

insert into public.role_permission (role, permission)
values ('approver', 'ai.write'), ('admin', 'ai.write')
on conflict do nothing;

-- 3. cache tables ------------------------------------------------------------------------------------
create table public.account_brief (
  account_id uuid primary key references public.account (id),
  fields jsonb not null default '{}'::jsonb check (jsonb_typeof(fields) = 'object'),
  cited_claim_ids uuid[] not null default '{}',
  input_hash text not null check (length(input_hash) between 1 and 100),
  ai_run_id uuid references public.ai_run (id),
  prompt_version_id uuid references public.prompt_version (id),
  built_at timestamptz not null default now()
);
comment on table public.account_brief is 'S-local-43: AI Account Brief per account (summary ≤ 30 words, why_now, what_to_say + playbook, open_questions ≤ 3), citing accepted claim ids. A cache, never a fact.';

create table public.contact_summary (
  person_id uuid primary key references public.person (id),
  text text check (text is null or length(trim(text)) > 0),
  cited_claim_ids uuid[] not null default '{}',
  input_hash text not null check (length(input_hash) between 1 and 100),
  ai_run_id uuid references public.ai_run (id),
  prompt_version_id uuid references public.prompt_version (id),
  built_at timestamptz not null default now()
);
comment on table public.contact_summary is 'S-local-43: AI contact Summary per person, citing accepted claim ids. A cache, never a fact.';

create table public.country_summary (
  country text primary key check (country ~ '^[A-Z]{2}$'),
  fields jsonb not null default '{}'::jsonb check (jsonb_typeof(fields) = 'object'),
  cited_country_fact_ids uuid[] not null default '{}',
  input_hash text not null check (length(input_hash) between 1 and 100),
  ai_run_id uuid references public.ai_run (id),
  prompt_version_id uuid references public.prompt_version (id),
  built_at timestamptz not null default now()
);
comment on table public.country_summary is 'S-local-43: AI country Summary and Procurement summary, citing accepted country_fact ids. A cache, never a fact.';

create table public.event_why_go (
  edition_id uuid primary key references public.event_edition (id),
  text text check (text is null or length(trim(text)) > 0),
  cited_fact_ids uuid[] not null default '{}',
  input_hash text not null check (length(input_hash) between 1 and 100),
  ai_run_id uuid references public.ai_run (id),
  prompt_version_id uuid references public.prompt_version (id),
  built_at timestamptz not null default now()
);
comment on table public.event_why_go is 'S-local-43: AI "Why go" per edition, citing event_presence / event_appearance ids. A cache, never a fact.';

alter table public.signal_summary
  alter column text drop not null,
  add column input_hash text check (input_hash is null or length(input_hash) between 1 and 100),
  add column prompt_version_id uuid references public.prompt_version (id);

do $$
declare
  t text;
begin
  foreach t in array array['account_brief', 'contact_summary', 'country_summary', 'event_why_go'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon', t);
    execute format('revoke insert, update, delete, truncate on public.%I from authenticated', t);
    execute format('grant select on public.%I to authenticated', t);
    execute format('create policy %I on public.%I for select to authenticated using (true)', t || '_read', t);
  end loop;
end;
$$;

-- 4. personal fields on campaign_contact ------------------------------------------------------------
alter table public.campaign_contact
  add column opening_line text check (opening_line is null or length(trim(opening_line)) between 1 and 400),
  add column why_now text check (why_now is null or length(trim(why_now)) between 1 and 400),
  add column personal_status text check (personal_status in ('proposed', 'approved')),
  add column personal_origin text check (personal_origin in ('manual', 'ai')),
  add column personal_cited_claim_ids uuid[] not null default '{}',
  add column personal_input_hash text,
  add column personal_ai_run_id uuid references public.ai_run (id),
  add column personal_set_by uuid references public.app_user (id),
  add column personal_set_at timestamptz,
  add constraint campaign_contact_personal_pair check ((personal_status is null) = (personal_origin is null));
comment on column public.campaign_contact.personal_status is 'S-local-43: proposed (AI wrote it) | approved (a person approved or wrote it). Ready needs approved.';

-- The sending state of a saved campaign contact also needs approved personal fields (rule order in
-- outreach/rules/sending-state.ts: opted out → needs an email → EU blocked → needs approval → ready).
create or replace view public.v_campaign_contact
with (security_invoker = true) as
select cc.id,
       cc.campaign_id,
       cc.person_id,
       cc.account_id,
       cc.added_at,
       p.full_name,
       a.canonical_name as account_name,
       a.country_code,
       (select pe.email from public.person_email pe
         where pe.person_id = cc.person_id and pe.status = 'valid'
         order by pe.verified_at desc nulls last, pe.created_at desc limit 1) as email,
       case
         when s.state = 'ready' and cc.personal_status is distinct from 'approved' then 'needs_approval'
         else s.state
       end as sending_state,
       cc.opening_line,
       cc.why_now,
       cc.personal_status,
       cc.personal_origin,
       cc.personal_cited_claim_ids,
       cc.personal_set_at
from public.campaign_contact cc
join public.person p on p.id = cc.person_id
join public.account a on a.id = cc.account_id
cross join lateral (select public.outreach_sending_state(cc.person_id, cc.account_id) as state) s
where cc.removed_at is null;

revoke all on public.v_campaign_contact from anon;
grant select on public.v_campaign_contact to authenticated;

-- 5. RPCs -------------------------------------------------------------------------------------------
create or replace function public.save_ai_text(
  p_kind text,
  p_key text,
  p_fields jsonb,
  p_cited uuid[],
  p_input_hash text,
  p_ai_run_id uuid,
  p_prompt_version_id uuid default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_entity uuid;
  v_text text := nullif(trim(coalesce(p_fields ->> 'text', '')), '');
begin
  if not public.is_service_role() then
    perform public.require_permission('ai.write');
  end if;
  if p_fields is null or jsonb_typeof(p_fields) <> 'object' then
    raise exception 'fields must be an object' using errcode = '22023';
  end if;
  if p_input_hash is null or length(p_input_hash) = 0 then
    raise exception 'input hash missing' using errcode = '22023';
  end if;
  if p_kind = 'account_brief' then
    v_entity := p_key::uuid;
    insert into public.account_brief as t (account_id, fields, cited_claim_ids, input_hash, ai_run_id, prompt_version_id, built_at)
    values (v_entity, p_fields, coalesce(p_cited, '{}'), p_input_hash, p_ai_run_id, p_prompt_version_id, now())
    on conflict (account_id) do update
      set fields = excluded.fields, cited_claim_ids = excluded.cited_claim_ids, input_hash = excluded.input_hash,
          ai_run_id = excluded.ai_run_id, prompt_version_id = excluded.prompt_version_id, built_at = now();
  elsif p_kind = 'contact_summary' then
    v_entity := p_key::uuid;
    insert into public.contact_summary as t (person_id, text, cited_claim_ids, input_hash, ai_run_id, prompt_version_id, built_at)
    values (v_entity, v_text, coalesce(p_cited, '{}'), p_input_hash, p_ai_run_id, p_prompt_version_id, now())
    on conflict (person_id) do update
      set text = excluded.text, cited_claim_ids = excluded.cited_claim_ids, input_hash = excluded.input_hash,
          ai_run_id = excluded.ai_run_id, prompt_version_id = excluded.prompt_version_id, built_at = now();
  elsif p_kind = 'event_why_go' then
    v_entity := p_key::uuid;
    insert into public.event_why_go as t (edition_id, text, cited_fact_ids, input_hash, ai_run_id, prompt_version_id, built_at)
    values (v_entity, v_text, coalesce(p_cited, '{}'), p_input_hash, p_ai_run_id, p_prompt_version_id, now())
    on conflict (edition_id) do update
      set text = excluded.text, cited_fact_ids = excluded.cited_fact_ids, input_hash = excluded.input_hash,
          ai_run_id = excluded.ai_run_id, prompt_version_id = excluded.prompt_version_id, built_at = now();
  elsif p_kind = 'country_summary' then
    if p_key !~ '^[A-Z]{2}$' then
      raise exception 'country must be two capital letters' using errcode = '22023';
    end if;
    v_entity := md5('country_summary:' || p_key)::uuid;
    insert into public.country_summary as t (country, fields, cited_country_fact_ids, input_hash, ai_run_id, prompt_version_id, built_at)
    values (p_key, p_fields, coalesce(p_cited, '{}'), p_input_hash, p_ai_run_id, p_prompt_version_id, now())
    on conflict (country) do update
      set fields = excluded.fields, cited_country_fact_ids = excluded.cited_country_fact_ids, input_hash = excluded.input_hash,
          ai_run_id = excluded.ai_run_id, prompt_version_id = excluded.prompt_version_id, built_at = now();
  elsif p_kind = 'signal_summary' then
    if p_key is null or length(p_key) not between 3 and 200 then
      raise exception 'signal key missing' using errcode = '22023';
    end if;
    v_entity := md5('signal_summary:' || p_key)::uuid;
    insert into public.signal_summary as t (signal_key, text, cited_claim_ids, input_hash, ai_run_id, prompt_version_id, built_at)
    values (p_key, v_text, coalesce(p_cited, '{}'), p_input_hash, p_ai_run_id, p_prompt_version_id, now())
    on conflict (signal_key) do update
      set text = excluded.text, cited_claim_ids = excluded.cited_claim_ids, input_hash = excluded.input_hash,
          ai_run_id = excluded.ai_run_id, prompt_version_id = excluded.prompt_version_id, built_at = now();
  else
    raise exception 'unknown AI text kind %', p_kind using errcode = '22023';
  end if;
  perform public.write_audit(p_kind, v_entity, 'ai_text', null,
    jsonb_build_object('key', p_key, 'cited', coalesce(array_length(p_cited, 1), 0), 'ai_run_id', p_ai_run_id),
    case when public.is_service_role() then 'job' else 'ai_agent' end, null, null);
end;
$$;

create or replace function public.save_personal_fields(
  p_campaign_contact_id uuid,
  p_opening_line text,
  p_why_now text,
  p_cited uuid[],
  p_input_hash text,
  p_ai_run_id uuid
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_row public.campaign_contact%rowtype;
begin
  if not public.is_service_role() then
    perform public.require_permission('outreach.write');
  end if;
  select * into v_row from public.campaign_contact where id = p_campaign_contact_id and removed_at is null for update;
  if not found then
    raise exception 'campaign contact not found' using errcode = 'P0002';
  end if;
  -- A person always wins: an approved row is never replaced by AI text.
  if v_row.personal_status = 'approved' then
    return false;
  end if;
  update public.campaign_contact
     set opening_line = nullif(trim(coalesce(p_opening_line, '')), ''),
         why_now = nullif(trim(coalesce(p_why_now, '')), ''),
         personal_status = 'proposed',
         personal_origin = 'ai',
         personal_cited_claim_ids = coalesce(p_cited, '{}'),
         personal_input_hash = p_input_hash,
         personal_ai_run_id = p_ai_run_id,
         personal_set_by = null,
         personal_set_at = now()
   where id = p_campaign_contact_id;
  perform public.write_audit('campaign_contact', p_campaign_contact_id, 'personal_fields', null,
    jsonb_build_object('status', 'proposed', 'ai_run_id', p_ai_run_id),
    case when public.is_service_role() then 'job' else 'ai_agent' end, null, null);
  return true;
end;
$$;

create or replace function public.approve_personal_fields(
  p_campaign_contact_id uuid,
  p_opening_line text,
  p_why_now text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_row public.campaign_contact%rowtype;
  v_open text := nullif(trim(coalesce(p_opening_line, '')), '');
  v_why text := nullif(trim(coalesce(p_why_now, '')), '');
  v_edited boolean;
begin
  perform public.require_permission('outreach.write');
  select * into v_row from public.campaign_contact where id = p_campaign_contact_id and removed_at is null for update;
  if not found then
    raise exception 'campaign contact not found' using errcode = 'P0002';
  end if;
  v_edited := v_row.personal_origin is distinct from 'ai'
              or v_open is distinct from v_row.opening_line or v_why is distinct from v_row.why_now;
  update public.campaign_contact
     set opening_line = v_open,
         why_now = v_why,
         personal_status = 'approved',
         personal_origin = case when v_edited then 'manual' else 'ai' end,
         personal_cited_claim_ids = case when v_edited then '{}' else personal_cited_claim_ids end,
         personal_set_by = (select auth.uid()),
         personal_set_at = now()
   where id = p_campaign_contact_id;
  perform public.write_audit('campaign_contact', p_campaign_contact_id, 'personal_fields',
    jsonb_build_object('status', v_row.personal_status, 'opening_line', v_row.opening_line, 'why_now', v_row.why_now),
    jsonb_build_object('status', 'approved', 'opening_line', v_open, 'why_now', v_why, 'edited', v_edited),
    'ui', null, null);
end;
$$;

create or replace function public.reject_personal_fields(p_campaign_contact_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_row public.campaign_contact%rowtype;
begin
  perform public.require_permission('outreach.write');
  select * into v_row from public.campaign_contact where id = p_campaign_contact_id and removed_at is null for update;
  if not found then
    raise exception 'campaign contact not found' using errcode = 'P0002';
  end if;
  update public.campaign_contact
     set opening_line = null, why_now = null, personal_status = null, personal_origin = null,
         personal_cited_claim_ids = '{}', personal_input_hash = null, personal_ai_run_id = null,
         personal_set_by = (select auth.uid()), personal_set_at = now()
   where id = p_campaign_contact_id;
  perform public.write_audit('campaign_contact', p_campaign_contact_id, 'personal_fields',
    jsonb_build_object('status', v_row.personal_status, 'opening_line', v_row.opening_line, 'why_now', v_row.why_now),
    null, 'ui', 'rejected', null);
end;
$$;

do $$
declare
  f text;
begin
  foreach f in array array[
    'public.save_ai_text(text, text, jsonb, uuid[], text, uuid, uuid)',
    'public.save_personal_fields(uuid, text, text, uuid[], text, uuid)',
    'public.approve_personal_fields(uuid, text, text)',
    'public.reject_personal_fields(uuid)'
  ] loop
    execute format('revoke all on function %s from public, anon', f);
    execute format('grant execute on function %s to authenticated, service_role', f);
  end loop;
end;
$$;
