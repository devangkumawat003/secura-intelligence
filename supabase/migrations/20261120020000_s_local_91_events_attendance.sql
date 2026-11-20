-- S-local-91 (approved by the owner 19 Nov 2026, "Approve all four" + "Build the AI step now"), after the
-- Events boards V13_EventsByPartner, V15_EventsAll and V15_EventPage on the V8 canvas (page "Events").
--
-- 1. event_participation.level: attendance level L1 (our team attends), L2 (partner-led marketing),
--    L3 (brochure, partner runs it). Only with decision = 'go'. RPC set_event_attendance takes the screen value
--    (none, going, not_going, L1, L2, L3) and writes decision + level (event.plan, audited).
-- 2. event_participation.note grows to 20,000 characters: the event page's team Notes (bold and bullets only,
--    stored as plain text with **bold** and "- " lines). RPC set_event_notes (event.plan, audited).
-- 3. partner.is_priority: the owner's priority partner list ("we will keep changing the priority partners list").
--    RPC set_partner_priority (accounts.write, audited). Seeded: Genetec, Milestone Systems, Senhive, ASTRID.
--    v_event_partners gains is_priority (added at the end; the view keeps its columns).
-- 4. rule_version 'event_priority' (events/rules/priority.ts): High = a priority partner or highAccounts+ of our
--    accounts attending; Medium = any other partner or mediumAccounts+ accounts; Low = the rest, and every event
--    whose segment is not set while requireSegment is true. Plain counts, no weighted score (owner decision 15).
-- 5. AI text step event_synopsis (the event page's Synopsis): ai_run / prompt_version step lists, ai_switch row,
--    cache table event_synopsis (a cache, never a fact), save_ai_text gains the branch. Prompt
--    prompts/event_synopsis/v1.md seeds itself on first use; later versions go live only through the eval gate.
-- Scale and footfall is NOT here: it reads S-local-90's v_edition_size once that is approved and applied.

-- Small helper for this file: add values to a "col = ANY (ARRAY[...])" CHECK, keeping every value already allowed.
create or replace function pg_temp.extend_check(p_table regclass, p_like text, p_name text, p_col text, p_add text[])
returns void language plpgsql as $$
declare
  r record;
  v_vals text[] := '{}';
  v_more text[];
  v_data text[];
begin
  for r in select conname, pg_get_constraintdef(oid) as def from pg_constraint
           where conrelid = p_table and contype = 'c' and pg_get_constraintdef(oid) like p_like
  loop
    select coalesce(array_agg(t.m[1]), '{}') into v_more from regexp_matches(r.def, '''([^'']+)''', 'g') as t(m);
    v_vals := v_vals || v_more;
    execute format('alter table %s drop constraint %I', p_table, r.conname);
  end loop;
  -- every value already stored stays allowed, whatever the old CHECK text looked like
  execute format('select coalesce(array_agg(distinct %I::text), ''{}'') from %s where %I is not null', p_col, p_table, p_col) into v_data;
  select array_agg(distinct v) into v_vals from unnest(v_vals || v_data || p_add) as v;
  execute format('alter table %s add constraint %I check (%I = any (%L::text[]))', p_table, p_name, p_col, v_vals);
end $$;

-- ===========================================================================
-- 1. Attendance level
-- ===========================================================================
alter table public.event_participation
  add column level text check (level in ('L1', 'L2', 'L3')),
  add constraint event_participation_level_needs_go check (level is null or decision = 'go');
comment on column public.event_participation.level is 'S-local-91: attendance level when decision = go: L1 our team attends, L2 partner-led marketing, L3 brochure, partner runs it. Set by a person (set_event_attendance).';

create or replace function public.set_event_attendance(p_edition_id uuid, p_value text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
  v_old jsonb;
  v_new jsonb;
  v_decision text;
  v_level text;
begin
  perform public.require_permission('event.plan');
  if p_value is null or p_value not in ('none', 'going', 'not_going', 'L1', 'L2', 'L3') then
    raise exception 'attendance must be none, going, not_going, L1, L2 or L3' using errcode = '22023', hint = 'attendance';
  end if;
  if not exists (select 1 from public.event_edition where id = p_edition_id) then
    raise exception 'edition not found' using errcode = 'P0002';
  end if;
  v_decision := case p_value when 'none' then 'undecided' when 'not_going' then 'no_go' else 'go' end;
  v_level := case when p_value in ('L1', 'L2', 'L3') then p_value else null end;

  select to_jsonb(p) - 'id' - 'created_at' - 'updated_at' into v_old from public.event_participation p where p.edition_id = p_edition_id for update;

  insert into public.event_participation as ep (edition_id, decision, level, kind, decided_by, decided_at)
  values (p_edition_id, v_decision, v_level,
          case when v_decision = 'no_go' then 'not_attending' else null end,
          case when v_decision = 'undecided' then null else (select auth.uid()) end,
          case when v_decision = 'undecided' then null else now() end)
  on conflict (edition_id) do update
     set decision = excluded.decision,
         level = excluded.level,
         kind = case when excluded.decision = 'no_go' then 'not_attending'
                     when ep.kind = 'not_attending' then null
                     else ep.kind end,
         decided_by = case when excluded.decision = ep.decision and excluded.level is not distinct from ep.level then ep.decided_by else excluded.decided_by end,
         decided_at = case when excluded.decision = ep.decision and excluded.level is not distinct from ep.level then ep.decided_at else excluded.decided_at end
  returning id into v_id;

  select to_jsonb(p) - 'id' - 'created_at' - 'updated_at' into v_new from public.event_participation p where p.id = v_id;
  perform public.write_audit('event_participation', v_id, 'attendance', v_old, v_new, 'ui', null, null);
  return v_id;
end;
$$;
revoke execute on function public.set_event_attendance(uuid, text) from public, anon;
grant execute on function public.set_event_attendance(uuid, text) to authenticated, service_role;

-- set_event_attending / set_event_participation keep working; a decision that is no longer go clears the level.
create or replace function public.event_participation_clear_level()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.decision <> 'go' then
    new.level := null;
  end if;
  return new;
end;
$$;
create trigger event_participation_clear_level before insert or update on public.event_participation
  for each row execute function public.event_participation_clear_level();

-- ===========================================================================
-- 2. Team notes
-- ===========================================================================
do $$
declare r record;
begin
  for r in select conname from pg_constraint
           where conrelid = 'public.event_participation'::regclass and contype = 'c'
             and pg_get_constraintdef(oid) like '%length(note)%'
  loop
    execute format('alter table public.event_participation drop constraint %I', r.conname);
  end loop;
end $$;
alter table public.event_participation
  add constraint event_participation_note_length check (note is null or length(note) <= 20000);
comment on column public.event_participation.note is 'S-local-38, S-local-91: the team''s notes on this edition (event page Notes; **bold** and "- " bullet lines only), up to 20,000 characters. Set by a person.';

create or replace function public.set_event_notes(p_edition_id uuid, p_notes text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
  v_old text;
  v_note text := nullif(trim(coalesce(p_notes, '')), '');
begin
  perform public.require_permission('event.plan');
  if not exists (select 1 from public.event_edition where id = p_edition_id) then
    raise exception 'edition not found' using errcode = 'P0002';
  end if;
  if v_note is not null and length(v_note) > 20000 then
    raise exception 'notes are limited to 20,000 characters' using errcode = '22023', hint = 'notes';
  end if;
  select p.note into v_old from public.event_participation p where p.edition_id = p_edition_id for update;

  insert into public.event_participation as ep (edition_id, note)
  values (p_edition_id, v_note)
  on conflict (edition_id) do update set note = excluded.note
  returning id into v_id;

  perform public.write_audit('event_participation', v_id, 'note', to_jsonb(v_old), to_jsonb(v_note), 'ui', null, null);
  return v_id;
end;
$$;
revoke execute on function public.set_event_notes(uuid, text) from public, anon;
grant execute on function public.set_event_notes(uuid, text) to authenticated, service_role;

-- ===========================================================================
-- 3. Priority partners
-- ===========================================================================
alter table public.partner add column is_priority boolean not null default false;
comment on column public.partner.is_priority is 'S-local-91: on the owner''s priority partner list (Events › By partner; their events are High). Set by a person (set_partner_priority).';

create or replace function public.set_partner_priority(p_partner_id uuid, p_priority boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_old boolean;
begin
  perform public.require_permission('accounts.write');
  if p_priority is null then
    raise exception 'priority must be true or false' using errcode = '22023', hint = 'priority';
  end if;
  select is_priority into v_old from public.partner where id = p_partner_id for update;
  if not found then
    raise exception 'partner not found' using errcode = 'P0002';
  end if;
  if v_old = p_priority then
    return;
  end if;
  update public.partner set is_priority = p_priority where id = p_partner_id;
  perform public.write_audit('partner', p_partner_id, 'is_priority', to_jsonb(v_old), to_jsonb(p_priority), 'ui', null, null);
end;
$$;
revoke execute on function public.set_partner_priority(uuid, boolean) from public, anon;
grant execute on function public.set_partner_priority(uuid, boolean) to authenticated, service_role;

-- The owner's first list (19 Nov 2026): Genetec, Milestone Systems, Senhive, ASTRID.
do $$
declare r record;
begin
  for r in select pt.id from public.partner pt join public.account a on a.id = pt.account_id
           where a.merged_into_id is null
             and lower(a.canonical_name) in ('genetec', 'milestone systems', 'senhive', 'astrid')
             and not pt.is_priority
  loop
    update public.partner set is_priority = true where id = r.id;
    perform public.write_audit('partner', r.id, 'is_priority', to_jsonb(false), to_jsonb(true), 'job',
      'S-local-91: the owner''s first priority partner list (Genetec, Milestone Systems, Senhive, ASTRID), 19 Nov 2026', null);
  end loop;
end $$;

create or replace view public.v_event_partners with (security_invoker = true) as
 WITH present AS (
         SELECT pr_1.edition_id,
            pr_1.account_id,
            'presence'::text AS via,
            pr_1.role,
            NULL::uuid AS person_id,
            NULL::text AS person_name,
            pr_1.source_item_id,
            pr_1.words,
            pr_1.review_status,
            pr_1.id AS row_id
           FROM public.event_presence pr_1
          WHERE pr_1.review_status <> 'undone'::text
        UNION ALL
         SELECT ap.edition_id,
            e.account_id,
            'person'::text AS text,
            ap.role,
            ap.person_id,
            p.full_name,
            ap.source_item_id,
            ap.words,
            ap.review_status,
            ap.id
           FROM public.event_appearance ap
             JOIN public.person p ON p.id = ap.person_id AND p.merged_into_id IS NULL
             JOIN public.employment e ON e.person_id = ap.person_id AND e.end_date IS NULL
          WHERE ap.review_status <> 'undone'::text
        )
 SELECT pr.edition_id,
    ed.series_id,
    s.name AS series_name,
    ed.edition_label,
    ed.year,
    ed.start_date,
    ed.end_date,
    ed.city,
    ed.status AS edition_status,
    pt.id AS partner_id,
    a.id AS account_id,
    a.canonical_name AS partner_name,
    pt.partner_type,
    pr.via,
    pr.role,
    pr.person_id,
    pr.person_name,
    pr.source_item_id,
    pr.words,
    pr.review_status,
    pr.row_id,
    pt.is_priority
   FROM present pr
     JOIN public.partner pt ON pt.account_id = pr.account_id
     JOIN public.account a ON a.id = pt.account_id
     JOIN public.event_edition ed ON ed.id = pr.edition_id
     JOIN public.event_series s ON s.id = ed.series_id;
revoke all on public.v_event_partners from anon;
grant select on public.v_event_partners to authenticated;

-- ===========================================================================
-- 4. Event priority rule
-- ===========================================================================
select pg_temp.extend_check('public.rule_version'::regclass, '%rule = ANY%', 'rule_version_rule_check', 'rule', array['event_priority']);
insert into public.rule_version (rule, program, version, params, reason)
select 'event_priority', 'dfr', 1,
       jsonb_build_object('highAccounts', 4, 'mediumAccounts', 1, 'requireSegment', true),
       'Owner, 19 Nov 2026 (S-local-91): High = a priority partner or 4+ of our accounts attending; Medium = any other partner or 1-3 accounts; Low = the rest, or segment not set.'
where not exists (select 1 from public.rule_version where rule = 'event_priority' and program = 'dfr');

-- ===========================================================================
-- 5. AI text step event_synopsis
-- ===========================================================================
select pg_temp.extend_check('public.ai_run'::regclass, '%step = ANY%', 'ai_run_step_check', 'step', array['event_synopsis']);
select pg_temp.extend_check('public.prompt_version'::regclass, '%step = ANY%', 'prompt_version_step_check', 'step', array['event_synopsis']);
insert into public.ai_switch (scope, key)
select 'step', 'event_synopsis'
where not exists (select 1 from public.ai_switch where scope = 'step' and key = 'event_synopsis');

create table public.event_synopsis (
  edition_id uuid primary key references public.event_edition (id),
  text text check (text is null or length(trim(text)) > 0),
  cited_fact_ids uuid[] not null default '{}',
  input_hash text not null check (length(input_hash) between 1 and 100),
  ai_run_id uuid references public.ai_run (id),
  prompt_version_id uuid references public.prompt_version (id),
  built_at timestamptz not null default now()
);
comment on table public.event_synopsis is 'S-local-91: AI Synopsis per edition (event page), citing event_presence / event_appearance / partner / edition ids it was given. A cache, never a fact.';
alter table public.event_synopsis enable row level security;
revoke all on public.event_synopsis from anon;
revoke insert, update, delete, truncate on public.event_synopsis from authenticated;
grant select on public.event_synopsis to authenticated;
create policy event_synopsis_read on public.event_synopsis for select to authenticated using (true);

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
  elsif p_kind = 'event_synopsis' then
    v_entity := p_key::uuid;
    insert into public.event_synopsis as t (edition_id, text, cited_fact_ids, input_hash, ai_run_id, prompt_version_id, built_at)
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
