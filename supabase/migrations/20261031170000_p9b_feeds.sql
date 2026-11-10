-- P9b: feeds as tools (S-10, docs/design/collectors.md). FR-SRC-4, FR-SRC-7,
-- FR-SRC-9, FR-SRC-10, FR-SRC-11, FR-SRC-12, FR-AIC-5, FR-AIC-9.
--
-- A feed asks an index (Google News RSS, TED, an agency newsroom) a fixed
-- question and saves ONLY the pages it returns, through add_source_item like a
-- pasted URL. source_item is immutable (G.4), so which feed found a page, the
-- agency it was looking for (a hint, never a link), the word sort, the judge
-- score and a person's Add / Watch / Dismiss live in their own rows here. A
-- feed never writes account, person, mention or claim.

-- ===========================================================================
-- 1. feed, feed_query, feed_hit, page_triage
-- ===========================================================================
create table public.feed (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('account_watch', 'topic', 'register', 'site', 'feed_url')),
  lane text not null check (lane in ('register', 'news', 'agency_site')),
  name text not null check (length(trim(name)) > 0),
  account_id uuid references public.account (id),
  source_id uuid references public.source (id),
  -- The register (ted), the site domain, or the RSS address, by kind.
  source_url text,
  language text,
  country text check (country is null or country ~ '^[A-Z]{2}$'),
  cadence_days integer not null default 7 check (cadence_days between 1 and 90),
  budget_run integer not null default 20 check (budget_run between 1 and 500),
  budget_month integer not null default 400 check (budget_month between 1 and 20000),
  -- Back-off state (collectors/rules/backoff.ts).
  strikes integer not null default 0,
  cooldown_until timestamptz,
  failing_since timestamptz,
  last_alert_at timestamptz,
  last_reasons text[] not null default '{}',
  enabled boolean not null default false,
  last_run_at timestamptz,
  note text,
  created_at timestamptz not null default now(),
  created_by uuid default auth.uid(),
  updated_at timestamptz not null default now(),
  check ((kind = 'account_watch') = (account_id is not null))
);
create unique index feed_one_watch_per_account on public.feed (account_id) where kind = 'account_watch';
create index feed_due_idx on public.feed (enabled, last_run_at);
create trigger feed_set_updated_at before update on public.feed for each row execute function public.set_updated_at();
comment on table public.feed is 'One row per feed (S-10): what to ask which index, how often, within what budget; back-off state; switch.';

create table public.feed_query (
  id uuid primary key default gen_random_uuid(),
  feed_id uuid not null references public.feed (id),
  query text not null check (length(trim(query)) > 0),
  language text,
  country text,
  origin text not null default 'template' check (origin in ('template', 'manual')),
  locked boolean not null default false,
  retired_at timestamptz,
  created_at timestamptz not null default now(),
  created_by uuid default auth.uid()
);
create index feed_query_feed_idx on public.feed_query (feed_id) where retired_at is null;
comment on table public.feed_query is 'The questions a feed asks, as rows. A manual (locked) query is never rewritten by the template.';

create table public.feed_hit (
  id uuid primary key default gen_random_uuid(),
  feed_id uuid not null references public.feed (id),
  source_item_id uuid not null references public.source_item (id),
  job_run_id uuid references public.job_run (id),
  account_hint_id uuid references public.account (id),
  found_at timestamptz not null default now(),
  unique (feed_id, source_item_id)
);
create index feed_hit_item_idx on public.feed_hit (source_item_id);
create index feed_hit_feed_found_idx on public.feed_hit (feed_id, found_at desc);
comment on table public.feed_hit is 'Which feed found which page, searching for which agency (a hint shown on the card, never a link).';

create table public.page_triage (
  source_item_id uuid primary key references public.source_item (id),
  word_sort text not null check (word_sort in ('relevant', 'maybe', 'noise')),
  judge_score smallint check (judge_score between 0 and 3),
  judge_reason text,
  judge_prompt_version text,
  judged_at timestamptz,
  readable boolean not null default true,
  readable_note text,
  status text not null default 'to_read' check (status in ('to_read', 'added', 'watching', 'dismissed')),
  decided_by uuid references public.app_user (id),
  decided_at timestamptz,
  updated_at timestamptz not null default now(),
  check ((status = 'to_read') = (decided_by is null))
);
create index page_triage_status_idx on public.page_triage (status, word_sort);
create trigger page_triage_set_updated_at before update on public.page_triage for each row execute function public.set_updated_at();
comment on table public.page_triage is 'Per collected page: word sort, relevance hint, readable flag, and a person''s reversible Add / Watch / Dismiss.';

-- job_run: which feed, what it cost, why it stopped.
alter table public.job_run
  add column feed_id uuid references public.feed (id),
  add column cost_usd numeric(10, 4),
  add column stop_reason text check (stop_reason is null or stop_reason in (
    'budget', 'searches_cap', 'pages_cap', 'tokens_cap', 'cooldown', 'switch_off', 'lock_taken', 'error', 'done'));
create index job_run_feed_idx on public.job_run (feed_id, started_at desc);

-- Switches (FR-AIC-5): all feeds, per lane. The news lane starts OFF: Google News
-- RSS terms restrict its use, and the owner's fetching direction (design › Fetching
-- rules) is not yet recorded in CLAUDE.md as an owner decision (NFR-6).
insert into public.job_switch (job, enabled, note) values
  ('feeds', true, 'All feeds (P9b). Off stops every feed run.'),
  ('feed_register', true, 'Official registers: TED (EU). An open API.'),
  ('feed_news', false, 'News per agency (Google News RSS). Off until the owner records the fetching direction (NFR-6).'),
  ('feed_agency_site', false, 'Agency websites: site searches and newsroom RSS. Off until the owner records the fetching direction (NFR-6).')
on conflict (job) do nothing;

-- ===========================================================================
-- 2. RLS
-- ===========================================================================
alter table public.feed enable row level security;
alter table public.feed_query enable row level security;
alter table public.feed_hit enable row level security;
alter table public.page_triage enable row level security;
revoke all on public.feed, public.feed_query, public.feed_hit, public.page_triage from anon;
revoke insert, update, delete, truncate on public.feed, public.feed_query, public.feed_hit, public.page_triage from authenticated;
grant select on public.feed, public.feed_query, public.feed_hit, public.page_triage to authenticated;
create policy feed_read on public.feed for select to authenticated using ((select public.authorize('evidence.write')));
create policy feed_query_read on public.feed_query for select to authenticated using ((select public.authorize('evidence.write')));
create policy feed_hit_read on public.feed_hit for select to authenticated using ((select public.authorize('evidence.write')));
create policy page_triage_read on public.page_triage for select to authenticated using ((select public.authorize('evidence.write')));

-- ===========================================================================
-- 3. Views
-- ===========================================================================
-- Unread pages: pasted pages as before; collected pages only while a person
-- has not decided them and the word sort is not noise (noise is kept, hidden).
create or replace view public.v_unread_pages
with (security_invoker = true) as
select si.id as source_item_id,
       si.title,
       si.url,
       si.publisher,
       si.publish_date,
       si.tier,
       si.fetched_at,
       si.language,
       h.feed_id,
       f.name as feed_name,
       h.account_hint_id,
       a.canonical_name as account_hint_name,
       t.word_sort,
       t.judge_score,
       t.judge_reason,
       t.readable,
       t.readable_note
from public.source_item si
left join public.page_triage t on t.source_item_id = si.id
left join lateral (
  select fh.feed_id, fh.account_hint_id from public.feed_hit fh where fh.source_item_id = si.id order by fh.found_at limit 1
) h on true
left join public.feed f on f.id = h.feed_id
left join public.account a on a.id = h.account_hint_id
where not exists (select 1 from public.mention m where m.source_item_id = si.id)
  and not exists (select 1 from public.claim_evidence e where e.source_item_id = si.id)
  and not exists (select 1 from public.source_item newer where newer.supersedes_item_id = si.id)
  and (t.source_item_id is null or (t.status = 'to_read' and t.word_sort <> 'noise'))
order by si.fetched_at desc;

-- The hidden ones: collected pages sorted as noise, or decided by a person, still with nothing marked.
create view public.v_hidden_pages
with (security_invoker = true) as
select si.id as source_item_id,
       si.title,
       si.url,
       si.publisher,
       si.publish_date,
       si.tier,
       si.fetched_at,
       si.language,
       h.feed_id,
       f.name as feed_name,
       h.account_hint_id,
       a.canonical_name as account_hint_name,
       t.word_sort,
       t.judge_score,
       t.judge_reason,
       t.readable,
       t.readable_note,
       t.status,
       t.decided_at
from public.source_item si
join public.page_triage t on t.source_item_id = si.id
left join lateral (
  select fh.feed_id, fh.account_hint_id from public.feed_hit fh where fh.source_item_id = si.id order by fh.found_at limit 1
) h on true
left join public.feed f on f.id = h.feed_id
left join public.account a on a.id = h.account_hint_id
where not exists (select 1 from public.mention m where m.source_item_id = si.id)
  and not exists (select 1 from public.claim_evidence e where e.source_item_id = si.id)
  and not exists (select 1 from public.source_item newer where newer.supersedes_item_id = si.id)
  and (t.status <> 'to_read' or t.word_sort = 'noise')
order by si.fetched_at desc;

-- Per feed: what it brought this week and this month, what turned into a fact, cost, last run (FR-SRC-11).
create view public.v_feed_health
with (security_invoker = true) as
select f.id as feed_id,
       f.kind, f.lane, f.name, f.account_id, a.canonical_name as account_name, f.language, f.country,
       f.cadence_days, f.budget_run, f.budget_month, f.enabled, f.last_run_at,
       f.strikes, f.cooldown_until, f.failing_since, f.last_reasons, f.source_url,
       (select count(*) from public.feed_hit h where h.feed_id = f.id and h.found_at > now() - interval '7 days') as pages_week,
       (select count(*) from public.feed_hit h where h.feed_id = f.id and h.found_at > now() - interval '30 days') as pages_month,
       (select count(*) from public.feed_hit h where h.feed_id = f.id) as pages_total,
       (select count(*) from public.feed_hit h where h.feed_id = f.id
          and exists (select 1 from public.claim_evidence e join public.claim c on c.id = e.claim_id
                      where e.source_item_id = h.source_item_id and c.status <> 'archived')) as pages_with_facts,
       (select count(*) from public.feed_hit h join public.page_triage t on t.source_item_id = h.source_item_id
          where h.feed_id = f.id and not t.readable) as pages_unreadable,
       (select count(*) from public.feed_hit h join public.page_triage t on t.source_item_id = h.source_item_id
          where h.feed_id = f.id and t.word_sort = 'noise') as pages_noise,
       (select coalesce(sum(r.cost_usd), 0) from public.job_run r where r.feed_id = f.id and r.started_at > date_trunc('month', now())) as cost_month_usd,
       (select count(*) from public.job_run r where r.feed_id = f.id and r.started_at > date_trunc('month', now()) and r.status <> 'skipped') as runs_month,
       lr.status as last_run_status, lr.started_at as last_run_started_at, lr.error as last_run_error, lr.stop_reason as last_stop_reason,
       lr.rows_in as last_rows_in, lr.rows_out as last_rows_out
from public.feed f
left join public.account a on a.id = f.account_id
left join lateral (
  select r.status, r.started_at, r.error, r.stop_reason, r.rows_in, r.rows_out
  from public.job_run r where r.feed_id = f.id order by r.started_at desc limit 1
) lr on true;

-- Coverage: agencies × when a page about them was last saved (a feed hit, or a page naming them).
create view public.v_account_coverage
with (security_invoker = true) as
select acc.id as account_id,
       acc.canonical_name,
       acc.country_code,
       p.tier,
       acc.research_status,
       greatest(
         (select max(h.found_at) from public.feed_hit h where h.account_hint_id = acc.id),
         (select max(si.fetched_at) from public.mention m join public.source_item si on si.id = m.source_item_id where m.resolved_account_id = acc.id)
       ) as last_page_at,
       exists (select 1 from public.feed f where f.account_id = acc.id and f.kind = 'account_watch' and f.enabled) as watched
from public.account acc
left join public.account_dfr_profile p on p.account_id = acc.id
where acc.merged_into_id is null and acc.kind in ('agency', 'parent_body');

revoke all on public.v_hidden_pages, public.v_feed_health, public.v_account_coverage from anon;
grant select on public.v_hidden_pages, public.v_feed_health, public.v_account_coverage to authenticated;

-- ===========================================================================
-- 4. RPCs
-- ===========================================================================
-- Feed setup needs collector.manage (approver/admin) or the service role (backfill).
create or replace function public.create_feed(
  p_kind text,
  p_lane text,
  p_name text,
  p_account_id uuid default null,
  p_language text default null,
  p_country text default null,
  p_cadence_days integer default 7,
  p_budget_run integer default 20,
  p_budget_month integer default 400,
  p_enabled boolean default false,
  p_source_url text default null,
  p_note text default null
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
    perform public.require_permission('collector.manage');
  end if;
  if p_kind = 'account_watch' then
    select id into v_id from public.feed where account_id = p_account_id and kind = 'account_watch';
    if v_id is not null then return v_id; end if;
  end if;
  insert into public.feed (kind, lane, name, account_id, language, country, cadence_days, budget_run, budget_month, enabled, source_url, note, created_by)
  values (p_kind, p_lane, p_name, p_account_id, p_language, upper(p_country), coalesce(p_cadence_days, 7), coalesce(p_budget_run, 20), coalesce(p_budget_month, 400), coalesce(p_enabled, false), p_source_url, p_note, (select auth.uid()))
  returning id into v_id;
  perform public.write_audit('feed', v_id, null, null, jsonb_build_object('kind', p_kind, 'lane', p_lane, 'name', p_name, 'account_id', p_account_id, 'enabled', p_enabled),
    case when public.is_service_role() then 'job' else 'ui' end, p_note, null);
  return v_id;
end;
$$;

-- Queries as rows. p_origin 'template': replaces only template rows (a person's locked rows stay).
-- p_origin 'manual': a person's full list; every row becomes manual + locked, template rows retire.
create or replace function public.set_feed_queries(p_feed_id uuid, p_queries jsonb, p_origin text default 'template')
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  q jsonb;
  n integer := 0;
  v_query text;
begin
  if p_origin = 'manual' then
    perform public.require_permission('evidence.write');
  elsif not public.is_service_role() then
    perform public.require_permission('collector.manage');
  end if;
  if not exists (select 1 from public.feed where id = p_feed_id) then
    raise exception 'feed not found' using errcode = 'P0002';
  end if;
  if p_origin = 'manual' then
    update public.feed_query set retired_at = now() where feed_id = p_feed_id and retired_at is null;
  else
    update public.feed_query set retired_at = now()
     where feed_id = p_feed_id and retired_at is null and origin = 'template' and not locked
       and query not in (select x ->> 'query' from jsonb_array_elements(p_queries) x);
  end if;
  for q in select * from jsonb_array_elements(p_queries) loop
    v_query := trim(q ->> 'query');
    if coalesce(v_query, '') = '' then continue; end if;
    if p_origin = 'template' and exists (select 1 from public.feed_query fq where fq.feed_id = p_feed_id and fq.retired_at is null and fq.query = v_query) then
      continue;
    end if;
    insert into public.feed_query (feed_id, query, language, country, origin, locked, created_by)
    values (p_feed_id, v_query, q ->> 'language', upper(q ->> 'country'), p_origin, p_origin = 'manual', (select auth.uid()));
    n := n + 1;
  end loop;
  perform public.write_audit('feed', p_feed_id, 'queries', null, jsonb_build_object('origin', p_origin, 'added', n),
    case when public.is_service_role() then 'job' else 'ui' end, null, null);
  return n;
end;
$$;

create or replace function public.set_feed_enabled(p_feed_id uuid, p_enabled boolean, p_reason text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_old boolean;
begin
  perform public.require_permission('collector.manage');
  select enabled into v_old from public.feed where id = p_feed_id for update;
  if not found then
    raise exception 'feed not found' using errcode = 'P0002';
  end if;
  if v_old = p_enabled then return; end if;
  update public.feed set enabled = p_enabled where id = p_feed_id;
  perform public.write_audit('feed', p_feed_id, 'enabled', to_jsonb(v_old), to_jsonb(p_enabled), 'ui', p_reason, null);
end;
$$;

create or replace function public.set_feed_settings(p_feed_id uuid, p_cadence_days integer, p_budget_run integer, p_budget_month integer, p_reason text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.require_permission('collector.manage');
  update public.feed set cadence_days = coalesce(p_cadence_days, cadence_days), budget_run = coalesce(p_budget_run, budget_run), budget_month = coalesce(p_budget_month, budget_month)
   where id = p_feed_id;
  if not found then
    raise exception 'feed not found' using errcode = 'P0002';
  end if;
  perform public.write_audit('feed', p_feed_id, 'settings', null, jsonb_build_object('cadence_days', p_cadence_days, 'budget_run', p_budget_run, 'budget_month', p_budget_month), 'ui', p_reason, null);
end;
$$;

-- A feed run: switches (all feeds, the lane, the feed), cooldown, one at a time. Returns the run id or why not.
create or replace function public.feed_run_begin(p_feed_id uuid, p_stale_minutes integer default 60)
returns table (run_id uuid, outcome text)
language plpgsql
security definer
set search_path = ''
as $$
declare
  f public.feed%rowtype;
  v_lane_job text;
  v_id uuid;
  v_outcome text;
begin
  if not public.is_service_role() then
    perform public.require_permission('collector.manage');
  end if;
  select * into f from public.feed where id = p_feed_id;
  if not found then
    raise exception 'feed not found' using errcode = 'P0002';
  end if;
  v_lane_job := 'feed_' || f.lane;
  if not f.enabled
     or exists (select 1 from public.job_switch s where s.job = 'feeds' and not s.enabled)
     or exists (select 1 from public.job_switch s where s.job = v_lane_job and not s.enabled) then
    insert into public.job_run (job, feed_id, status, finished_at, error, stop_reason, created_by)
    values ('feed:' || f.kind, p_feed_id, 'skipped', now(), case when f.enabled then 'switched off (' || v_lane_job || ' or all feeds)' else 'this feed is switched off' end, 'switch_off', (select auth.uid()))
    returning id into v_id;
    return query select v_id, 'disabled'::text;
    return;
  end if;
  if f.cooldown_until is not null and f.cooldown_until > now() then
    insert into public.job_run (job, feed_id, status, finished_at, error, stop_reason, created_by)
    values ('feed:' || f.kind, p_feed_id, 'skipped', now(), 'cooling down until ' || to_char(f.cooldown_until, 'YYYY-MM-DD HH24:MI'), 'cooldown', (select auth.uid()))
    returning id into v_id;
    return query select v_id, 'cooldown'::text;
    return;
  end if;
  select b.run_id, b.outcome into v_id, v_outcome from public.job_begin('feed:' || p_feed_id::text, p_stale_minutes) b;
  if v_outcome = 'already_running' then
    return query select null::uuid, 'already_running'::text;
    return;
  end if;
  update public.job_run set feed_id = p_feed_id, job = 'feed:' || f.kind where id = v_id;
  return query select v_id, 'started'::text;
end;
$$;

-- Finishes the run and stores the back-off state the runner computed (nextBackoffState).
create or replace function public.feed_run_finish(
  p_run_id uuid,
  p_status text,
  p_rows_in integer default null,
  p_rows_out integer default null,
  p_error text default null,
  p_cost_usd numeric default null,
  p_stop_reason text default null,
  p_strikes integer default null,
  p_cooldown_until timestamptz default null,
  p_failing_since timestamptz default null,
  p_last_alert_at timestamptz default null,
  p_last_reasons text[] default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_feed uuid;
begin
  if not public.is_service_role() then
    perform public.require_permission('collector.manage');
  end if;
  perform public.job_finish(p_run_id, p_status, p_rows_in, p_rows_out, p_error);
  update public.job_run set cost_usd = p_cost_usd, stop_reason = p_stop_reason where id = p_run_id returning feed_id into v_feed;
  if v_feed is not null then
    update public.feed
       set last_run_at = now(),
           strikes = coalesce(p_strikes, strikes),
           cooldown_until = case when p_strikes is null then cooldown_until else p_cooldown_until end,
           failing_since = case when p_strikes is null then failing_since else p_failing_since end,
           last_alert_at = case when p_strikes is null then last_alert_at else p_last_alert_at end,
           last_reasons = coalesce(p_last_reasons, last_reasons)
     where id = v_feed;
  end if;
end;
$$;

-- After add_source_item: which feed found the page, for which agency; the first triage row. Never changes a person's status.
create or replace function public.record_feed_hit(
  p_feed_id uuid,
  p_source_item_id uuid,
  p_job_run_id uuid default null,
  p_account_hint_id uuid default null,
  p_word_sort text default 'maybe',
  p_readable boolean default true,
  p_readable_note text default null
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_new boolean := false;
begin
  if not public.is_service_role() then
    perform public.require_permission('collector.manage');
  end if;
  insert into public.feed_hit (feed_id, source_item_id, job_run_id, account_hint_id)
  values (p_feed_id, p_source_item_id, p_job_run_id, p_account_hint_id)
  on conflict (feed_id, source_item_id) do nothing;
  if found then v_new := true; end if;
  insert into public.page_triage (source_item_id, word_sort, readable, readable_note)
  values (p_source_item_id, p_word_sort, coalesce(p_readable, true), p_readable_note)
  on conflict (source_item_id) do nothing;
  return v_new;
end;
$$;

-- The relevance judge's hint (FR-AIC-9): score, reason, prompt version. Never the status.
create or replace function public.record_judge_score(p_source_item_id uuid, p_score integer, p_reason text, p_prompt_version text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_service_role() then
    perform public.require_permission('collector.manage');
  end if;
  insert into public.page_triage (source_item_id, word_sort, judge_score, judge_reason, judge_prompt_version, judged_at)
  values (p_source_item_id, 'maybe', p_score, p_reason, p_prompt_version, now())
  on conflict (source_item_id) do update
    set judge_score = excluded.judge_score, judge_reason = excluded.judge_reason,
        judge_prompt_version = excluded.judge_prompt_version, judged_at = now();
end;
$$;

-- A person's decision on a collected page: added / watching / dismissed. Reversible (undo_page_triage), audited.
create or replace function public.set_page_triage(p_source_item_id uuid, p_status text, p_reason text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_old text;
begin
  perform public.require_permission('evidence.write');
  if p_status not in ('added', 'watching', 'dismissed') then
    raise exception 'status must be added, watching or dismissed' using errcode = '22023';
  end if;
  if not exists (select 1 from public.source_item where id = p_source_item_id) then
    raise exception 'page not found' using errcode = 'P0002';
  end if;
  insert into public.page_triage (source_item_id, word_sort, status, decided_by, decided_at)
  values (p_source_item_id, 'maybe', p_status, (select auth.uid()), now())
  on conflict (source_item_id) do update
    set status = excluded.status, decided_by = excluded.decided_by, decided_at = now();
  perform public.write_audit('page_triage', p_source_item_id, 'status', null, to_jsonb(p_status), 'ui', p_reason, p_source_item_id);
end;
$$;

create or replace function public.undo_page_triage(p_source_item_id uuid, p_reason text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_old text;
begin
  perform public.require_permission('evidence.write');
  select status into v_old from public.page_triage where source_item_id = p_source_item_id for update;
  if not found then
    raise exception 'page not found' using errcode = 'P0002';
  end if;
  update public.page_triage set status = 'to_read', decided_by = null, decided_at = null where source_item_id = p_source_item_id;
  perform public.write_audit('page_triage', p_source_item_id, 'status', to_jsonb(v_old), to_jsonb('to_read'::text), 'ui', p_reason, p_source_item_id);
end;
$$;

-- ===========================================================================
-- 5. Privileges
-- ===========================================================================
do $$
declare
  f text;
begin
  foreach f in array array[
    'public.create_feed(text, text, text, uuid, text, text, integer, integer, integer, boolean, text, text)',
    'public.set_feed_queries(uuid, jsonb, text)',
    'public.set_feed_enabled(uuid, boolean, text)',
    'public.set_feed_settings(uuid, integer, integer, integer, text)',
    'public.feed_run_begin(uuid, integer)',
    'public.feed_run_finish(uuid, text, integer, integer, text, numeric, text, integer, timestamptz, timestamptz, timestamptz, text[])',
    'public.record_feed_hit(uuid, uuid, uuid, uuid, text, boolean, text)',
    'public.record_judge_score(uuid, integer, text, text)',
    'public.set_page_triage(uuid, text, text)',
    'public.undo_page_triage(uuid, text)'
  ] loop
    execute format('revoke execute on function %s from public, anon', f);
    execute format('grant execute on function %s to authenticated, service_role', f);
  end loop;
end;
$$;

-- Nav counts: unread now excludes hidden collected pages (the view does it); nothing else changes.
