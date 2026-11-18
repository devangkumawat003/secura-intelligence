-- S-local-35 (approved by the owner 10 Nov 2026, docs/schema-changes.md; V7 plan docs/v7-build-plan.md, phase V7-3):
-- Signals and change history. Rule 9.15 (signal priority), owner decision 6. Owner module: recommendations.
--
-- 1. rule_version 'signal_priority' (CHECK extended in place, every existing value kept):
--    recentDays 30 (how new a dock fact, stage move or contact move must be to be Priority: "act this week"
--    needs a recent change), tenderDays 30, waiverDays 90, cap 10 (Priority rows shown per person).
-- 2. account_change: one row per change of a derived value (SCUBA tier, current stage, DJI dock evidence,
--    priority), written only by detect_account_changes() (the nightly detect_changes job). It feeds the
--    account History tab and the "Stage moved" signals.
--    account_derived_snapshot: the last value the job saw per account and field (the diff base). The first
--    run only records the baseline (no change rows).
-- 3. signal_summary: the AI "why it matters" line per signal key (cited claim ids, ai_run). Empty until V7-10.
-- 4. v_signal: one row per signal. Facts (via v_account_timeline): DJI or Unknown-vendor dock → New dock,
--    other vendor → Competitor, tender/grant → Money, waiver → Waiver, any fact whose sources disagree →
--    Check needed. Tender notices (register_record, matched or not) → Money; waiver records → Waiver;
--    account_change stage rows → Stage moved; Champion / Decision maker contacts joining or leaving → People;
--    event attendance and meetings (via v_account_timeline) → Event. A record not matched to an account is
--    Pending review (reviewed = false) and never Priority. Priority (rule 9.15) is computed here and by the
--    pure rule recommendations/rules/signal-priority.ts (parity test tests/db/s-local-35-36-signals.test.ts),
--    both from the inputs in `detail`.

-- 1. rule_version ------------------------------------------------------------------------------
do $$
declare
  v_def text;
  v_vals text[];
begin
  select pg_get_constraintdef(oid) into v_def from pg_constraint where conname = 'rule_version_rule_check' and conrelid = 'public.rule_version'::regclass;
  -- The CHECK reads either ARRAY['a'::text, …] or '{a,b,…}'::text[] (as the last migration wrote it).
  if v_def like '%{%' then
    v_vals := string_to_array(substring(v_def from '\{([^}]*)\}'), ',');
  else
    select array_agg(m[1]) into v_vals from regexp_matches(v_def, '''([a-z_]+)''', 'g') as m;
  end if;
  if v_vals is null or array_length(v_vals, 1) < 10 then
    raise exception 'could not read rule_version_rule_check: %', v_def;
  end if;
  if not ('signal_priority' = any (v_vals)) then
    v_vals := array_append(v_vals, 'signal_priority'::text);
    execute 'alter table public.rule_version drop constraint rule_version_rule_check';
    execute format('alter table public.rule_version add constraint rule_version_rule_check check (rule = any (%L::text[]))', v_vals);
  end if;
end;
$$;

insert into public.rule_version (rule, program, version, params, reason)
select 'signal_priority', 'dfr', 1, '{"recentDays": 30, "tenderDays": 30, "waiverDays": 90, "cap": 10}',
       'Rule 9.15 (owner decision 6, 10 Nov 2026): Priority = reviewed and one of: new Verified DJI dock, dock tender open or closing within 30 days, stage moved up to Pilot/Procurement/Deployed, Champion or Decision maker joins or leaves (changes within the last 30 days), waiver issued or expiring within 90 days; at most 10 shown per person'
where not exists (select 1 from public.rule_version where rule = 'signal_priority' and valid_to is null);

-- 2. account_change + snapshot ----------------------------------------------------------------
create table public.account_change (
  id uuid primary key default gen_random_uuid(),
  account_id uuid not null references public.account (id),
  field text not null check (field in ('tier', 'stage', 'dock_evidence', 'priority')),
  from_value text,
  to_value text,
  source text not null default 'job' check (source in ('job', 'ui')),
  actor_user_id uuid references public.app_user (id),
  job_run_id uuid references public.job_run (id),
  at timestamptz not null default now(),
  check (from_value is distinct from to_value)
);
comment on table public.account_change is 'S-local-35: a change of a derived account value (tier, stage, dock_evidence, priority), written by detect_account_changes() (nightly detect_changes job). Account History tab and "Stage moved" signals.';
create index account_change_account_idx on public.account_change (account_id, at desc);
create index account_change_field_idx on public.account_change (field, at desc);

create table public.account_derived_snapshot (
  account_id uuid not null references public.account (id),
  field text not null check (field in ('tier', 'stage', 'dock_evidence', 'priority')),
  value text,
  updated_at timestamptz not null default now(),
  primary key (account_id, field)
);
comment on table public.account_derived_snapshot is 'S-local-35: the last derived values detect_changes saw per account (the diff base for account_change).';

-- 3. signal_summary ----------------------------------------------------------------------------
create table public.signal_summary (
  signal_key text primary key check (length(signal_key) between 3 and 200),
  text text not null check (length(trim(text)) > 0),
  cited_claim_ids uuid[] not null default '{}',
  ai_run_id uuid references public.ai_run (id),
  built_at timestamptz not null default now()
);
comment on table public.signal_summary is 'S-local-35: the AI "why it matters" line per signal (citing accepted claim ids). Written by the V7-10 AI step only.';

do $$
declare
  t text;
begin
  foreach t in array array['account_change', 'account_derived_snapshot', 'signal_summary'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon', t);
    execute format('revoke insert, update, delete, truncate on public.%I from authenticated', t);
    execute format('grant select on public.%I to authenticated', t);
    execute format('create policy %I on public.%I for select to authenticated using (true)', t || '_read', t);
  end loop;
end;
$$;

-- 4. v_signal ----------------------------------------------------------------------------------
-- Stage ladder rank (rule 9.3): Intent < Pilot < Procurement < Deployed < Expanded < Ended.
create or replace function public.stage_rank(p_stage text)
returns integer
language sql
immutable
set search_path = ''
as $$
  select case p_stage when 'intent' then 1 when 'pilot' then 2 when 'procurement' then 3
                      when 'deployed' then 4 when 'expanded' then 5 when 'ended' then 6 else 0 end;
$$;
grant execute on function public.stage_rank(text) to authenticated, service_role;

create or replace view public.v_signal
with (security_invoker = true) as
with p as (
  select public.rule_param_int('signal_priority', 'recentDays', 30) as recent_days,
         public.rule_param_int('signal_priority', 'tenderDays', 30) as tender_days,
         public.rule_param_int('signal_priority', 'waiverDays', 90) as waiver_days
),
facts as (
  select 'claim:' || t.ref_id::text as signal_key,
         case
           when t.status = 'sources_disagree' then 'check_needed'
           when t.kind = 'dock_deployment' and (
                  lower(btrim(coalesce(c.value ->> 'vendor', ''))) like 'dji%'
                  or lower(btrim(coalesce(c.value ->> 'vendor', ''))) in ('', 'unknown')) then 'new_dock'
           when t.kind = 'dock_deployment' then 'competitor'
           when t.kind in ('tender', 'grant') then 'money'
           else 'waiver'
         end as signal_type,
         t.occurred_at,
         t.account_id,
         null::text as party_name,
         null::text as record_country,
         true as reviewed,
         t.kind as source_kind,
         t.ref_id as claim_id,
         null::uuid as register_record_id,
         q.source_item_id,
         q.quote,
         null::uuid as bid_id,
         null::text as bid_stage,
         null::text as title,
         jsonb_build_object(
           'claimType', t.kind,
           'confidence', t.status,
           'vendor', c.value ->> 'vendor',
           'vendorDji', lower(btrim(coalesce(c.value ->> 'vendor', ''))) like 'dji%',
           'value', c.value,
           'stage', c.stage,
           'gainedAt', c.created_at,
           'sources', coalesce(ev.n, 0)
         ) as detail,
         case
           when t.kind = 'dock_deployment' and t.status = 'verified'
                and lower(btrim(coalesce(c.value ->> 'vendor', ''))) like 'dji%'
                and c.created_at >= now() - make_interval(days => p.recent_days)
           then 'new_verified_dji_dock'
         end as priority_rule
    from public.v_account_timeline t
    join public.claim c on c.id = t.ref_id
    cross join p
    left join lateral (
      select ce.quote, ce.source_item_id from public.claim_evidence ce
       where ce.claim_id = c.id order by (ce.stance = 'supports') desc, ce.created_at limit 1
    ) q on true
    left join lateral (
      select count(distinct ce.source_item_id)::integer as n from public.claim_evidence ce
       where ce.claim_id = c.id and ce.stance = 'supports'
    ) ev on true
   where t.origin = 'fact'
     and (t.kind in ('dock_deployment', 'tender', 'grant', 'waiver') or t.status = 'sources_disagree')
),
tenders as (
  select 'tender:' || t.id::text as signal_key,
         'money'::text as signal_type,
         coalesce(t.published_on::timestamptz, t.first_seen_at) as occurred_at,
         t.account_id,
         t.buyer_name as party_name,
         t.country as record_country,
         t.account_id is not null as reviewed,
         'tender_notice'::text as source_kind,
         null::uuid as claim_id,
         t.id as register_record_id,
         t.source_item_id,
         t.title as quote,
         t.bid_id,
         t.bid_stage,
         coalesce(t.title_en, t.title) as title,
         jsonb_build_object(
           'lifecycle', t.lifecycle,
           'openedOn', coalesce(t.published_on, t.first_seen_at::date),
           'deadlineAt', t.deadline_at,
           'mentionsDrones', (t.word_sort = 'relevant' or jsonb_array_length(coalesce(t.dock_words, '[]'::jsonb)) > 0),
           'register', t.register,
           'reference', t.reference,
           'noticeType', t.notice_type,
           'amount', t.amount,
           'currency', t.currency,
           'suppliers', t.supplier_names,
           'url', t.url
         ) as detail,
         case
           when t.account_id is not null
                and (t.word_sort = 'relevant' or jsonb_array_length(coalesce(t.dock_words, '[]'::jsonb)) > 0)
                and t.lifecycle = 'open'
                and coalesce(t.published_on, t.first_seen_at::date) >= current_date - p.recent_days
           then 'dock_tender_open'
           when t.account_id is not null
                and (t.word_sort = 'relevant' or jsonb_array_length(coalesce(t.dock_words, '[]'::jsonb)) > 0)
                and t.lifecycle in ('early', 'open')
                and t.deadline_at >= now() and t.deadline_at <= now() + make_interval(days => p.tender_days)
           then 'dock_tender_closing'
         end as priority_rule
    from public.v_tender_list t
    cross join p
   where coalesce(t.triage_status, 'to_read') <> 'dismissed'
     and coalesce(t.word_sort, 'relevant') <> 'noise'
),
waivers as (
  select 'waiver:' || w.id::text as signal_key,
         'waiver'::text as signal_type,
         coalesce(w.issued_on::timestamptz, w.first_seen_at) as occurred_at,
         w.account_id,
         w.operator_name as party_name,
         w.country as record_country,
         w.account_id is not null as reviewed,
         'waiver_record'::text as source_kind,
         null::uuid as claim_id,
         w.id as register_record_id,
         w.source_item_id,
         w.title as quote,
         null::uuid as bid_id,
         null::text as bid_stage,
         coalesce(w.title, w.reference) as title,
         jsonb_build_object(
           'issuedOn', w.issued_on,
           'expiresOn', w.expires_on,
           'register', w.register,
           'reference', w.reference,
           'sections', w.waiver_sections,
           'url', w.url
         ) as detail,
         case
           when w.account_id is not null and w.issued_on >= current_date - p.waiver_days then 'waiver_issued'
           when w.account_id is not null and w.expires_on >= current_date and w.expires_on <= current_date + p.waiver_days then 'waiver_expiring'
         end as priority_rule
    from public.v_waiver_list w
    cross join p
   where coalesce(w.triage_status, 'to_read') <> 'dismissed'
     and coalesce(w.word_sort, 'relevant') <> 'noise'
),
stages as (
  select 'change:' || ch.id::text as signal_key,
         'stage_moved'::text as signal_type,
         ch.at as occurred_at,
         ch.account_id,
         null::text as party_name,
         null::text as record_country,
         true as reviewed,
         'account_change'::text as source_kind,
         null::uuid as claim_id,
         null::uuid as register_record_id,
         null::uuid as source_item_id,
         null::text as quote,
         null::uuid as bid_id,
         null::text as bid_stage,
         null::text as title,
         jsonb_build_object('stageFrom', ch.from_value, 'stageTo', ch.to_value, 'changedAt', ch.at) as detail,
         case
           when ch.to_value in ('pilot', 'procurement', 'deployed')
                and public.stage_rank(ch.to_value) > public.stage_rank(ch.from_value)
                and ch.at >= now() - make_interval(days => p.recent_days)
           then 'stage_moved_up'
         end as priority_rule
    from public.account_change ch
    cross join p
   where ch.field = 'stage'
),
contacts as (
  select distinct on (ch.person_id, ch.agency_account_id)
         ch.person_id, ch.agency_account_id as account_id, ch.contact_status
    from public.champion ch
   where ch.contact_status in ('champion', 'decision_maker')
   order by ch.person_id, ch.agency_account_id, ch.contact_status
),
people as (
  select (case m.movement when 'joined' then 'join:' else 'leave:' end) || e.id::text as signal_key,
         'people'::text as signal_type,
         m.moved_on::timestamptz as occurred_at,
         e.account_id,
         null::text as party_name,
         null::text as record_country,
         true as reviewed,
         'employment'::text as source_kind,
         null::uuid as claim_id,
         null::uuid as register_record_id,
         null::uuid as source_item_id,
         null::text as quote,
         null::uuid as bid_id,
         null::text as bid_stage,
         pe.full_name as title,
         jsonb_build_object('movement', m.movement, 'movedOn', m.moved_on, 'contactStatus', k.contact_status,
                            'personId', e.person_id, 'personName', pe.full_name, 'jobTitle', e.title) as detail,
         case
           when m.moved_on >= current_date - p.recent_days and m.moved_on <= current_date
           then case m.movement when 'joined' then 'contact_joined' else 'contact_left' end
         end as priority_rule
    from contacts k
    join public.employment e on e.person_id = k.person_id and e.account_id = k.account_id
    join public.person pe on pe.id = e.person_id
    cross join p
    cross join lateral (
      values ('joined'::text, e.start_date), ('left'::text, e.end_date)
    ) m(movement, moved_on)
   where m.moved_on is not null
),
events as (
  select case when t.origin = 'meeting' then 'meeting:' || t.ref_id::text
              else 'event:' || t.ref_id::text || ':' || t.account_id::text end as signal_key,
         'event'::text as signal_type,
         max(t.occurred_at) as occurred_at,
         t.account_id,
         null::text as party_name,
         null::text as record_country,
         true as reviewed,
         min(t.kind) as source_kind,
         null::uuid as claim_id,
         null::uuid as register_record_id,
         null::uuid as source_item_id,
         null::text as quote,
         null::uuid as bid_id,
         null::text as bid_stage,
         min(t.title) as title,
         jsonb_build_object('editionId', min(coalesce(t.detail ->> 'editionId', t.ref_id::text)), 'seriesId', min(t.detail ->> 'seriesId'),
                            'roles', jsonb_agg(distinct t.detail ->> 'role') filter (where t.detail ->> 'role' is not null),
                            'people', jsonb_agg(distinct t.detail ->> 'personName') filter (where t.detail ->> 'personName' is not null)) as detail,
         null::text as priority_rule
    from public.v_account_timeline t
   where t.origin in ('event', 'meeting')
   group by 1, t.account_id
),
alls as (
  select * from facts
  union all select * from tenders
  union all select * from waivers
  union all select * from stages
  union all select * from people
  union all select * from events
)
select s.signal_key,
       s.signal_type,
       s.occurred_at,
       s.account_id,
       a.canonical_name as account_name,
       s.party_name,
       coalesce(a.country_code, upper(s.record_country)) as country_code,
       prof.agency_type,
       s.reviewed,
       case when s.reviewed then 'reviewed' else 'pending_review' end as review_state,
       s.source_kind,
       s.claim_id,
       s.register_record_id,
       s.source_item_id,
       s.quote,
       s.bid_id,
       s.bid_stage,
       s.title,
       s.detail,
       case when s.reviewed then s.priority_rule end as priority_rule,
       (s.reviewed and s.priority_rule is not null) as priority
  from alls s
  left join public.account a on a.id = s.account_id
  left join public.account_dfr_profile prof on prof.account_id = s.account_id;

comment on view public.v_signal is 'S-local-35, rule 9.15: one row per signal (facts, tender and waiver records matched or not, stage moves, Champion/Decision maker moves, events). Pending review rows are never Priority. Parity with recommendations/rules/signal-priority.ts.';
grant select on public.v_signal to authenticated;
revoke all on public.v_signal from anon;

-- 5. detect_account_changes (the nightly detect_changes job) -----------------------------------
-- p_priority: {"<account id>": "high" | "medium"} computed by the job with recommendations/rules/priority.ts
-- (accounts left out are "low"). Tier, stage and DJI dock evidence are read here. Returns the number of
-- change rows written. Service role (the job) or collector.manage.
create or replace function public.detect_account_changes(p_run_id uuid, p_priority jsonb default '{}'::jsonb)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_changes integer;
begin
  if not public.is_service_role() then
    perform public.require_permission('collector.manage');
  end if;
  if p_priority is null or jsonb_typeof(p_priority) <> 'object' then
    raise exception 'priority must be an object' using errcode = '22023';
  end if;

  create temp table _cur on commit drop as
  with base as (
    -- Tier and current stage exactly as the account screens show them (v_dfr_account_profile, rule 9.3).
    select prof.account_id,
           prof.tier::text as tier,
           prof.stage,
           dock.evidence as dock_evidence,
           coalesce(p_priority ->> prof.account_id::text, 'low') as priority
      from public.v_dfr_account_profile prof
      left join lateral (
        select coalesce(c.confidence_override, c.confidence) as evidence from public.claim c
         where c.subject_account_id = prof.account_id and c.claim_type = 'dock_deployment' and c.status <> 'archived'
           and lower(btrim(coalesce(c.value ->> 'vendor', ''))) like 'dji%'
         order by case coalesce(c.confidence_override, c.confidence)
                    when 'verified' then 1 when 'likely' then 2 when 'single_weak_source' then 3 else 4 end
         limit 1
      ) dock on true
  )
  select b.account_id, f.field, f.value
    from base b
   cross join lateral (values ('tier', b.tier), ('stage', b.stage), ('dock_evidence', b.dock_evidence), ('priority', b.priority)) f(field, value);

  insert into public.account_change (account_id, field, from_value, to_value, source, job_run_id)
  select c.account_id, c.field, s.value, c.value, 'job', p_run_id
    from pg_temp._cur c
    join public.account_derived_snapshot s on s.account_id = c.account_id and s.field = c.field
   where s.value is distinct from c.value;
  get diagnostics v_changes = row_count;

  update public.account_derived_snapshot s
     set value = c.value, updated_at = now()
    from pg_temp._cur c
   where s.account_id = c.account_id and s.field = c.field and s.value is distinct from c.value;

  -- First sight of an account: record the baseline, no change row.
  insert into public.account_derived_snapshot (account_id, field, value)
  select c.account_id, c.field, c.value from pg_temp._cur c
  on conflict (account_id, field) do nothing;

  return v_changes;
end;
$$;
revoke execute on function public.detect_account_changes(uuid, jsonb) from public, anon;
grant execute on function public.detect_account_changes(uuid, jsonb) to authenticated, service_role;

insert into public.job_switch (job, note)
values ('detect_changes', 'Nightly: records changes of derived account values (tier, stage, DJI dock evidence, priority) and writes notifications (S-local-35/36)')
on conflict (job) do nothing;
