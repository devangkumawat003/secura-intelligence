-- S-local-112 (owner decision 31, 23 Nov 2026): the SSP dossier's research entered as it is, and a
-- Qualified / Parked / Disqualified status per account. Neither is a fact: no confidence, stage, tier,
-- score or lead reads them. Writes only through the two audited RPCs below; merge_account names both tables.

-- 1. account_research ------------------------------------------------------------------------------------------
create table public.account_research (
  account_id uuid primary key references public.account (id),
  source text not null check (length(btrim(source)) > 0),
  researched_on date not null,
  summary text,
  website text,
  linkedin_url text,
  drone_evidence text not null default 'none' check (drone_evidence in ('dji', 'dock', 'drone', 'mention', 'none')),
  dji_dock text check (dji_dock in ('yes', 'unclear', 'no evidence found')),
  uses_flytbase boolean not null default false,
  partners text[] not null default '{}',
  revenue_amount numeric check (revenue_amount is null or revenue_amount >= 0),
  revenue_currency text check (revenue_currency is null or revenue_currency ~ '^[A-Z]{3}$'),
  revenue_year integer check (revenue_year is null or revenue_year between 1990 and 2100),
  revenue_scope text check (revenue_scope in ('company', 'group')),
  revenue_basis text check (revenue_basis in ('filing', 'annual_report', 'ranking', 'press')),
  revenue_source_url text,
  record jsonb not null default '{}'::jsonb check (jsonb_typeof(record) = 'object'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  updated_by uuid references public.app_user (id)
);
comment on table public.account_research is
  'S-local-112: research entered as it is (owner decision 31), one row per account; never a fact.';
create index account_research_drone_evidence_idx on public.account_research (drone_evidence);

alter table public.account_research enable row level security;
revoke all on public.account_research from anon, authenticated;
grant select on public.account_research to authenticated;
create policy account_research_read on public.account_research for select to authenticated using (true);

create or replace function public.upsert_account_research(p_account_id uuid, p_data jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_old jsonb;
  v_rev jsonb := coalesce(p_data -> 'revenue', '{}'::jsonb);
begin
  perform public.require_permission('accounts.write');
  if p_data is null or jsonb_typeof(p_data) <> 'object' then
    raise exception 'The research must be an object' using errcode = '22023';
  end if;
  if not exists (select 1 from public.account where id = p_account_id and merged_into_id is null) then
    raise exception 'Account not found' using errcode = 'P0002';
  end if;
  select jsonb_build_object('source', source, 'researched_on', researched_on) into v_old
    from public.account_research where account_id = p_account_id;
  insert into public.account_research as r (
    account_id, source, researched_on, summary, website, linkedin_url, drone_evidence, dji_dock, uses_flytbase, partners,
    revenue_amount, revenue_currency, revenue_year, revenue_scope, revenue_basis, revenue_source_url, record, updated_by
  ) values (
    p_account_id, p_data ->> 'source', (p_data ->> 'researched_on')::date, nullif(p_data ->> 'summary', ''),
    nullif(p_data ->> 'website', ''), nullif(p_data ->> 'linkedin_url', ''), coalesce(p_data ->> 'drone_evidence', 'none'),
    nullif(p_data ->> 'dji_dock', ''), coalesce((p_data ->> 'uses_flytbase')::boolean, false),
    coalesce(array(select jsonb_array_elements_text(coalesce(p_data -> 'partners', '[]'::jsonb))), '{}'),
    (v_rev ->> 'amount')::numeric, nullif(v_rev ->> 'currency', ''), (v_rev ->> 'year')::integer,
    nullif(v_rev ->> 'scope', ''), nullif(v_rev ->> 'basis', ''), nullif(v_rev ->> 'source_url', ''),
    coalesce(p_data -> 'record', '{}'::jsonb), (select auth.uid())
  )
  on conflict (account_id) do update set
    source = excluded.source, researched_on = excluded.researched_on, summary = excluded.summary, website = excluded.website,
    linkedin_url = excluded.linkedin_url, drone_evidence = excluded.drone_evidence, dji_dock = excluded.dji_dock,
    uses_flytbase = excluded.uses_flytbase, partners = excluded.partners, revenue_amount = excluded.revenue_amount,
    revenue_currency = excluded.revenue_currency, revenue_year = excluded.revenue_year, revenue_scope = excluded.revenue_scope,
    revenue_basis = excluded.revenue_basis, revenue_source_url = excluded.revenue_source_url, record = excluded.record,
    updated_at = now(), updated_by = excluded.updated_by;
  perform public.write_audit('account', p_account_id, 'research', v_old,
    jsonb_build_object('source', p_data ->> 'source', 'researched_on', p_data ->> 'researched_on'), 'job',
    'Research entered as it is (owner decision 31)', null);
  return jsonb_build_object('account_id', p_account_id, 'created', v_old is null);
end;
$$;
revoke execute on function public.upsert_account_research(uuid, jsonb) from public, anon;
grant execute on function public.upsert_account_research(uuid, jsonb) to authenticated;
comment on function public.upsert_account_research(uuid, jsonb) is
  'S-local-112: enter or replace an account''s research record as it is (owner decision 31); accounts.write, audited.';

-- 2. account_review_status ---------------------------------------------------------------------------------------
create table public.account_review_status (
  account_id uuid primary key references public.account (id),
  status text check (status in ('qualified', 'parked', 'disqualified')),
  reason text,
  notes text,
  set_by uuid references public.app_user (id),
  set_at timestamptz not null default now()
);
comment on table public.account_review_status is
  'S-local-112: Qualified / Parked / Disqualified per account (owner decision 31); null status = cleared. Not a lead.';
create index account_review_status_status_idx on public.account_review_status (status);

alter table public.account_review_status enable row level security;
revoke all on public.account_review_status from anon, authenticated;
grant select on public.account_review_status to authenticated;
create policy account_review_status_read on public.account_review_status for select to authenticated using (true);

create or replace function public.set_account_review_status(p_account_id uuid, p_status text, p_reason text, p_notes text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_old jsonb;
  v_status text := nullif(btrim(coalesce(p_status, '')), '');
begin
  perform public.require_permission('accounts.write');
  if public.is_auto_accept_user() then
    raise exception 'Only a person can set an account''s status' using errcode = '42501';
  end if;
  if v_status is not null and v_status not in ('qualified', 'parked', 'disqualified') then
    raise exception 'Choose Qualified, Parked or Disqualified' using errcode = '22023', hint = 'status';
  end if;
  if length(coalesce(p_reason, '')) > 500 or length(coalesce(p_notes, '')) > 4000 then
    raise exception 'The reason or notes are too long' using errcode = '22023';
  end if;
  if not exists (select 1 from public.account where id = p_account_id and merged_into_id is null) then
    raise exception 'Account not found' using errcode = 'P0002';
  end if;
  select jsonb_build_object('status', status, 'reason', reason, 'notes', notes) into v_old
    from public.account_review_status where account_id = p_account_id;
  insert into public.account_review_status (account_id, status, reason, notes, set_by, set_at)
  values (p_account_id, v_status, nullif(btrim(coalesce(p_reason, '')), ''), nullif(btrim(coalesce(p_notes, '')), ''), (select auth.uid()), now())
  on conflict (account_id) do update set
    status = excluded.status, reason = excluded.reason, notes = excluded.notes, set_by = excluded.set_by, set_at = excluded.set_at;
  perform public.write_audit('account', p_account_id, 'review_status', v_old,
    jsonb_build_object('status', v_status, 'reason', nullif(btrim(coalesce(p_reason, '')), ''), 'notes', nullif(btrim(coalesce(p_notes, '')), '')),
    'ui', coalesce(nullif(btrim(coalesce(p_reason, '')), ''), 'Status set'), null);
  return jsonb_build_object('account_id', p_account_id, 'status', v_status);
end;
$$;
revoke execute on function public.set_account_review_status(uuid, text, text, text) from public, anon;
grant execute on function public.set_account_review_status(uuid, text, text, text) to authenticated;
comment on function public.set_account_review_status(uuid, text, text, text) is
  'S-local-112: a person sets Qualified / Parked / Disqualified (or clears it) with a reason and notes; accounts.write, audited.';

-- 3. merge_account: S-local-84 body + the two tables above ---------------------------------------------------------
create or replace function public.merge_account(p_loser uuid, p_winner uuid, p_reason text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $$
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
  update public.crm_link set candidate_account_id = p_winner where candidate_account_id = p_loser;
  update public.crm_link set rejected_account_ids = array_replace(rejected_account_ids, p_loser, p_winner) where p_loser = any (rejected_account_ids);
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

  -- Account at an event (P9e, S-local-23c): unique per account × edition × role.
  for v_id in
    select p.id from public.event_presence p
     where p.account_id = p_loser
       and exists (select 1 from public.event_presence w where w.account_id = p_winner and w.edition_id = p.edition_id and w.role = p.role)
  loop
    perform public.merge_note('event_presence', v_id, p_loser, p_winner, p_reason);
  end loop;
  update public.event_presence p set account_id = p_winner
   where p.account_id = p_loser
     and not exists (select 1 from public.event_presence w where w.account_id = p_winner and w.edition_id = p.edition_id and w.role = p.role);

  -- ---- S-local-84 (remediation plan Phase 6): tables added after merge v2 ------------------------------------------
  -- History and run rows follow the record.
  update public.account_change set account_id = p_winner where account_id = p_loser;
  update public.ai_run set account_id = p_winner where account_id = p_loser;
  update public.feed_hit set account_hint_id = p_winner where account_hint_id = p_loser;
  update public.campaign set audience_account_id = p_winner where audience_account_id = p_loser;
  update public.event_meeting set account_id = p_winner where account_id = p_loser;
  update public.framework set framework_holder_account_id = p_winner where framework_holder_account_id = p_loser;
  -- The search index is derived; its rows follow the record until the indexer rebuilds them.
  update public.search_chunk set account_id = p_winner where account_id = p_loser;
  -- FlytForce calls and notes saved for the account (S-local-82; caught by tests/db/merge-coverage.test.ts).
  update public.crm_record_item set account_id = p_winner where account_id = p_loser;

  -- Leads: one open lead per account and program. An open lead moves unless the winner has an open one.
  for v_id in
    select l.id from public.lead l
     where l.account_id = p_loser and l.status <> 'disqualified'
       and exists (select 1 from public.lead w where w.account_id = p_winner and w.program = l.program and w.status <> 'disqualified')
  loop
    perform public.merge_note('lead', v_id, p_loser, p_winner, p_reason);
  end loop;
  update public.lead l set account_id = p_winner
   where l.account_id = p_loser
     and not (l.status <> 'disqualified'
              and exists (select 1 from public.lead w where w.account_id = p_winner and w.program = l.program and w.status <> 'disqualified'));

  -- Automatic additions waiting for Keep / Undo show on the winner. Unique per account × run.
  for v_id in
    select b.id from public.auto_accept_batch b
     where b.account_id = p_loser and exists (select 1 from public.auto_accept_batch w where w.account_id = p_winner and w.run_ref = b.run_ref)
  loop
    perform public.merge_note('auto_accept_batch', v_id, p_loser, p_winner, p_reason);
  end loop;
  update public.auto_accept_batch b set account_id = p_winner
   where b.account_id = p_loser and not exists (select 1 from public.auto_accept_batch w where w.account_id = p_winner and w.run_ref = b.run_ref);

  -- Kundli documents: unique per account × version; a clashing version stays on the merged record.
  for v_id in
    select k.id from public.kundli_doc k
     where k.account_id = p_loser and exists (select 1 from public.kundli_doc w where w.account_id = p_winner and w.version = k.version)
  loop
    perform public.merge_note('kundli_doc', v_id, p_loser, p_winner, p_reason);
  end loop;
  update public.kundli_doc k set account_id = p_winner
   where k.account_id = p_loser and not exists (select 1 from public.kundli_doc w where w.account_id = p_winner and w.version = k.version);

  -- Outreach contacts: unique per campaign × person × account.
  for v_id in
    select c.id from public.campaign_contact c
     where c.account_id = p_loser and exists (select 1 from public.campaign_contact w where w.campaign_id = c.campaign_id and w.person_id = c.person_id and w.account_id = p_winner)
  loop
    perform public.merge_note('campaign_contact', v_id, p_loser, p_winner, p_reason);
  end loop;
  update public.campaign_contact c set account_id = p_winner
   where c.account_id = p_loser and not exists (select 1 from public.campaign_contact w where w.campaign_id = c.campaign_id and w.person_id = c.person_id and w.account_id = p_winner);

  -- One partner row, one people-follow per user, one news watch and one web watch per account.
  if exists (select 1 from public.partner where account_id = p_loser) then
    if exists (select 1 from public.partner where account_id = p_winner) then
      perform public.merge_note('partner', (select id from public.partner where account_id = p_loser), p_loser, p_winner, p_reason);
    else
      update public.partner set account_id = p_winner where account_id = p_loser;
    end if;
  end if;
  update public.account_watch a set account_id = p_winner
   where a.account_id = p_loser and not exists (select 1 from public.account_watch w where w.account_id = p_winner and w.user_id = a.user_id);
  for v_id in
    select f.id from public.feed f
     where f.account_id = p_loser and f.kind in ('account_watch', 'site')
       and exists (select 1 from public.feed w where w.account_id = p_winner and w.kind = f.kind)
  loop
    -- The radar skips merged accounts, so this watch stops; the winner's own watch searches on.
    perform public.merge_note('feed', v_id, p_loser, p_winner, p_reason);
  end loop;
  update public.feed f set account_id = p_winner
   where f.account_id = p_loser
     and not (f.kind in ('account_watch', 'site') and exists (select 1 from public.feed w where w.account_id = p_winner and w.kind = f.kind));

  -- The AI Account Brief is a cache: the loser's moves only when the winner has none (the job rewrites it).
  if not exists (select 1 from public.account_brief where account_id = p_winner) then
    update public.account_brief set account_id = p_winner where account_id = p_loser;
  end if;
  -- account_derived_snapshot stays on the loser on purpose: it is the last state change detection saw for that record.
  -- S-local-112 (23 Nov 2026): SSP research record and account status, one row per account each.
  -- The winner's row stands; the loser's stays on the loser (like account_dfr_profile).
  if exists (select 1 from public.account_research where account_id = p_loser) then
    if exists (select 1 from public.account_research where account_id = p_winner) then
      perform public.merge_note('account_research', p_loser, p_loser, p_winner, p_reason);
    else
      update public.account_research set account_id = p_winner where account_id = p_loser;
    end if;
  end if;
  if exists (select 1 from public.account_review_status where account_id = p_loser) then
    if exists (select 1 from public.account_review_status where account_id = p_winner) then
      perform public.merge_note('account_review_status', p_loser, p_loser, p_winner, p_reason);
    else
      update public.account_review_status set account_id = p_winner where account_id = p_loser;
    end if;
  end if;
  -- ---- end S-local-84

  update public.account set merged_into_id = p_winner where merged_into_id = p_loser;
  update public.account set merged_into_id = p_winner where id = p_loser;

  perform public.write_audit('account', p_loser, 'merged_into_id', null, to_jsonb(p_winner), 'ui', p_reason, null);
end;
$$;
