-- P10a: AI page reader + second reviewer (owner decision 10 step 3; S-local-13c
-- prompt_version + ai_run (+ ai_run_step for the P10b agent), S-local-1 AI
-- switches, S-8/S-9 provenance on proposals). PRD FR-SIG-6/8-12, FR-AIC-1-11,
-- rule 9.13, NFR-14-18.
--
-- AI writes proposals only (research_answer, origin 'ai', through the same
-- propose_answer RPC a person or an import uses). Every proposal carries its
-- run (ai_run: step, prompt version, model, tokens, cost, dropped fields with
-- reasons). Switches at three levels (all / step / source) are audited.
-- Prompts are versioned rows; one is live per step; going live needs
-- 'prompt.golive' and a recorded eval score (the gate runs in CI).

-- ===========================================================================
-- 1. prompt_version
-- ===========================================================================
create table public.prompt_version (
  id uuid primary key default gen_random_uuid(),
  step text not null check (step in ('reader', 'verifier', 'relevance', 'research', 'kundli', 'account_brief')),
  version integer not null check (version > 0),
  label text generated always as (step || '-v' || version::text) stored,
  body text not null check (length(trim(body)) > 0),
  -- Pinned model id for this version (null = the step's env default).
  model text,
  status text not null default 'draft' check (status in ('draft', 'live', 'retired')),
  eval_score jsonb,
  eval_at timestamptz,
  approved_by uuid references public.app_user (id),
  approved_at timestamptz,
  note text,
  created_at timestamptz not null default now(),
  created_by uuid default auth.uid(),
  updated_at timestamptz not null default now(),
  unique (step, version)
);
create unique index prompt_version_one_live on public.prompt_version (step) where status = 'live';
create trigger prompt_version_set_updated_at before update on public.prompt_version
  for each row execute function public.set_updated_at();
comment on table public.prompt_version is 'One prompt per AI step, versioned (FR-AIC-9). One live per step; live only through the eval gate (FR-AIC-8).';

-- ===========================================================================
-- 2. ai_run (+ ai_run_step for the research agent, P10b)
-- ===========================================================================
create table public.ai_run (
  id uuid primary key default gen_random_uuid(),
  step text not null check (step in ('reader', 'verifier', 'relevance', 'research', 'kundli', 'account_brief')),
  prompt_version_id uuid references public.prompt_version (id),
  model text not null,
  source_item_id uuid references public.source_item (id),
  account_id uuid references public.account (id),
  trigger text not null default 'job' check (trigger in ('job', 'ui', 'eval')),
  status text not null default 'running' check (status in ('running', 'succeeded', 'failed', 'skipped')),
  tokens_in integer,
  tokens_out integer,
  cost_usd numeric(10, 4),
  proposals_created integer not null default 0,
  -- [{question, field, value, reason, detail}] refused before review (FR-SIG-6/12).
  dropped jsonb not null default '[]'::jsonb,
  error text,
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  created_by uuid
);
create index ai_run_item_idx on public.ai_run (source_item_id, step, started_at desc);
create index ai_run_account_idx on public.ai_run (account_id, started_at desc);
create index ai_run_started_idx on public.ai_run (started_at desc);
comment on table public.ai_run is 'One AI call (or agent run): provenance for every proposal (FR-SIG-10, NFR-15), tokens, cost, what was dropped and why.';

create table public.ai_run_step (
  id uuid primary key default gen_random_uuid(),
  ai_run_id uuid not null references public.ai_run (id),
  step_no integer not null check (step_no > 0),
  tool text not null,
  input text,
  result_count integer,
  saved_item_ids uuid[] not null default '{}',
  skipped jsonb not null default '[]'::jsonb,
  why_next text,
  cost_usd numeric(10, 4),
  created_at timestamptz not null default now(),
  unique (ai_run_id, step_no)
);
comment on table public.ai_run_step is 'The research agent trace (P10b): one row per tool call.';

alter table public.research_answer
  add constraint research_answer_ai_run_fkey foreign key (ai_run_id) references public.ai_run (id),
  add constraint research_answer_ai_has_run check (origin <> 'ai' or ai_run_id is not null);

-- ===========================================================================
-- 3. ai_switch (S-local-1): all / step / source, audited
-- ===========================================================================
create table public.ai_switch (
  id uuid not null default gen_random_uuid() unique,
  scope text not null check (scope in ('all', 'step', 'source')),
  -- '' for all; the step name; the source id (source_item.source_id) as text.
  key text not null default '',
  enabled boolean not null default true,
  changed_by uuid references public.app_user (id),
  changed_at timestamptz not null default now(),
  primary key (scope, key)
);
insert into public.ai_switch (scope, key) values ('all', ''), ('step', 'reader'), ('step', 'verifier'), ('step', 'relevance'), ('step', 'research'), ('step', 'kundli');
comment on table public.ai_switch is 'AI off switches at three levels (FR-AIC-5). Off stops new proposals; existing ones stay reviewable.';

create or replace function public.set_ai_switch(p_scope text, p_key text, p_enabled boolean, p_reason text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
  v_old boolean;
begin
  perform public.require_permission('ai.switch');
  insert into public.ai_switch (scope, key, enabled, changed_by)
  values (p_scope, coalesce(p_key, ''), p_enabled, (select auth.uid()))
  on conflict (scope, key) do update
    set enabled = excluded.enabled, changed_by = excluded.changed_by, changed_at = now()
  returning id, (select s.enabled from public.ai_switch s where s.scope = p_scope and s.key = coalesce(p_key, '')) into v_id, v_old;
  perform public.write_audit('ai_switch', v_id, p_scope || ':' || coalesce(p_key, ''), null, to_jsonb(p_enabled), 'ui', p_reason, null);
end;
$$;

/* True when AI may run this step on this source (all → step → source). */
create or replace function public.ai_enabled(p_step text, p_source_id uuid default null)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select enabled from public.ai_switch where scope = 'all' and key = ''), true)
     and coalesce((select enabled from public.ai_switch where scope = 'step' and key = p_step), true)
     and (p_source_id is null or coalesce((select enabled from public.ai_switch where scope = 'source' and key = p_source_id::text), true));
$$;

-- ===========================================================================
-- 4. Budgets (rule_version ai_budget) and the queue limit
-- ===========================================================================
alter table public.rule_version drop constraint rule_version_rule_check;
alter table public.rule_version add constraint rule_version_rule_check check (rule in (
    'source_tiers', 'confidence', 'stage_ladder', 'score_weights',
    'tier_cutoffs', 'keywords', 'metric_definitions', 'warm_path_weights', 'ai_budget'));
insert into public.rule_version (rule, program, version, params, reason) values
  ('ai_budget', 'dfr', 1,
   '{"perRunUsd": 0.5, "monthlyUsd": 50, "maxOpenProposals": 200, "pauseBelowAcceptance": 0.7, "pauseAfterDays": 14, "pagesPerJob": 20}',
   'P10a: per-run and monthly budgets (NFR-14/16), the review queue limit (FR-AIC-10 PROPOSED 200)');

-- ===========================================================================
-- 5. Runs: begin / finish (service role or evidence.write)
-- ===========================================================================
create or replace function public.ai_run_begin(
  p_step text,
  p_prompt_version_id uuid,
  p_model text,
  p_source_item_id uuid default null,
  p_account_id uuid default null,
  p_trigger text default 'job'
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
  insert into public.ai_run (step, prompt_version_id, model, source_item_id, account_id, trigger, created_by)
  values (p_step, p_prompt_version_id, p_model, p_source_item_id, p_account_id, p_trigger, (select auth.uid()))
  returning id into v_id;
  return v_id;
end;
$$;

create or replace function public.ai_run_finish(
  p_run_id uuid,
  p_status text,
  p_tokens_in integer default null,
  p_tokens_out integer default null,
  p_cost_usd numeric default null,
  p_proposals_created integer default 0,
  p_dropped jsonb default '[]'::jsonb,
  p_error text default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_service_role() then
    perform public.require_permission('evidence.write');
  end if;
  if p_status not in ('succeeded', 'failed', 'skipped') then
    raise exception 'a run finishes as succeeded, failed or skipped' using errcode = '22023';
  end if;
  update public.ai_run
     set status = p_status, tokens_in = p_tokens_in, tokens_out = p_tokens_out, cost_usd = p_cost_usd,
         proposals_created = coalesce(p_proposals_created, 0), dropped = coalesce(p_dropped, '[]'::jsonb),
         error = left(p_error, 2000), finished_at = now()
   where id = p_run_id and status = 'running';
  if not found then
    raise exception 'run not found or already finished' using errcode = 'P0002';
  end if;
end;
$$;

create or replace function public.ai_run_add_step(
  p_run_id uuid, p_step_no integer, p_tool text, p_input text, p_result_count integer,
  p_saved_item_ids uuid[] default '{}', p_skipped jsonb default '[]'::jsonb, p_why_next text default null, p_cost_usd numeric default null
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
  insert into public.ai_run_step (ai_run_id, step_no, tool, input, result_count, saved_item_ids, skipped, why_next, cost_usd)
  values (p_run_id, p_step_no, p_tool, left(p_input, 2000), p_result_count, coalesce(p_saved_item_ids, '{}'), coalesce(p_skipped, '[]'::jsonb), left(p_why_next, 500), p_cost_usd)
  returning id into v_id;
  return v_id;
end;
$$;

-- The second reviewer's verdict on a proposal (service role or evidence.write).
create or replace function public.set_answer_verdict(p_answer_id uuid, p_verdict text, p_note text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_service_role() then
    perform public.require_permission('evidence.write');
  end if;
  if p_verdict not in ('ok', 'wrong', 'not_supported', 'missed') then
    raise exception 'unknown verdict %', p_verdict using errcode = '22023';
  end if;
  update public.research_answer
     set verifier_verdict = p_verdict, verifier_note = left(p_note, 500)
   where id = p_answer_id and status = 'proposed';
end;
$$;

-- ===========================================================================
-- 6. Prompt versions: draft, go live (gated), retire, record an eval
-- ===========================================================================
create or replace function public.create_prompt_version(p_step text, p_body text, p_model text default null, p_note text default null)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
  v_version integer;
begin
  perform public.require_permission('ai.switch');
  select coalesce(max(version), 0) + 1 into v_version from public.prompt_version where step = p_step;
  insert into public.prompt_version (step, version, body, model, note)
  values (p_step, v_version, p_body, nullif(trim(coalesce(p_model, '')), ''), p_note)
  returning id into v_id;
  perform public.write_audit('prompt_version', v_id, null, null, jsonb_build_object('step', p_step, 'version', v_version), 'ui', p_note, null);
  return v_id;
end;
$$;

-- The eval runner records a score (service role or ai.switch).
create or replace function public.record_prompt_eval(p_id uuid, p_score jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_service_role() then
    perform public.require_permission('ai.switch');
  end if;
  update public.prompt_version set eval_score = p_score, eval_at = now() where id = p_id;
  if not found then
    raise exception 'prompt version not found' using errcode = 'P0002';
  end if;
end;
$$;

-- Live only through the gate (FR-AIC-8): needs 'prompt.golive', an eval score,
-- and a score >= the live version's on precision, recall, quotes found and
-- overstated stages (the first version of a step needs only a score).
create or replace function public.set_prompt_live(p_id uuid, p_reason text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v public.prompt_version%rowtype;
  v_live public.prompt_version%rowtype;
begin
  perform public.require_permission('prompt.golive');
  select * into v from public.prompt_version where id = p_id for update;
  if not found then
    raise exception 'prompt version not found' using errcode = 'P0002';
  end if;
  if v.status = 'live' then return; end if;
  if v.eval_score is null then
    raise exception 'run the eval first' using errcode = 'P0001', hint = 'no_eval';
  end if;
  select * into v_live from public.prompt_version where step = v.step and status = 'live' for update;
  if found and v_live.eval_score is not null then
    if coalesce((v.eval_score ->> 'precision')::numeric, 0) < coalesce((v_live.eval_score ->> 'precision')::numeric, 0)
       or coalesce((v.eval_score ->> 'recall')::numeric, 0) < coalesce((v_live.eval_score ->> 'recall')::numeric, 0)
       or coalesce((v.eval_score ->> 'quotesFound')::numeric, 0) < coalesce((v_live.eval_score ->> 'quotesFound')::numeric, 0)
       or coalesce((v.eval_score ->> 'overstated')::numeric, 0) > coalesce((v_live.eval_score ->> 'overstated')::numeric, 0) then
      raise exception 'this version scores lower than the live one' using errcode = 'P0001', hint = 'scores_lower';
    end if;
  end if;
  if found then
    update public.prompt_version set status = 'retired' where id = v_live.id;
    perform public.write_audit('prompt_version', v_live.id, 'status', to_jsonb('live'::text), to_jsonb('retired'::text), 'ui', p_reason, null);
  end if;
  update public.prompt_version
     set status = 'live', approved_by = (select auth.uid()), approved_at = now()
   where id = p_id;
  perform public.write_audit('prompt_version', p_id, 'status', to_jsonb(v.status), to_jsonb('live'::text), 'ui', p_reason, null);
end;
$$;

-- Seeding a step's first version from the repo file: live at once (no live to beat), service role or ai.switch.
create or replace function public.seed_prompt_version(p_step text, p_body text, p_model text default null)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
begin
  if not public.is_service_role() then
    perform public.require_permission('ai.switch');
  end if;
  if exists (select 1 from public.prompt_version where step = p_step) then
    select id into v_id from public.prompt_version where step = p_step and status = 'live';
    return v_id;
  end if;
  insert into public.prompt_version (step, version, body, model, status, approved_at, note)
  values (p_step, 1, p_body, nullif(trim(coalesce(p_model, '')), ''), 'live', now(), 'seeded from the repo file')
  returning id into v_id;
  perform public.write_audit('prompt_version', v_id, 'status', null, to_jsonb('live'::text),
    case when public.is_service_role() then 'job' else 'ui' end, 'first version, seeded', null);
  return v_id;
end;
$$;

create or replace function public.retire_prompt_version(p_id uuid, p_reason text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_old text;
begin
  perform public.require_permission('prompt.golive');
  select status into v_old from public.prompt_version where id = p_id for update;
  if not found then
    raise exception 'prompt version not found' using errcode = 'P0002';
  end if;
  update public.prompt_version set status = 'retired' where id = p_id;
  perform public.write_audit('prompt_version', p_id, 'status', to_jsonb(v_old), to_jsonb('retired'::text), 'ui', p_reason, null);
end;
$$;

-- ===========================================================================
-- 7. The reader queue: saved web pages the reader has not read (oldest first)
-- ===========================================================================
create view public.v_ai_reader_queue
with (security_invoker = true) as
select si.id as source_item_id, si.url, si.title, si.tier, si.source_id, si.fetched_at, si.language
from public.source_item si
where si.capture_kind in ('web', 'pasted_text', 'file')
  and si.snapshot_path is not null
  and not exists (select 1 from public.source_item newer where newer.supersedes_item_id = si.id)
  and not exists (select 1 from public.ai_run r where r.source_item_id = si.id and r.step = 'reader' and r.status in ('running', 'succeeded'))
order by si.fetched_at asc;

-- Spend this month and open proposals, for budgets and the pause (NFR-14/16).
create or replace function public.ai_usage()
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select jsonb_build_object(
    'monthUsd', (select coalesce(sum(cost_usd), 0) from public.ai_run where started_at >= date_trunc('month', now())),
    'openProposals', (select count(*) from public.research_answer where status = 'proposed' and origin = 'ai'),
    'runsToday', (select count(*) from public.ai_run where started_at >= date_trunc('day', now())),
    'acceptance30d', (
      select case when count(*) = 0 then null
             else round(count(*) filter (where status in ('accepted', 'edited'))::numeric / count(*), 3) end
      from public.research_answer
      where origin = 'ai' and status <> 'proposed' and decided_at >= now() - interval '30 days')
  );
$$;

-- ===========================================================================
-- 8. Privileges
-- ===========================================================================
alter table public.prompt_version enable row level security;
alter table public.ai_run enable row level security;
alter table public.ai_run_step enable row level security;
alter table public.ai_switch enable row level security;
revoke all on public.prompt_version, public.ai_run, public.ai_run_step, public.ai_switch, public.v_ai_reader_queue from anon;
revoke insert, update, delete, truncate on public.prompt_version, public.ai_run, public.ai_run_step, public.ai_switch from authenticated;
grant select on public.prompt_version, public.ai_run, public.ai_run_step, public.ai_switch, public.v_ai_reader_queue to authenticated;
create policy prompt_version_read on public.prompt_version for select to authenticated using ((select public.authorize('evidence.write')));
create policy ai_run_read on public.ai_run for select to authenticated using ((select public.authorize('evidence.write')));
create policy ai_run_step_read on public.ai_run_step for select to authenticated using ((select public.authorize('evidence.write')));
create policy ai_switch_read on public.ai_switch for select to authenticated using ((select public.authorize('evidence.write')));

do $$
declare
  f text;
begin
  foreach f in array array[
    'public.set_ai_switch(text, text, boolean, text)',
    'public.ai_run_begin(text, uuid, text, uuid, uuid, text)',
    'public.ai_run_finish(uuid, text, integer, integer, numeric, integer, jsonb, text)',
    'public.ai_run_add_step(uuid, integer, text, text, integer, uuid[], jsonb, text, numeric)',
    'public.set_answer_verdict(uuid, text, text)',
    'public.create_prompt_version(text, text, text, text)',
    'public.record_prompt_eval(uuid, jsonb)',
    'public.set_prompt_live(uuid, text)',
    'public.seed_prompt_version(text, text, text)',
    'public.retire_prompt_version(uuid, text)'
  ] loop
    execute format('revoke execute on function %s from public, anon', f);
    execute format('grant execute on function %s to authenticated, service_role', f);
  end loop;
end;
$$;
revoke execute on function public.ai_enabled(text, uuid) from public, anon;
grant execute on function public.ai_enabled(text, uuid) to authenticated, service_role;
revoke execute on function public.ai_usage() from public, anon;
grant execute on function public.ai_usage() to authenticated, service_role;
