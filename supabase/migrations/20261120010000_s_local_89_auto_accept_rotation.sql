-- S-local-89 (remediation plan Phase 7, pre-approved 19 Nov 2026): the Auto-accept job rotates through accounts and
-- pending names instead of always taking the 25 accounts / 50 names with the oldest open suggestion (owner decision 23;
-- the preview of 19 Nov 2026 reached 25 of 955 accounts and 0 of 374 linkable names, because skipped suggestions stay
-- open and keep the same subjects at the front).
--
-- 1. auto_accept_look: per account / pending name, when the job last looked at it and the newest open suggestion it saw.
--    Written only by the job (service role), through record_auto_accept_looks; never by a person; derived bookkeeping,
--    never a fact. Dry runs write nothing.
-- 2. v_auto_accept_accounts / v_auto_accept_names: one row per subject with open AI suggestions (oldest, newest) and
--    its look, so the job orders them in code (extraction rules/auto-accept-queue.ts › rotationOrder, table-tested).

create table public.auto_accept_look (
  subject_kind text not null check (subject_kind in ('account', 'mention')),
  subject_id uuid not null,
  looked_at timestamptz not null default now(),
  -- created_at of the newest open suggestion the job saw for this subject when it looked.
  newest_seen_at timestamptz,
  outcome text not null check (outcome in ('acted', 'nothing', 'failed')),
  job_run_id uuid references public.job_run (id) on delete set null,
  primary key (subject_kind, subject_id)
);

comment on table public.auto_accept_look is
  'S-local-89: when the Auto-accept job last looked at an account or pending name, and the newest open suggestion it saw (rotation; bookkeeping only).';

alter table public.auto_accept_look enable row level security;
create policy auto_accept_look_read on public.auto_accept_look for select to authenticated
  using ((select public.authorize('evidence.write')));

create or replace function public.record_auto_accept_looks(p_kind text, p_looks jsonb, p_job_run_id uuid default null)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_n integer;
begin
  if not public.is_service_role() then
    raise exception 'Only the Auto-accept job records what it looked at' using errcode = '42501';
  end if;
  if p_kind not in ('account', 'mention') then
    raise exception 'kind must be account or mention' using errcode = '22023';
  end if;
  insert into public.auto_accept_look (subject_kind, subject_id, looked_at, newest_seen_at, outcome, job_run_id)
  select p_kind, (l->>'id')::uuid, now(), nullif(l->>'newestSeenAt', '')::timestamptz, l->>'outcome', p_job_run_id
    from jsonb_array_elements(coalesce(p_looks, '[]'::jsonb)) l
  on conflict (subject_kind, subject_id) do update
    set looked_at = excluded.looked_at, newest_seen_at = excluded.newest_seen_at,
        outcome = excluded.outcome, job_run_id = excluded.job_run_id;
  get diagnostics v_n = row_count;
  -- One audit row per call (the run's bookkeeping), not one per subject.
  if v_n > 0 then
    perform public.write_audit('auto_accept_look', coalesce(p_job_run_id, (p_looks->0->>'id')::uuid), p_kind, null,
                               jsonb_build_object('looked_at', v_n), 'job', 'Auto-accept rotation (S-local-89)', null);
  end if;
  return v_n;
end;
$$;

revoke execute on function public.record_auto_accept_looks(text, jsonb, uuid) from public, anon, authenticated;
grant execute on function public.record_auto_accept_looks(text, jsonb, uuid) to service_role;

-- Accounts with open AI suggestions (contact status has its own lane), not merged; with the job's last look.
create view public.v_auto_accept_accounts with (security_invoker = true) as
select ra.account_id,
       a.country_code,
       min(ra.created_at) as oldest_open_at,
       max(ra.created_at) as newest_open_at,
       count(*)::integer as open_rows,
       l.looked_at,
       l.newest_seen_at,
       l.outcome
  from public.research_answer ra
  join public.account a on a.id = ra.account_id and a.merged_into_id is null
  left join public.auto_accept_look l on l.subject_kind = 'account' and l.subject_id = ra.account_id
 where ra.status = 'proposed' and ra.origin = 'ai' and ra.field <> 'contact_status' and ra.account_id is not null
 group by ra.account_id, a.country_code, l.looked_at, l.newest_seen_at, l.outcome;

-- Pending account names (proposed / review) that carry parked suggestions; with the job's last look.
create view public.v_auto_accept_names with (security_invoker = true) as
select m.id as mention_id,
       upper(nullif(m.context->>'country', '')) as country_code,
       min(ra.created_at) as oldest_open_at,
       max(ra.created_at) as newest_open_at,
       count(*)::integer as parked_rows,
       l.looked_at,
       l.newest_seen_at,
       l.outcome
  from public.research_answer ra
  join public.mention m on m.id = ra.mention_id and m.entity_kind = 'account' and m.resolution in ('proposed', 'review')
  left join public.auto_accept_look l on l.subject_kind = 'mention' and l.subject_id = m.id
 where ra.status = 'proposed' and ra.account_id is null and ra.mention_id is not null
 group by m.id, m.context->>'country', l.looked_at, l.newest_seen_at, l.outcome;

grant select on public.v_auto_accept_accounts, public.v_auto_accept_names to authenticated, service_role;
grant select on public.auto_accept_look to authenticated, service_role;
