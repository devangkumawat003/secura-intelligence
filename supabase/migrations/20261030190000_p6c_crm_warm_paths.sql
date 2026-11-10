-- P6c: Warm paths from the Argus CRM (owner decision 8, 30 Oct 2026; S-local-10
-- approved by the owner on 30 Oct 2026 when P6c was started).
--
-- Secura's own CRM is read **read-only** by a nightly job (and "Sync now") to
-- find live customers and partners provably linked to a target agency or
-- champion. Everything here is a *suggestion*: a person clicks "Use as way in"
-- (fills account_dfr_profile.path_in, Champion Brief Q5) or "Not useful".
-- Automation never sets path_in, the way in never adds SCUBA points, and CRM
-- data never goes into an AI prompt (CLAUDE.md › Owner decisions 8).
--
-- What this migration adds:
--   * source_item.capture_kind gains 'crm' (S-local-11 pattern): one internal
--     item per CRM company carries its name through To do › Match names, so
--     "mentions before records" still holds and no job ever creates an account
--     (FR-ACCT-7/8).
--   * add_mention may be called by the service role (jobs), like add_source_item.
--   * job_switch (kill switch per job) + job_begin / job_finish (advisory lock,
--     job_run row, stale-run clean-up) — the job rules of PRD 12 / G.7.
--   * crm_link: CRM company/contact ↔ account/person, remembered once a person
--     has matched the name (or a work email matches exactly).
--   * account_dfr_profile.reference_ok (+ who / when): "Happy to give references".
--   * warm_path: the suggestions, with evidence refs; unique per target ×
--     connector × link type; not_useful is never re-suggested; used stays used.
--   * suppression rows with source 'crm:argus' for live customers / open deals,
--     refreshed each sync and expired when the CRM no longer lists them (9.9).
--   * v_dfr_account_profile gains warm_path_strength and way_in (list column + filter).
--   * merge_account / merge_person re-point crm_link and warm_path.
--   * rule_version warm_path_weights v1.

-- ===========================================================================
-- 1. source_item.capture_kind gains 'crm'
-- ===========================================================================
alter table public.source_item drop constraint source_item_capture_kind_check;
alter table public.source_item add constraint source_item_capture_kind_check
  check (capture_kind in ('web', 'pasted_text', 'file', 'team_note', 'crm'));
comment on column public.source_item.capture_kind is
  'web | pasted_text | file | team_note | crm. Non-web kinds use secura://<kind>/<hash> (S-local-11). crm = one carrier item per CRM company (P6c).';

-- ===========================================================================
-- 2. job_switch + job_begin / job_finish (PRD 12, G.7)
-- ===========================================================================
create table public.job_switch (
  id uuid not null default gen_random_uuid() unique,
  job text primary key check (job ~ '^[a-z_]+$'),
  enabled boolean not null default true,
  note text,
  changed_by uuid references public.app_user (id),
  changed_at timestamptz not null default now()
);
comment on table public.job_switch is 'Kill switch per job. Switching off stops new runs; a running one finishes. Changes are audited (set_job_switch).';
insert into public.job_switch (job, note) values ('crm_sync', 'Read-only nightly sync from the Argus CRM (P6c)');

create or replace function public.set_job_switch(p_job text, p_enabled boolean, p_reason text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
  v_old boolean;
begin
  perform public.require_permission('collector.manage');
  select id, enabled into v_id, v_old from public.job_switch where job = p_job for update;
  if v_id is null then
    raise exception 'unknown job %', p_job using errcode = 'P0002';
  end if;
  update public.job_switch set enabled = p_enabled, changed_by = (select auth.uid()), changed_at = now()
   where job = p_job;
  perform public.write_audit('job_switch', v_id, 'enabled', to_jsonb(v_old), to_jsonb(p_enabled), 'ui', p_reason, null);
end;
$$;

-- Claims a run: one at a time per job (transaction advisory lock + a "running"
-- job_run row). Stale running rows (no finish after p_stale_minutes) are
-- failed first so a crashed worker never blocks the job for good.
create or replace function public.job_begin(p_job text, p_stale_minutes integer default 60)
returns table (run_id uuid, outcome text)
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
  perform pg_advisory_xact_lock(hashtext('job:' || p_job));

  if exists (select 1 from public.job_switch s where s.job = p_job and not s.enabled) then
    insert into public.job_run (job, status, finished_at, error, created_by)
    values (p_job, 'skipped', now(), 'switched off', (select auth.uid()))
    returning id into v_id;
    return query select v_id, 'disabled'::text;
    return;
  end if;

  update public.job_run
     set status = 'failed', finished_at = now(),
         error = format('gave up: still running after %s minutes', p_stale_minutes)
   where job = p_job and status = 'running'
     and started_at < now() - make_interval(mins => greatest(p_stale_minutes, 1));

  if exists (select 1 from public.job_run r where r.job = p_job and r.status = 'running') then
    return query select null::uuid, 'already_running'::text;
    return;
  end if;

  insert into public.job_run (job, created_by) values (p_job, (select auth.uid())) returning id into v_id;
  return query select v_id, 'started'::text;
end;
$$;

create or replace function public.job_finish(
  p_run_id uuid,
  p_status text,
  p_rows_in integer default null,
  p_rows_out integer default null,
  p_error text default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_service_role() then
    perform public.require_permission('collector.manage');
  end if;
  if p_status not in ('succeeded', 'failed') then
    raise exception 'a run finishes as succeeded or failed' using errcode = '22023';
  end if;
  update public.job_run
     set status = p_status, finished_at = now(), rows_in = p_rows_in, rows_out = p_rows_out,
         error = left(p_error, 2000)
   where id = p_run_id and status = 'running';
  if not found then
    raise exception 'run not found or already finished' using errcode = 'P0002';
  end if;
end;
$$;

-- ===========================================================================
-- 3. crm_link (S-local-10)
-- ===========================================================================
create table public.crm_link (
  id uuid primary key default gen_random_uuid(),
  crm_system text not null default 'argus' check (crm_system in ('argus')),
  kind text not null check (kind in ('customer', 'partner', 'prospect', 'contact')),
  crm_id text not null check (length(trim(crm_id)) > 0),
  crm_name text not null check (length(trim(crm_name)) > 0),
  crm_status text not null check (crm_status in ('live', 'open_deal', 'churned', 'lost', 'other')),
  account_manager text,
  -- Contacts: the CRM id of their company (joins to the company's crm_link row).
  company_crm_id text,
  account_id uuid references public.account (id),
  person_id uuid references public.person (id),
  -- The name as it waits in To do › Match names (companies only).
  mention_id uuid references public.mention (id),
  -- Work fields only (NFR-4): domain, country, region, title, work email.
  details jsonb not null default '{}'::jsonb,
  first_seen_at timestamptz not null default now(),
  last_synced_at timestamptz not null default now(),
  -- Set when the CRM no longer lists it; cleared when it comes back.
  gone_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (crm_system, kind, crm_id),
  check ((kind = 'contact' and account_id is null) or (kind <> 'contact' and person_id is null))
);
create index crm_link_account_idx on public.crm_link (account_id) where account_id is not null;
create index crm_link_person_idx on public.crm_link (person_id) where person_id is not null;
create index crm_link_company_idx on public.crm_link (crm_system, company_crm_id) where company_crm_id is not null;
create trigger crm_link_set_updated_at before update on public.crm_link
  for each row execute function public.set_updated_at();
comment on table public.crm_link is 'A CRM company or contact and the account/person it was matched to (P6c, S-local-10). Read-only mirror; CRM data never reaches an AI prompt.';

-- "Happy to give references" is marked here, in Secura, never read from the CRM.
alter table public.account_dfr_profile
  add column reference_ok boolean not null default false,
  add column reference_ok_by uuid references public.app_user (id),
  add column reference_ok_at timestamptz;

-- ===========================================================================
-- 4. warm_path (S-local-10)
-- ===========================================================================
create table public.warm_path (
  id uuid primary key default gen_random_uuid(),
  target_account_id uuid not null references public.account (id),
  target_person_id uuid references public.person (id),
  connector_account_id uuid references public.account (id),
  connector_person_id uuid references public.person (id),
  link_type text not null check (link_type in (
    'former_colleague', 'partner_selling', 'crm_contact', 'formal_tie',
    'same_community', 'same_panel', 'same_event', 'nearby_customer')),
  strength text not null check (strength in ('strong', 'medium', 'weak', 'nearby')),
  -- One plain sentence, e.g. "Chief X worked at Y Police (a Secura customer) until 2024."
  words text not null check (length(trim(words)) > 0),
  -- [{kind: employment|crm_link|relationship|membership|appearance|account, id}]
  evidence jsonb not null default '[]'::jsonb,
  status text not null default 'suggested' check (status in ('suggested', 'used', 'not_useful', 'gone')),
  reason text,
  decided_by uuid references public.app_user (id),
  decided_at timestamptz,
  rule_version_id uuid references public.rule_version (id),
  first_seen_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (connector_account_id is not null or connector_person_id is not null),
  check (status not in ('used', 'not_useful') or decided_at is not null),
  check (status <> 'not_useful' or coalesce(trim(reason), '') <> '')
);
-- One row per target × connector × link type (nulls folded to a fixed uuid).
create unique index warm_path_unique on public.warm_path (
  target_account_id,
  coalesce(target_person_id, '00000000-0000-0000-0000-000000000000'::uuid),
  coalesce(connector_account_id, '00000000-0000-0000-0000-000000000000'::uuid),
  coalesce(connector_person_id, '00000000-0000-0000-0000-000000000000'::uuid),
  link_type);
create index warm_path_target_idx on public.warm_path (target_account_id, status);
create index warm_path_target_person_idx on public.warm_path (target_person_id) where target_person_id is not null;
create trigger warm_path_set_updated_at before update on public.warm_path
  for each row execute function public.set_updated_at();
comment on table public.warm_path is 'A suggested way in from the Argus CRM (P6c). A person uses it or sets it aside; not_useful is never re-suggested; automation never writes path_in.';

-- rule_version knows the new rule name (the CHECK lists every rule).
alter table public.rule_version drop constraint rule_version_rule_check;
alter table public.rule_version add constraint rule_version_rule_check check (rule in (
    'source_tiers', 'confidence', 'stage_ladder', 'score_weights',
    'tier_cutoffs', 'keywords', 'metric_definitions', 'warm_path_weights'));

insert into public.rule_version (rule, program, version, params, reason) values
  ('warm_path_weights', 'dfr', 1,
   '{"strength": {"former_colleague": "strong", "partner_selling": "strong", "crm_contact": "strong", "formal_tie": "strong",
                  "same_community": "medium", "same_panel": "medium", "same_event": "weak", "nearby_customer": "nearby"},
     "verifiedMonths": 12, "liveStatuses": ["live"], "partnerStatuses": ["live"]}',
   'Owner decision 8 (30 Oct 2026): warm paths from the Argus CRM (S-local-10)');

-- ===========================================================================
-- 5. RPCs: links, suppression, warm paths, reference_ok
-- ===========================================================================

-- Upsert CRM rows (the sync). Keeps account_id / person_id / mention_id: a
-- person's match is final for automation. A contact whose work email matches
-- exactly one person is linked (exact-email rule, G.5); nobody is created.
create or replace function public.upsert_crm_links(p_rows jsonb)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  r jsonb;
  v_n integer := 0;
  v_id uuid;
  v_person uuid;
  v_email text;
begin
  if not public.is_service_role() then
    perform public.require_permission('collector.manage');
  end if;
  if jsonb_typeof(p_rows) <> 'array' then
    raise exception 'rows must be an array' using errcode = '22023';
  end if;
  for r in select * from jsonb_array_elements(p_rows) loop
    insert into public.crm_link (crm_system, kind, crm_id, crm_name, crm_status, account_manager, company_crm_id, details, last_synced_at)
    values (
      coalesce(r ->> 'crm_system', 'argus'), r ->> 'kind', r ->> 'crm_id', r ->> 'crm_name',
      coalesce(r ->> 'crm_status', 'other'), nullif(trim(coalesce(r ->> 'account_manager', '')), ''),
      nullif(r ->> 'company_crm_id', ''), coalesce(r -> 'details', '{}'::jsonb), now())
    on conflict (crm_system, kind, crm_id) do update
      set crm_name = excluded.crm_name,
          crm_status = excluded.crm_status,
          account_manager = excluded.account_manager,
          company_crm_id = excluded.company_crm_id,
          details = excluded.details,
          last_synced_at = now(),
          gone_at = null
    returning id into v_id;
    v_n := v_n + 1;

    if (r ->> 'kind') = 'contact' then
      v_email := lower(nullif(trim(coalesce(r -> 'details' ->> 'email', '')), ''));
      if v_email is not null then
        select p.id into v_person
        from public.person_email pe
        join public.person p on p.id = pe.person_id and p.merged_into_id is null
        where lower(pe.email) = v_email
        limit 1;
        if v_person is not null then
          update public.crm_link set person_id = v_person where id = v_id and person_id is null;
        end if;
      end if;
    end if;
  end loop;
  return v_n;
end;
$$;

-- After a full, successful sync: rows not refreshed since p_started are no
-- longer in the CRM. Never called after a partial fetch.
create or replace function public.mark_crm_links_gone(p_crm_system text, p_started timestamptz)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_n integer;
begin
  if not public.is_service_role() then
    perform public.require_permission('collector.manage');
  end if;
  update public.crm_link set gone_at = now()
   where crm_system = p_crm_system and gone_at is null and last_synced_at < p_started;
  get diagnostics v_n = row_count;
  return v_n;
end;
$$;

create or replace function public.set_crm_link_mention(p_link_id uuid, p_mention_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_service_role() then
    perform public.require_permission('collector.manage');
  end if;
  update public.crm_link set mention_id = p_mention_id where id = p_link_id and mention_id is null;
end;
$$;

-- Copies a person's decision on the CRM name (Match names) onto the link.
-- Follows one merge step so a merged-away account never sticks.
create or replace function public.link_crm_from_mentions()
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_n integer;
begin
  if not public.is_service_role() then
    perform public.require_permission('evidence.write');
  end if;
  update public.crm_link l
     set account_id = coalesce(a.merged_into_id, a.id)
    from public.mention m
    join public.account a on a.id = m.resolved_account_id
   where l.mention_id = m.id
     and l.account_id is null
     and l.kind <> 'contact'
     and m.resolution in ('linked', 'created', 'auto_linked')
     and m.resolved_account_id is not null;
  get diagnostics v_n = row_count;
  return v_n;
end;
$$;

-- Live customers / open deals never become leads (9.9): one CRM-sourced
-- suppression row per linked account, refreshed each sync (verified_at,
-- expires_at = + p_expiry_days) and expired at once when the CRM drops them.
create or replace function public.sync_crm_suppression(p_source text, p_rows jsonb, p_expiry_days integer default 90)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  r jsonb;
  v_account uuid;
  v_reason text;
  v_id uuid;
  v_keep uuid[] := '{}';
  v_added integer := 0;
  v_refreshed integer := 0;
  v_expired integer := 0;
  v_actor text := case when public.is_service_role() then 'job' else 'ui' end;
begin
  if not public.is_service_role() then
    perform public.require_permission('collector.manage');
  end if;
  if p_source !~ '^crm:' then
    raise exception 'source must start with crm:' using errcode = '22023';
  end if;
  for r in select * from jsonb_array_elements(coalesce(p_rows, '[]'::jsonb)) loop
    v_account := (r ->> 'account_id')::uuid;
    v_reason := r ->> 'reason';
    if v_reason not in ('customer', 'open_deal') then
      raise exception 'reason must be customer or open_deal' using errcode = '22023';
    end if;
    select id into v_id from public.suppression
     where source = p_source and account_id = v_account and reason = v_reason
     order by created_at desc limit 1;
    if v_id is null then
      insert into public.suppression (account_id, reason, source, verified_at, expires_at)
      values (v_account, v_reason, p_source, now(), now() + make_interval(days => p_expiry_days))
      returning id into v_id;
      v_added := v_added + 1;
      perform public.write_audit('suppression', v_id, null, null,
        jsonb_build_object('account_id', v_account, 'reason', v_reason, 'source', p_source), v_actor, 'crm sync', null);
    else
      update public.suppression
         set verified_at = now(), expires_at = now() + make_interval(days => p_expiry_days)
       where id = v_id;
      v_refreshed := v_refreshed + 1;
    end if;
    v_keep := v_keep || v_id;
  end loop;

  update public.suppression s
     set expires_at = now()
   where s.source = p_source
     and (s.expires_at is null or s.expires_at > now())
     and not (s.id = any (v_keep));
  get diagnostics v_expired = row_count;

  return jsonb_build_object('added', v_added, 'refreshed', v_refreshed, 'expired', v_expired);
end;
$$;

-- The rule's output for one target agency, written as suggestions. Rows a
-- person decided (used / not_useful) are left alone; suggestions the rule no
-- longer produces become 'gone'; a gone one that comes back is suggested again.
create or replace function public.refresh_warm_paths(p_target_account_id uuid, p_paths jsonb, p_rule_version_id uuid default null)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  r jsonb;
  v_id uuid;
  v_ids uuid[] := '{}';
  v_added integer := 0;
  v_gone integer := 0;
  v_inserted boolean;
  v_zero constant uuid := '00000000-0000-0000-0000-000000000000';
begin
  if not public.is_service_role() then
    perform public.require_permission('evidence.write');
  end if;
  for r in select * from jsonb_array_elements(coalesce(p_paths, '[]'::jsonb)) loop
    insert into public.warm_path (
      target_account_id, target_person_id, connector_account_id, connector_person_id,
      link_type, strength, words, evidence, rule_version_id)
    values (
      p_target_account_id, nullif(r ->> 'target_person_id', '')::uuid,
      nullif(r ->> 'connector_account_id', '')::uuid, nullif(r ->> 'connector_person_id', '')::uuid,
      r ->> 'link_type', r ->> 'strength', r ->> 'words', coalesce(r -> 'evidence', '[]'::jsonb), p_rule_version_id)
    on conflict (target_account_id, coalesce(target_person_id, v_zero), coalesce(connector_account_id, v_zero),
                 coalesce(connector_person_id, v_zero), link_type)
    do update set
      last_seen_at = now(),
      words = excluded.words,
      evidence = excluded.evidence,
      strength = excluded.strength,
      rule_version_id = excluded.rule_version_id,
      status = case when public.warm_path.status = 'gone' then 'suggested' else public.warm_path.status end
    returning id, (xmax = 0) into v_id, v_inserted;
    if v_inserted then v_added := v_added + 1; end if;
    v_ids := v_ids || v_id;
  end loop;

  update public.warm_path
     set status = 'gone'
   where target_account_id = p_target_account_id
     and status = 'suggested'
     and not (id = any (v_ids));
  get diagnostics v_gone = row_count;

  if v_added > 0 or v_gone > 0 then
    perform public.write_audit('account', p_target_account_id, 'warm_paths', null,
      jsonb_build_object('added', v_added, 'gone', v_gone, 'seen', coalesce(array_length(v_ids, 1), 0)),
      case when public.is_service_role() then 'job' else 'ui' end, null, null);
  end if;
  return jsonb_build_object('added', v_added, 'gone', v_gone, 'seen', coalesce(array_length(v_ids, 1), 0));
end;
$$;

-- A person uses a suggestion: fills path_in (their words, else the suggestion's)
-- and marks the path used. The only way a warm path ever reaches path_in.
create or replace function public.use_warm_path(p_path_id uuid, p_path_in text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v public.warm_path%rowtype;
  v_old text;
  v_new text;
begin
  perform public.require_permission('evidence.write');
  select * into v from public.warm_path where id = p_path_id for update;
  if not found then
    raise exception 'way in not found' using errcode = 'P0002';
  end if;
  select path_in into v_old from public.account_dfr_profile where account_id = v.target_account_id for update;
  if not found then
    raise exception 'set the agency type first' using errcode = 'P0001', hint = 'no_profile';
  end if;
  v_new := coalesce(nullif(trim(p_path_in), ''), v.words);
  update public.account_dfr_profile set path_in = v_new where account_id = v.target_account_id;
  update public.warm_path
     set status = 'used', reason = null, decided_by = (select auth.uid()), decided_at = now()
   where id = p_path_id;
  perform public.write_audit('account_dfr_profile', v.target_account_id, 'path_in', to_jsonb(v_old), to_jsonb(v_new),
    'ui', 'from a warm path', null);
  perform public.write_audit('warm_path', p_path_id, 'status', to_jsonb(v.status), to_jsonb('used'::text), 'ui', null, null);
end;
$$;

create or replace function public.dismiss_warm_path(p_path_id uuid, p_reason text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_old text;
begin
  perform public.require_permission('evidence.write');
  if length(coalesce(trim(p_reason), '')) < 3 then
    raise exception 'say why it is not useful' using errcode = 'P0001', hint = 'reason_needed';
  end if;
  select status into v_old from public.warm_path where id = p_path_id for update;
  if not found then
    raise exception 'way in not found' using errcode = 'P0002';
  end if;
  update public.warm_path
     set status = 'not_useful', reason = trim(p_reason), decided_by = (select auth.uid()), decided_at = now()
   where id = p_path_id;
  perform public.write_audit('warm_path', p_path_id, 'status', to_jsonb(v_old), to_jsonb('not_useful'::text), 'ui', trim(p_reason), null);
end;
$$;

create or replace function public.set_reference_ok(p_account_id uuid, p_ok boolean, p_reason text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_old boolean;
begin
  perform public.require_permission('evidence.write');
  select reference_ok into v_old from public.account_dfr_profile where account_id = p_account_id for update;
  if not found then
    raise exception 'set the agency type first' using errcode = 'P0001', hint = 'no_profile';
  end if;
  update public.account_dfr_profile
     set reference_ok = p_ok, reference_ok_by = (select auth.uid()), reference_ok_at = now()
   where account_id = p_account_id;
  perform public.write_audit('account_dfr_profile', p_account_id, 'reference_ok', to_jsonb(v_old), to_jsonb(p_ok), 'ui', p_reason, null);
end;
$$;

-- ===========================================================================
-- 6. v_dfr_account_profile + warm_path_strength, way_in (columns appended)
-- ===========================================================================
create or replace view public.v_dfr_account_profile
with (security_invoker = true) as
with stage_claims as (
  -- 9.3 with dates true to the sources (S-local-12): order by the known date
  -- (stated event date, else the earliest page that shows it).
  select c.id, c.subject_account_id, c.stage, d.known_date as event_date, d.date_stated, d.seen_date,
         to_char(d.known_date, 'YYYY-MM') as ym,
         array_position(array['ended', 'expanded', 'deployed', 'procurement', 'pilot', 'intent'], c.stage) as ladder
  from public.claim c
  join public.v_claim_dates d on d.claim_id = c.id
  where c.claim_type = 'stage'
    and c.program = 'dfr'
    and c.status <> 'archived'
    and d.known_date is not null
    and c.subject_account_id is not null
    and coalesce(c.confidence_override, c.confidence) = 'confirmed'
),
anchor as (
  select distinct on (subject_account_id)
         subject_account_id, id as anchor_claim_id, stage, event_date, date_stated, seen_date
  from stage_claims
  order by subject_account_id, ym desc, ladder asc, event_date desc
),
anchor_evidence as (
  select e.claim_id, max(coalesce(si.publish_date, si.fetched_at::date)) as latest
  from public.claim_evidence e
  join public.source_item si on si.id = e.source_item_id
  group by e.claim_id
),
claims_per_account as (
  select c.subject_account_id, count(*) as claim_count, max(c.created_at) as last_claim_at
  from public.claim c
  where c.subject_account_id is not null and c.status <> 'archived'
  group by c.subject_account_id
),
alias_counts as (
  select al.account_id, count(*) as alias_count from public.account_alias al group by al.account_id
),
champion_counts as (
  select ch.agency_account_id, count(*) as candidate_count
  from public.champion ch
  where ch.status <> 'lost'
  group by ch.agency_account_id
),
warm as (
  -- The strongest open suggestion per agency (P6c).
  select distinct on (w.target_account_id) w.target_account_id, w.strength
  from public.warm_path w
  where w.status = 'suggested'
  order by w.target_account_id, array_position(array['strong', 'medium', 'weak', 'nearby'], w.strength)
)
select a.id as account_id,
       a.canonical_name,
       a.native_name,
       a.kind,
       a.country_code,
       a.region,
       a.domain,
       a.parent_account_id,
       a.owner_user_id,
       p.agency_type,
       p.size_band,
       coalesce(p.fit_override, p.tier) as tier,
       p.tier as computed_tier,
       p.fit_override,
       p.score,
       an.stage,
       an.anchor_claim_id,
       an.event_date as stage_event_date,
       coalesce(an.date_stated, false) as stage_date_stated,
       an.seen_date as stage_seen_date,
       (an.stage = 'deployed' and (ae.latest is null or ae.latest < (current_date - interval '12 months')::date))
         as stage_stale,
       coalesce(cpa.claim_count, 0) as claim_count,
       cpa.last_claim_at,
       coalesce(ac.alias_count, 0) as alias_count,
       coalesce(cc.candidate_count, 0)::integer as candidate_count,
       p.score_breakdown,
       p.scuba_manual,
       p.path_in,
       p.next_step,
       p.scored_at,
       (select b.strength from public.block_list b
         where b.undone_at is null and b.target_kind = 'account' and b.account_id = a.id limit 1) as block_strength,
       a.research_status,
       a.researched_at,
       w.strength as warm_path_strength,
       case when p.path_in is not null then 'set'
            when w.strength in ('strong', 'medium', 'weak') then 'warm'
            when w.strength = 'nearby' then 'nearby'
       end as way_in
from public.account a
left join public.account_dfr_profile p on p.account_id = a.id
left join anchor an on an.subject_account_id = a.id
left join anchor_evidence ae on ae.claim_id = an.anchor_claim_id
left join claims_per_account cpa on cpa.subject_account_id = a.id
left join alias_counts ac on ac.account_id = a.id
left join champion_counts cc on cc.agency_account_id = a.id
left join warm w on w.target_account_id = a.id
where a.merged_into_id is null;

-- ===========================================================================
-- 7. add_mention v3: callable by the service role (jobs), like add_source_item.
--    Body unchanged from 20261030140000 apart from the permission check and
--    the audit actor source.
-- ===========================================================================
create or replace function public.add_mention(
  p_entity_kind text,
  p_raw_text text,
  p_source_item_id uuid default null,
  p_import_row_id uuid default null,
  p_text_prefix text default null,
  p_text_suffix text default null,
  p_context jsonb default '{}'::jsonb
)
returns table (mention_id uuid, resolution text, resolved_id uuid, match_score real)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_norm text := public.f_unaccent(lower(trim(p_raw_text)));
  v_country text := nullif(p_context ->> 'country', '');
  v_domain text := lower(nullif(p_context ->> 'domain', ''));
  v_email text := lower(nullif(p_context ->> 'email', ''));
  v_year integer := nullif(p_context ->> 'year', '')::integer;
  v_target uuid;
  v_hits integer;
  v_score real;
  v_resolution text := 'proposed';
  v_id uuid;
  v_block uuid;
  v_strength text;
begin
  if not public.is_service_role() then
    perform public.require_permission('evidence.write');
  end if;
  if coalesce(trim(p_raw_text), '') = '' then
    raise exception 'a mention needs text' using errcode = 'P0001';
  end if;

  if p_entity_kind = 'account' then
    if v_domain is not null then
      select min(a.id::text)::uuid, count(*) into v_target, v_hits
      from public.account a where a.merged_into_id is null and lower(a.domain) = v_domain;
    end if;
    if coalesce(v_hits, 0) <> 1 then
      select min(a.id::text)::uuid, count(distinct a.id) into v_target, v_hits
      from public.account_alias al join public.account a on a.id = al.account_id
      where a.merged_into_id is null
        and public.f_unaccent(lower(al.alias)) = v_norm
        and (v_country is null or a.country_code is null or a.country_code = v_country);
    end if;
    if v_hits = 1 then
      v_resolution := 'auto_linked'; v_score := 1;
    else
      v_target := null;
      select m.score into v_score from public.top_account_matches(p_raw_text, v_country, 1) m;
    end if;

  elsif p_entity_kind = 'person' then
    if v_email is not null then
      select pe.person_id into v_target from public.person_email pe
      join public.person p on p.id = pe.person_id and p.merged_into_id is null
      where lower(pe.email) = v_email;
    end if;
    if v_target is not null then
      v_resolution := 'auto_linked'; v_score := 1;
    else
      select m.score into v_score
      from public.top_person_matches(p_raw_text, nullif(p_context ->> 'account_id', '')::uuid, 1) m;
    end if;

  elsif p_entity_kind = 'event' then
    select m.edition_id, m.score into v_target, v_score from public.top_event_matches(p_raw_text, v_year, 1) m;
    if v_target is not null and v_score >= 0.99 then
      v_resolution := 'auto_linked'; v_score := 1;
    else
      v_target := null;
    end if;
  else
    raise exception 'unknown entity kind %', p_entity_kind using errcode = '22023';
  end if;

  if v_resolution = 'proposed' and coalesce(v_score, 0) >= 0.4 then
    v_resolution := 'review';
  end if;

  -- Blocking (S-local-8): a blocked name never auto-links and never reaches the queue.
  select fb.block_id, fb.strength into v_block, v_strength
  from public.find_mention_block(p_entity_kind, p_raw_text, v_target) fb;
  if v_block is not null then
    v_resolution := 'dismissed';
    v_target := null;
  end if;

  insert into public.mention (source_item_id, import_row_id, entity_kind, raw_text, text_prefix, text_suffix,
    normalised_text, context, resolution, match_score,
    resolved_account_id, resolved_person_id, resolved_edition_id, resolved_by, blocked_by_id)
  values (p_source_item_id, p_import_row_id, p_entity_kind, trim(p_raw_text), p_text_prefix, p_text_suffix,
    v_norm, coalesce(p_context, '{}'::jsonb), v_resolution, round(coalesce(v_score, 0)::numeric, 3),
    case when p_entity_kind = 'account' then v_target end,
    case when p_entity_kind = 'person' then v_target end,
    case when p_entity_kind = 'event' then v_target end,
    case when v_target is not null then (select auth.uid()) end,
    v_block)
  returning id into v_id;

  if v_block is not null then
    perform public.block_hit_count(v_block);
    if v_strength = 'block' then
      insert into public.block_hit (block_id, mention_id, source_item_id, raw_text, origin)
      values (v_block, v_id, p_source_item_id, trim(p_raw_text), case when p_import_row_id is not null then 'import' when public.is_service_role() then 'collector' else 'ui' end);
    end if;
  end if;

  perform public.write_audit('mention', v_id, 'resolution', null, to_jsonb(v_resolution),
    case when public.is_service_role() then 'job' else 'ui' end,
    case when v_block is not null then 'blocked (' || v_strength || ')' end, p_source_item_id);
  return query select v_id, v_resolution, v_target, coalesce(v_score, 0);
end;
$$;

-- ===========================================================================
-- 8. merge_account / merge_person v3: + crm_link and warm_path (bodies from
--    20261030180000_merge_v2.sql with one block added each).
-- ===========================================================================
create or replace function public.merge_account(p_loser uuid, p_winner uuid, p_reason text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_n integer;
  v_id uuid;
begin
  perform public.require_permission('record.merge');
  if p_loser = p_winner then
    raise exception 'cannot merge an account into itself' using errcode = 'P0001';
  end if;
  if coalesce(trim(p_reason), '') = '' then
    raise exception 'a merge needs a reason' using errcode = 'P0001';
  end if;

  -- Lock both rows in id order (no deadlock, no cycle from a concurrent reverse merge).
  perform 1 from public.account where id in (p_loser, p_winner) order by id for update;
  select count(*) into v_n from public.account where id in (p_loser, p_winner);
  if v_n <> 2 then
    raise exception 'account not found' using errcode = 'P0002';
  end if;
  if exists (select 1 from public.account where id in (p_loser, p_winner) and merged_into_id is not null) then
    raise exception 'one of the accounts is already merged' using errcode = 'P0001';
  end if;

  -- Hierarchy: children of the loser move to the winner; a winner that hung under the loser takes the loser's parent.
  update public.account set parent_account_id = (select parent_account_id from public.account where id = p_loser)
   where id = p_winner and parent_account_id = p_loser;
  update public.account set parent_account_id = p_winner where parent_account_id = p_loser and id <> p_winner;

  -- Aliases move unless the winner already has the same name.
  update public.account_alias al set account_id = p_winner
   where al.account_id = p_loser
     and not exists (select 1 from public.account_alias w
                     where w.account_id = p_winner
                       and public.f_unaccent(lower(w.alias)) = public.f_unaccent(lower(al.alias)));

  update public.account_relationship set from_account_id = p_winner
   where from_account_id = p_loser and to_account_id <> p_winner;
  update public.account_relationship set to_account_id = p_winner
   where to_account_id = p_loser and from_account_id <> p_winner;
  update public.suppression set account_id = p_winner where account_id = p_loser;

  -- Jobs: a person's current job at the loser moves unless they already hold a current job at the winner.
  for v_id in
    select e.id from public.employment e
     where e.account_id = p_loser and e.end_date is null
       and exists (select 1 from public.employment w
                   where w.person_id = e.person_id and w.account_id = p_winner and w.end_date is null)
  loop
    perform public.merge_note('employment', v_id, p_loser, p_winner, p_reason);
  end loop;
  update public.employment e set account_id = p_winner
   where e.account_id = p_loser
     and not (e.end_date is null
              and exists (select 1 from public.employment w
                          where w.person_id = e.person_id and w.account_id = p_winner and w.end_date is null));

  update public.claim set subject_account_id = p_winner where subject_account_id = p_loser;
  update public.mention set resolved_account_id = p_winner where resolved_account_id = p_loser;
  update public.event_series set organiser_account_id = p_winner where organiser_account_id = p_loser;

  -- Champions (P6a): unique per person × agency × program.
  for v_id in
    select c.id from public.champion c
     where c.agency_account_id = p_loser
       and exists (select 1 from public.champion w
                   where w.person_id = c.person_id and w.agency_account_id = p_winner and w.program = c.program)
  loop
    perform public.merge_note('champion', v_id, p_loser, p_winner, p_reason);
  end loop;
  update public.champion c set agency_account_id = p_winner
   where c.agency_account_id = p_loser
     and not exists (select 1 from public.champion w
                     where w.person_id = c.person_id and w.agency_account_id = p_winner and w.program = c.program);

  -- Blocks (P6b): an active block on the loser moves unless the winner has the same active block.
  for v_id in
    select b.id from public.block_list b
     where b.account_id = p_loser and b.undone_at is null
       and exists (select 1 from public.block_list w
                   where w.account_id = p_winner and w.undone_at is null
                     and w.target_kind = b.target_kind and w.key_norm = b.key_norm)
  loop
    perform public.merge_note('block_list', v_id, p_loser, p_winner, p_reason);
  end loop;
  update public.block_list b set account_id = p_winner
   where b.account_id = p_loser
     and not (b.undone_at is null
              and exists (select 1 from public.block_list w
                          where w.account_id = p_winner and w.undone_at is null
                            and w.target_kind = b.target_kind and w.key_norm = b.key_norm));

  -- Research answers (P6d) and universe import rows (P6d).
  update public.research_answer set account_id = p_winner where account_id = p_loser;
  update public.import_row set match_account_id = p_winner where match_account_id = p_loser;
  update public.import_row set account_id = p_winner where account_id = p_loser;

  -- SCUBA / DFR profile: one per account. The winner's profile stands; the loser's is kept on the loser.
  if exists (select 1 from public.account_dfr_profile where account_id = p_loser) then
    if exists (select 1 from public.account_dfr_profile where account_id = p_winner) then
      perform public.merge_note('account_dfr_profile', p_loser, p_loser, p_winner, p_reason);
    else
      update public.account_dfr_profile set account_id = p_winner where account_id = p_loser;
    end if;
  end if;

  -- CRM links and warm paths (P6c). A warm path that would clash with one the
  -- winner already has stays on the loser; open suggestions there are marked
  -- gone (the next sync recomputes them); decided rows get an audit line.
  update public.crm_link set account_id = p_winner where account_id = p_loser;
  update public.warm_path w set target_account_id = p_winner
   where w.target_account_id = p_loser
     and not exists (
       select 1 from public.warm_path x
        where x.target_account_id = p_winner and x.link_type = w.link_type
          and coalesce(x.target_person_id, '00000000-0000-0000-0000-000000000000'::uuid) = coalesce(w.target_person_id, '00000000-0000-0000-0000-000000000000'::uuid)
          and coalesce(x.connector_account_id, '00000000-0000-0000-0000-000000000000'::uuid) = coalesce(w.connector_account_id, '00000000-0000-0000-0000-000000000000'::uuid)
          and coalesce(x.connector_person_id, '00000000-0000-0000-0000-000000000000'::uuid) = coalesce(w.connector_person_id, '00000000-0000-0000-0000-000000000000'::uuid));
  update public.warm_path w set connector_account_id = p_winner
   where w.connector_account_id = p_loser
     and not exists (
       select 1 from public.warm_path x
        where x.target_account_id = w.target_account_id and x.link_type = w.link_type
          and coalesce(x.target_person_id, '00000000-0000-0000-0000-000000000000'::uuid) = coalesce(w.target_person_id, '00000000-0000-0000-0000-000000000000'::uuid)
          and coalesce(x.connector_account_id, '00000000-0000-0000-0000-000000000000'::uuid) = p_winner
          and coalesce(x.connector_person_id, '00000000-0000-0000-0000-000000000000'::uuid) = coalesce(w.connector_person_id, '00000000-0000-0000-0000-000000000000'::uuid));
  for v_id in select id from public.warm_path
    where (target_account_id = p_loser or connector_account_id = p_loser) and status in ('used', 'not_useful') loop
    perform public.merge_note('warm_path', v_id, p_loser, p_winner, p_reason);
  end loop;
  update public.warm_path set status = 'gone'
   where (target_account_id = p_loser or connector_account_id = p_loser) and status = 'suggested';

  update public.account set merged_into_id = p_winner where merged_into_id = p_loser;
  update public.account set merged_into_id = p_winner where id = p_loser;

  perform public.write_audit('account', p_loser, 'merged_into_id', null, to_jsonb(p_winner), 'ui', p_reason, null);
end;
$$;

create or replace function public.merge_person(p_loser uuid, p_winner uuid, p_reason text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_n integer;
  v_id uuid;
begin
  perform public.require_permission('record.merge');
  if p_loser = p_winner then
    raise exception 'cannot merge a person into themselves' using errcode = 'P0001';
  end if;
  if coalesce(trim(p_reason), '') = '' then
    raise exception 'a merge needs a reason' using errcode = 'P0001';
  end if;

  perform 1 from public.person where id in (p_loser, p_winner) order by id for update;
  select count(*) into v_n from public.person where id in (p_loser, p_winner);
  if v_n <> 2 then
    raise exception 'person not found' using errcode = 'P0002';
  end if;
  if exists (select 1 from public.person where id in (p_loser, p_winner) and merged_into_id is not null) then
    raise exception 'one of the people is already merged' using errcode = 'P0001';
  end if;

  -- Emails are unique across people, so they always move.
  update public.person_email set person_id = p_winner where person_id = p_loser;

  -- Jobs: a current job moves unless the winner already has a current job at that agency.
  for v_id in
    select e.id from public.employment e
     where e.person_id = p_loser and e.end_date is null
       and exists (select 1 from public.employment w
                   where w.person_id = p_winner and w.account_id = e.account_id and w.end_date is null)
  loop
    perform public.merge_note('employment', v_id, p_loser, p_winner, p_reason);
  end loop;
  update public.employment e set person_id = p_winner
   where e.person_id = p_loser
     and not (e.end_date is null
              and exists (select 1 from public.employment w
                          where w.person_id = p_winner and w.account_id = e.account_id and w.end_date is null));

  update public.claim set subject_person_id = p_winner where subject_person_id = p_loser;
  update public.mention set resolved_person_id = p_winner where resolved_person_id = p_loser;

  -- Champions (P6a): unique per person × agency × program.
  for v_id in
    select c.id from public.champion c
     where c.person_id = p_loser
       and exists (select 1 from public.champion w
                   where w.person_id = p_winner and w.agency_account_id = c.agency_account_id and w.program = c.program)
  loop
    perform public.merge_note('champion', v_id, p_loser, p_winner, p_reason);
  end loop;
  update public.champion c set person_id = p_winner
   where c.person_id = p_loser
     and not exists (select 1 from public.champion w
                     where w.person_id = p_winner and w.agency_account_id = c.agency_account_id and w.program = c.program);

  -- Event appearances (P6a): unique per edition × person × role.
  for v_id in
    select a.id from public.event_appearance a
     where a.person_id = p_loser
       and exists (select 1 from public.event_appearance w
                   where w.person_id = p_winner and w.edition_id = a.edition_id and w.role = a.role)
  loop
    perform public.merge_note('event_appearance', v_id, p_loser, p_winner, p_reason);
  end loop;
  update public.event_appearance a set person_id = p_winner
   where a.person_id = p_loser
     and not exists (select 1 from public.event_appearance w
                     where w.person_id = p_winner and w.edition_id = a.edition_id and w.role = a.role);

  -- Community memberships (P6a): one open membership per community × person.
  for v_id in
    select m.id from public.community_membership m
     where m.person_id = p_loser and m.until is null
       and exists (select 1 from public.community_membership w
                   where w.person_id = p_winner and w.community_id = m.community_id and w.until is null)
  loop
    perform public.merge_note('community_membership', v_id, p_loser, p_winner, p_reason);
  end loop;
  update public.community_membership m set person_id = p_winner
   where m.person_id = p_loser
     and not (m.until is null
              and exists (select 1 from public.community_membership w
                          where w.person_id = p_winner and w.community_id = m.community_id and w.until is null));

  -- Blocks (P6b): an active block on the loser moves unless the winner has the same active block.
  for v_id in
    select b.id from public.block_list b
     where b.person_id = p_loser and b.undone_at is null
       and exists (select 1 from public.block_list w
                   where w.person_id = p_winner and w.undone_at is null
                     and w.target_kind = b.target_kind and w.key_norm = b.key_norm)
  loop
    perform public.merge_note('block_list', v_id, p_loser, p_winner, p_reason);
  end loop;
  update public.block_list b set person_id = p_winner
   where b.person_id = p_loser
     and not (b.undone_at is null
              and exists (select 1 from public.block_list w
                          where w.person_id = p_winner and w.undone_at is null
                            and w.target_kind = b.target_kind and w.key_norm = b.key_norm));

  -- Research answers (P6d).
  update public.research_answer set person_id = p_winner where person_id = p_loser;

  -- CRM links and warm paths (P6c): same rules as for accounts.
  update public.crm_link set person_id = p_winner where person_id = p_loser;
  update public.warm_path w set target_person_id = p_winner
   where w.target_person_id = p_loser
     and not exists (
       select 1 from public.warm_path x
        where x.target_account_id = w.target_account_id and x.link_type = w.link_type
          and coalesce(x.target_person_id, '00000000-0000-0000-0000-000000000000'::uuid) = p_winner
          and coalesce(x.connector_account_id, '00000000-0000-0000-0000-000000000000'::uuid) = coalesce(w.connector_account_id, '00000000-0000-0000-0000-000000000000'::uuid)
          and coalesce(x.connector_person_id, '00000000-0000-0000-0000-000000000000'::uuid) = coalesce(w.connector_person_id, '00000000-0000-0000-0000-000000000000'::uuid));
  update public.warm_path w set connector_person_id = p_winner
   where w.connector_person_id = p_loser
     and not exists (
       select 1 from public.warm_path x
        where x.target_account_id = w.target_account_id and x.link_type = w.link_type
          and coalesce(x.target_person_id, '00000000-0000-0000-0000-000000000000'::uuid) = coalesce(w.target_person_id, '00000000-0000-0000-0000-000000000000'::uuid)
          and coalesce(x.connector_account_id, '00000000-0000-0000-0000-000000000000'::uuid) = coalesce(w.connector_account_id, '00000000-0000-0000-0000-000000000000'::uuid)
          and coalesce(x.connector_person_id, '00000000-0000-0000-0000-000000000000'::uuid) = p_winner);
  for v_id in select id from public.warm_path
    where (target_person_id = p_loser or connector_person_id = p_loser) and status in ('used', 'not_useful') loop
    perform public.merge_note('warm_path', v_id, p_loser, p_winner, p_reason);
  end loop;
  update public.warm_path set status = 'gone'
   where (target_person_id = p_loser or connector_person_id = p_loser) and status = 'suggested';

  update public.person set merged_into_id = p_winner where merged_into_id = p_loser;
  update public.person set merged_into_id = p_winner where id = p_loser;

  perform public.write_audit('person', p_loser, 'merged_into_id', null, to_jsonb(p_winner), 'ui', p_reason, null);
end;
$$;

-- ===========================================================================
-- 9. Privileges (RLS on every table; nothing readable by anon)
-- ===========================================================================
alter table public.job_switch enable row level security;
alter table public.crm_link enable row level security;
alter table public.warm_path enable row level security;
revoke all on public.job_switch, public.crm_link, public.warm_path from anon;
revoke insert, update, delete, truncate on public.job_switch, public.crm_link, public.warm_path from authenticated;
grant select on public.job_switch, public.crm_link, public.warm_path to authenticated;
create policy job_switch_read on public.job_switch for select to authenticated
  using ((select public.authorize('evidence.write')));
create policy crm_link_read on public.crm_link for select to authenticated
  using ((select public.authorize('evidence.write')));
create policy warm_path_read on public.warm_path for select to authenticated
  using ((select public.authorize('evidence.write')));
revoke all on public.v_dfr_account_profile from anon;
grant select on public.v_dfr_account_profile to authenticated;

do $$
declare
  f text;
begin
  foreach f in array array[
    'public.set_job_switch(text, boolean, text)',
    'public.job_begin(text, integer)',
    'public.job_finish(uuid, text, integer, integer, text)',
    'public.upsert_crm_links(jsonb)',
    'public.mark_crm_links_gone(text, timestamptz)',
    'public.set_crm_link_mention(uuid, uuid)',
    'public.link_crm_from_mentions()',
    'public.sync_crm_suppression(text, jsonb, integer)',
    'public.refresh_warm_paths(uuid, jsonb, uuid)',
    'public.use_warm_path(uuid, text)',
    'public.dismiss_warm_path(uuid, text)',
    'public.set_reference_ok(uuid, boolean, text)',
    'public.add_mention(text, text, uuid, uuid, text, text, jsonb)',
    'public.merge_account(uuid, uuid, text)',
    'public.merge_person(uuid, uuid, text)'
  ] loop
    execute format('revoke execute on function %s from public, anon', f);
    execute format('grant execute on function %s to authenticated, service_role', f);
  end loop;
end;
$$;
