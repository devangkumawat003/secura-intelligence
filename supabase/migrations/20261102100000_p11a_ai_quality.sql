-- P11a — AI quality loop (S-local-23a, approved 2 Nov 2026; owner decision 14).
-- FR-AIC-6/7/8/10, PRD 3.3 (acceptance rate per source, claim type and prompt
-- version), 15.2 (AI and collectors report: test-set score, drift check).
--
-- 1. v_ai_acceptance: decided AI suggestions per week × prompt version × claim
--    type (research_answer.question) × source, with counts by status and reason.
-- 2. ai_alert: auto-pause, drift and budget alerts (service role raises,
--    approver/admin resolves; audited).
-- 3. set_ai_switch: the service role may call it (the auto-pause job), audited
--    with actor source 'job'. People still need 'ai.switch'.
-- 4. prompt_version.owner_reviewed_by/_at + mark_prompt_reviewed: the Kundli
--    gate needs a person's review of a trial run besides the automatic checks.
--    set_prompt_live refuses a kundli version without it.
-- 5. job_switch rows for the new jobs (ai_quality, ai_drift).

-- ===========================================================================
-- 1. Acceptance rate (PRD 3.3: "per source, claim type and prompt version")
-- ===========================================================================
create or replace view public.v_ai_acceptance
with (security_invoker = true) as
select
  date_trunc('week', ra.decided_at)::date as week,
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
  count(*) filter (where ra.reason = 'duplicate')::integer as rejected_duplicate
from public.research_answer ra
join public.ai_run r on r.id = ra.ai_run_id
left join public.prompt_version pv on pv.id = r.prompt_version_id
join public.source_item si on si.id = ra.source_item_id
left join public.source s on s.id = si.source_id
where ra.origin = 'ai' and ra.status <> 'proposed'
group by 1, 2, 3, 4, 5, 6, 7;
comment on view public.v_ai_acceptance is 'Decided AI suggestions per week, step, prompt version, claim type (question) and source (PRD 3.3, 15.2). Acceptance = (accepted + edited) / decided.';

revoke all on public.v_ai_acceptance from anon;
grant select on public.v_ai_acceptance to authenticated;

-- ===========================================================================
-- 2. ai_alert
-- ===========================================================================
create table public.ai_alert (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('auto_pause', 'drift', 'budget')),
  -- what the alert is about: ai_switch scope + key for auto_pause; 'step' + step for drift.
  scope text not null check (scope in ('all', 'step', 'source')),
  key text not null default '',
  detail jsonb not null default '{}'::jsonb,
  raised_at timestamptz not null default now(),
  job_run_id uuid references public.job_run (id),
  resolved_by uuid references public.app_user (id),
  resolved_at timestamptz,
  resolved_note text,
  check ((resolved_at is null) = (resolved_by is null))
);
-- One open alert per kind and target: a job re-raising it does not pile up rows.
create unique index ai_alert_one_open on public.ai_alert (kind, scope, key) where resolved_at is null;
create index ai_alert_raised_idx on public.ai_alert (raised_at desc);
comment on table public.ai_alert is 'AI alerts (FR-AIC-10 auto-pause, 15.2 drift check, budgets). Raised by jobs (service role), resolved by an approver or admin.';

alter table public.ai_alert enable row level security;
revoke all on public.ai_alert from anon;
revoke insert, update, delete, truncate on public.ai_alert from authenticated;
grant select on public.ai_alert to authenticated;
create policy ai_alert_read on public.ai_alert for select to authenticated using ((select public.authorize('evidence.write')));

create or replace function public.raise_ai_alert(p_kind text, p_scope text, p_key text, p_detail jsonb, p_job_run_id uuid default null)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
begin
  if not public.is_service_role() then
    raise exception 'Only jobs raise AI alerts' using errcode = '42501';
  end if;
  select id into v_id from public.ai_alert
   where kind = p_kind and scope = p_scope and key = coalesce(p_key, '') and resolved_at is null;
  if found then
    update public.ai_alert set detail = coalesce(p_detail, '{}'::jsonb), job_run_id = coalesce(p_job_run_id, job_run_id) where id = v_id;
    return v_id;
  end if;
  insert into public.ai_alert (kind, scope, key, detail, job_run_id)
  values (p_kind, p_scope, coalesce(p_key, ''), coalesce(p_detail, '{}'::jsonb), p_job_run_id)
  returning id into v_id;
  perform public.write_audit('ai_alert', v_id, 'raised', null, jsonb_build_object('kind', p_kind, 'scope', p_scope, 'key', p_key), 'job', null, null);
  return v_id;
end;
$$;

create or replace function public.resolve_ai_alert(p_id uuid, p_note text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.require_permission('ai.switch');
  update public.ai_alert
     set resolved_by = (select auth.uid()), resolved_at = now(), resolved_note = p_note
   where id = p_id and resolved_at is null;
  if not found then
    raise exception 'alert not found or already resolved' using errcode = 'P0002';
  end if;
  perform public.write_audit('ai_alert', p_id, 'resolved', null, to_jsonb(true), 'ui', p_note, null);
end;
$$;

revoke execute on function public.raise_ai_alert(text, text, text, jsonb, uuid) from public, anon, authenticated;
grant execute on function public.raise_ai_alert(text, text, text, jsonb, uuid) to service_role;
revoke execute on function public.resolve_ai_alert(uuid, text) from public, anon;
grant execute on function public.resolve_ai_alert(uuid, text) to authenticated, service_role;

-- ===========================================================================
-- 3. set_ai_switch: the auto-pause job (service role) may switch off, audited as 'job'
-- ===========================================================================
create or replace function public.set_ai_switch(p_scope text, p_key text, p_enabled boolean, p_reason text default null)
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
    perform public.require_permission('ai.switch');
  end if;
  select enabled into v_old from public.ai_switch where scope = p_scope and key = coalesce(p_key, '');
  insert into public.ai_switch (scope, key, enabled, changed_by)
  values (p_scope, coalesce(p_key, ''), p_enabled, (select auth.uid()))
  on conflict (scope, key) do update
    set enabled = excluded.enabled, changed_by = excluded.changed_by, changed_at = now()
  returning id into v_id;
  perform public.write_audit('ai_switch', v_id, p_scope || ':' || coalesce(p_key, ''), to_jsonb(v_old), to_jsonb(p_enabled),
                             case when v_job then 'job' else 'ui' end, p_reason, null);
end;
$$;

-- ===========================================================================
-- 4. Kundli gate: a person reviews a trial run (owner decision 3, P11)
-- ===========================================================================
alter table public.prompt_version
  add column owner_reviewed_by uuid references public.app_user (id),
  add column owner_reviewed_at timestamptz,
  add constraint prompt_version_reviewed_pair check ((owner_reviewed_at is null) = (owner_reviewed_by is null));

create or replace function public.mark_prompt_reviewed(p_id uuid, p_note text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.require_permission('prompt.golive');
  update public.prompt_version
     set owner_reviewed_by = (select auth.uid()), owner_reviewed_at = now()
   where id = p_id and status = 'draft';
  if not found then
    raise exception 'draft prompt version not found' using errcode = 'P0002';
  end if;
  perform public.write_audit('prompt_version', p_id, 'owner_reviewed', null, to_jsonb(true), 'ui', p_note, null);
end;
$$;
revoke execute on function public.mark_prompt_reviewed(uuid, text) from public, anon;
grant execute on function public.mark_prompt_reviewed(uuid, text) to authenticated, service_role;

-- Live only through the gate (FR-AIC-8). Same as P10a, plus: invented dates may
-- not rise, and a kundli version also needs a person's review of a trial run.
create or replace function public.set_prompt_live(p_id uuid, p_reason text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v public.prompt_version%rowtype;
  v_live public.prompt_version%rowtype;
  num text[] := array['precision', 'recall', 'quotesFound'];
  f text;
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
  if v.step = 'kundli' then
    if v.owner_reviewed_at is null then
      raise exception 'a person must review a trial Kundli first' using errcode = 'P0001', hint = 'not_reviewed';
    end if;
    if coalesce((v.eval_score ->> 'gatePassed')::boolean, false) is not true then
      raise exception 'the Kundli checks did not pass' using errcode = 'P0001', hint = 'checks_failed';
    end if;
  end if;
  select * into v_live from public.prompt_version where step = v.step and status = 'live' for update;
  if found and v_live.eval_score is not null then
    foreach f in array num loop
      if coalesce((v.eval_score ->> f)::numeric, 0) < coalesce((v_live.eval_score ->> f)::numeric, 0) then
        raise exception 'this version scores lower than the live one (%)', f using errcode = 'P0001', hint = 'scores_lower';
      end if;
    end loop;
    if coalesce((v.eval_score ->> 'overstated')::numeric, 0) > coalesce((v_live.eval_score ->> 'overstated')::numeric, 0)
       or coalesce((v.eval_score ->> 'inventedDates')::numeric, 0) > coalesce((v_live.eval_score ->> 'inventedDates')::numeric, 0) then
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

-- ===========================================================================
-- 5. Job kill switches for the new jobs
-- ===========================================================================
insert into public.job_switch (job, note) values
  ('ai_quality', 'Daily: pause a source or AI step whose acceptance stays under the threshold (FR-AIC-10)'),
  ('ai_drift', 'Monthly: re-run the test set on the live reader prompt (PRD 15.2 drift check)')
on conflict (job) do nothing;

-- ai_budget v2: the smallest number of decisions before a scope can be paused
-- (a 14-day window with two rejections must not switch a source off).
update public.rule_version set valid_to = now()
 where rule = 'ai_budget' and program = 'dfr' and valid_to is null;
insert into public.rule_version (rule, program, version, params, reason)
select 'ai_budget', 'dfr', coalesce(max(version), 0) + 1,
       (select params from public.rule_version where rule = 'ai_budget' and program = 'dfr' order by version desc limit 1)
         || '{"pauseMinDecisions": 10}'::jsonb,
       'P11a: auto-pause needs at least 10 decided suggestions in the window (FR-AIC-10)'
  from public.rule_version where rule = 'ai_budget' and program = 'dfr';
