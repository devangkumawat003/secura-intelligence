-- P6d universe import (owner decision 10: a universe of agencies, each starting
-- "Not researched yet"). PRD FR-SRC-8 (CSV upload → import_batch + one raw
-- import_row per line → preview matched / review / new before anything is
-- written) and 10.4 (land → match → publish). Records are created only by
-- create_account(p_import_row_id => …) after a person approves the row
-- (FR-ACCT-7/9); creating while a candidate scores > 0.6, or for a row that
-- needs a decision, takes an audited reason.
--
-- Schema additions beyond Appendix G (to be recorded as an S-local entry in
-- docs/schema-changes.md): import_row.parsed / match_* / blocked_by_id /
-- account_id / decided_*; one account per import row (unique index); views
-- v_import_row and v_import_batch.
--
-- Matching follows the data rules: exact domain, then exact name or alias in
-- the country, then similarity: >= 0.6 suggested match, 0.4-0.6 needs a
-- decision, < 0.4 new. Nothing is linked or created without a person.
-- Blocking (owner decision 6): a Never-blocked name is skipped silently and
-- counted; a Block-ed name needs a decision.

-- ---------------------------------------------------------------- columns
alter table public.import_row
  -- Validated values from the app (name, country, agency_type, native_name,
  -- domain, region, source_list). raw stays exactly as uploaded.
  add column parsed jsonb,
  add column match_account_id uuid references public.account (id),
  add column match_score numeric(4, 3) check (match_score between 0 and 1),
  add column match_kind text check (match_kind in ('domain', 'name', 'similar')),
  add column blocked_by_id uuid references public.block_list (id),
  -- The account this row became (created) or was linked to (matched).
  add column account_id uuid references public.account (id),
  add column decided_by uuid references public.app_user (id),
  add column decided_at timestamptz,
  add column decision_reason text,
  add constraint import_row_error_has_text check (status <> 'error' or coalesce(trim(error), '') <> ''),
  add constraint import_row_valid_has_parsed check (status = 'error' or parsed is not null),
  add constraint import_row_decided_outcome check (
    decided_at is null
    or (status = 'skipped' and account_id is null)
    or (status in ('new', 'matched') and account_id is not null)),
  add constraint import_row_open_has_no_account check (decided_at is not null or account_id is null);

create index import_row_batch_status_idx on public.import_row (batch_id, status, row_number);
create index import_row_account_idx on public.import_row (account_id) where account_id is not null;

-- One account per import row: a second approve of the same row can never
-- create a second record, whatever path it takes.
create unique index account_one_per_import_row
  on public.account (created_from_import_row_id) where created_from_import_row_id is not null;

-- ---------------------------------------------------------------- helpers
-- Match one row against existing accounts (no permission check: internal,
-- callers check). Writes match_* / blocked_by_id / status.
create or replace function public.import_match_row(p_row_id uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_r public.import_row%rowtype;
  v_name text;
  v_native text;
  v_country text;
  v_domain text;
  v_target uuid;
  v_hits integer;
  v_score real;
  v_kind text;
  v_status text;
  v_block uuid;
  v_strength text;
begin
  select * into v_r from public.import_row where id = p_row_id for update;
  if not found or v_r.status = 'error' or v_r.decided_at is not null then
    return v_r.status;
  end if;
  v_name := trim(v_r.parsed ->> 'name');
  v_native := nullif(trim(coalesce(v_r.parsed ->> 'native_name', '')), '');
  v_country := nullif(v_r.parsed ->> 'country', '');
  v_domain := lower(nullif(trim(coalesce(v_r.parsed ->> 'domain', '')), ''));

  -- 1. Exact website.
  if v_domain is not null then
    select min(a.id::text)::uuid, count(*) into v_target, v_hits
    from public.account a where a.merged_into_id is null and lower(a.domain) = v_domain;
    if v_hits = 1 then v_kind := 'domain'; v_score := 1; end if;
  end if;

  -- 2. Exact name or alias (or the native name) in the same country.
  if v_kind is null then
    select min(a.id::text)::uuid, count(distinct a.id) into v_target, v_hits
    from public.account_alias al join public.account a on a.id = al.account_id
    where a.merged_into_id is null
      and public.f_unaccent(lower(al.alias)) in (public.f_unaccent(lower(v_name)), public.f_unaccent(lower(coalesce(v_native, v_name))))
      and (v_country is null or a.country_code is null or a.country_code = v_country);
    if v_hits = 1 then v_kind := 'name'; v_score := 1; end if;
  end if;

  -- 3. Similar names in the country.
  if v_kind is null then
    v_target := null;
    select m.account_id, m.score into v_target, v_score
    from public.top_account_matches(v_name, v_country, 1) m;
    if coalesce(v_score, 0) >= 0.6 then
      v_kind := 'similar';
    elsif coalesce(v_score, 0) < 0.4 then
      v_target := null;
    end if;
  end if;

  v_status := case
    when v_kind is not null then 'matched'
    when coalesce(v_score, 0) >= 0.4 then 'review'
    else 'new' end;

  -- Blocking (S-local-8): Never → skipped and counted; Block → a person decides.
  select fb.block_id, fb.strength into v_block, v_strength
  from public.find_mention_block('account', v_name, v_target) fb;
  if v_block is not null then
    perform public.block_hit_count(v_block);
    if v_strength = 'never' then
      update public.import_row
         set status = 'skipped', blocked_by_id = v_block, match_account_id = v_target,
             match_score = round(coalesce(v_score, 0)::numeric, 3), match_kind = v_kind,
             decided_at = now(), decision_reason = 'blocked (never)'
       where id = p_row_id;
      return 'skipped';
    end if;
    v_status := 'review';
  end if;

  update public.import_row
     set status = v_status,
         match_account_id = v_target,
         match_score = case when v_target is null and coalesce(v_score, 0) < 0.4 then null
                            else round(coalesce(v_score, 0)::numeric, 3) end,
         match_kind = v_kind,
         blocked_by_id = v_block
   where id = p_row_id;
  return v_status;
end;
$$;
revoke execute on function public.import_match_row(uuid) from public, anon, authenticated;

-- Close the batch once every valid row is decided.
create or replace function public.import_finish_batch(p_batch_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not exists (
    select 1 from public.import_row r
    where r.batch_id = p_batch_id and r.status <> 'error' and r.decided_at is null
  ) then
    update public.import_batch
       set status = 'approved', approved_by = (select auth.uid()), approved_at = now(), updated_at = now()
     where id = p_batch_id and status in ('uploaded', 'previewed');
  end if;
end;
$$;
revoke execute on function public.import_finish_batch(uuid) from public, anon, authenticated;

-- ---------------------------------------------------------------- create_import_batch
-- FR-SRC-8: an uploaded file becomes one batch. Rows follow with add_import_rows.
create or replace function public.create_import_batch(
  p_file_name text,
  p_import_kind text default 'agency_list',
  p_column_map jsonb default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
begin
  perform public.require_permission('evidence.write');
  if coalesce(trim(p_file_name), '') = '' then
    raise exception 'a file name is needed' using errcode = 'P0001';
  end if;
  if p_import_kind <> 'agency_list' then
    raise exception 'only agency lists can be imported for now' using errcode = '22023';
  end if;
  insert into public.import_batch (file_name, import_kind, column_map, status)
  values (left(trim(p_file_name), 255), p_import_kind, p_column_map, 'uploaded')
  returning id into v_id;
  perform public.write_audit('import_batch', v_id, null, null,
    jsonb_build_object('file_name', p_file_name, 'kind', p_import_kind), 'ui', null, null);
  return v_id;
end;
$$;

-- ---------------------------------------------------------------- add_import_rows
-- p_rows: [{ "row_number": int, "raw": {...}, "parsed": {...} | null, "error": text | null }].
-- An error makes the row Invalid. Max 5,000 rows per batch. Rows are only
-- added while the batch is still 'uploaded'.
create or replace function public.add_import_rows(p_batch_id uuid, p_rows jsonb)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_status text;
  v_count integer;
  v_added integer;
begin
  perform public.require_permission('evidence.write');
  select b.status into v_status from public.import_batch b where b.id = p_batch_id for update;
  if not found then
    raise exception 'import not found' using errcode = 'P0002';
  end if;
  if v_status <> 'uploaded' then
    raise exception 'rows can only be added to a new upload' using errcode = 'P0001';
  end if;
  if jsonb_typeof(p_rows) <> 'array' then
    raise exception 'rows must be a list' using errcode = '22023';
  end if;

  insert into public.import_row (batch_id, row_number, raw, parsed, status, error)
  select p_batch_id,
         (x ->> 'row_number')::integer,
         coalesce(x -> 'raw', '{}'::jsonb),
         case when nullif(trim(coalesce(x ->> 'error', '')), '') is null then x -> 'parsed' end,
         case when nullif(trim(coalesce(x ->> 'error', '')), '') is null then 'pending' else 'error' end,
         nullif(trim(coalesce(x ->> 'error', '')), '')
  from jsonb_array_elements(p_rows) x;
  get diagnostics v_added = row_count;

  select count(*) into v_count from public.import_row where batch_id = p_batch_id;
  if v_count > 5000 then
    raise exception 'an import can have at most 5,000 rows' using errcode = 'P0001';
  end if;
  update public.import_batch set row_count = v_count, updated_at = now() where id = p_batch_id;
  perform public.write_audit('import_batch', p_batch_id, 'row_count', null,
    jsonb_build_object('added', v_added, 'total', v_count), 'ui', null, null);
  return v_added;
end;
$$;

-- ---------------------------------------------------------------- check_import_rows
-- Matches up to p_limit unchecked rows; returns how many are still unchecked.
-- Called repeatedly by the app so no call runs long. The batch becomes
-- 'previewed' when none are left.
create or replace function public.check_import_rows(p_batch_id uuid, p_limit integer default 250)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_status text;
  v_row uuid;
  v_done integer := 0;
  v_left integer;
begin
  perform public.require_permission('evidence.write');
  select b.status into v_status from public.import_batch b where b.id = p_batch_id;
  if not found then
    raise exception 'import not found' using errcode = 'P0002';
  end if;
  if v_status = 'discarded' then
    raise exception 'this import was discarded' using errcode = 'P0001';
  end if;

  for v_row in
    select r.id from public.import_row r
    where r.batch_id = p_batch_id and r.status = 'pending'
    order by r.row_number
    limit greatest(least(coalesce(p_limit, 250), 1000), 1)
  loop
    perform public.import_match_row(v_row);
    v_done := v_done + 1;
  end loop;

  select count(*) into v_left from public.import_row r where r.batch_id = p_batch_id and r.status = 'pending';
  if v_left = 0 then
    update public.import_batch set status = 'previewed', updated_at = now()
     where id = p_batch_id and status = 'uploaded';
    perform public.import_finish_batch(p_batch_id);
  end if;
  if v_done > 0 then
    perform public.write_audit('import_batch', p_batch_id, 'checked', null,
      jsonb_build_object('checked', v_done, 'left', v_left), 'ui', null, null);
  end if;
  return v_left;
end;
$$;

-- ---------------------------------------------------------------- decide_import_row
-- A person decides one row: 'new' (create the agency), 'match' (link to an
-- existing agency; the name becomes an alias) or 'skip'. A decided row is
-- never decided again (a second approve is refused).
create or replace function public.decide_import_row(
  p_row_id uuid,
  p_decision text,
  p_account_id uuid default null,
  p_reason text default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_r public.import_row%rowtype;
  v_batch public.import_batch%rowtype;
  v_reason text := nullif(trim(coalesce(p_reason, '')), '');
  v_name text;
  v_native text;
  v_target uuid;
  v_account uuid;
  v_type text;
  v_outcome text;
begin
  perform public.require_permission('evidence.write');
  if p_decision not in ('new', 'match', 'skip') then
    raise exception 'unknown decision %', p_decision using errcode = '22023';
  end if;
  select * into v_r from public.import_row where id = p_row_id for update;
  if not found then
    raise exception 'import row not found' using errcode = 'P0002';
  end if;
  select * into v_batch from public.import_batch where id = v_r.batch_id;
  if v_batch.status = 'discarded' then
    raise exception 'this import was discarded' using errcode = 'P0001';
  end if;
  if v_batch.import_kind <> 'agency_list' then
    raise exception 'only agency lists can be approved here' using errcode = '22023';
  end if;
  if v_r.decided_at is not null then
    raise exception 'this row was already decided' using errcode = 'P0001', hint = 'already_decided';
  end if;
  if v_r.status = 'error' then
    raise exception 'an invalid row cannot be added' using errcode = 'P0001', hint = 'invalid_row';
  end if;
  if v_r.status = 'pending' then
    raise exception 'check this row against existing agencies first' using errcode = 'P0001', hint = 'not_checked';
  end if;

  v_name := trim(v_r.parsed ->> 'name');
  v_native := nullif(trim(coalesce(v_r.parsed ->> 'native_name', '')), '');

  if p_decision = 'skip' then
    v_outcome := 'skipped';

  elsif p_decision = 'match' then
    v_target := coalesce(p_account_id, v_r.match_account_id);
    if v_target is null then
      raise exception 'pick the agency to link to' using errcode = '22023';
    end if;
    -- Follow merges so links always land on the surviving record.
    select coalesce(a.merged_into_id, a.id) into v_account from public.account a where a.id = v_target;
    if v_account is null then
      raise exception 'agency not found' using errcode = 'P0002';
    end if;
    insert into public.account_alias (account_id, alias, alias_type)
    values (v_account, v_name, 'as_written') on conflict do nothing;
    if v_native is not null then
      insert into public.account_alias (account_id, alias, alias_type)
      values (v_account, v_native, 'native') on conflict do nothing;
    end if;
    v_outcome := 'matched';

  else -- new
    if v_r.status in ('matched', 'review') and v_reason is null then
      raise exception 'give a reason: this looks like an agency we may already have'
        using errcode = 'P0001', hint = 'reason_needed';
    end if;
    v_account := public.create_account(
      p_kind => 'agency',
      p_canonical_name => v_name,
      p_country_code => nullif(v_r.parsed ->> 'country', ''),
      p_native_name => v_native,
      p_region => nullif(trim(coalesce(v_r.parsed ->> 'region', '')), ''),
      p_domain => nullif(trim(coalesce(v_r.parsed ->> 'domain', '')), ''),
      p_import_row_id => p_row_id,
      p_reason => v_reason);
    v_type := nullif(v_r.parsed ->> 'agency_type', '');
    if v_type is not null then
      perform public.set_dfr_profile(v_account, v_type);
    end if;
    v_outcome := 'new';
  end if;

  update public.import_row
     set status = v_outcome, account_id = v_account,
         decided_by = (select auth.uid()), decided_at = now(), decision_reason = v_reason
   where id = p_row_id;

  perform public.write_audit('import_row', p_row_id, 'decision', to_jsonb(v_r.status),
    jsonb_build_object('decision', p_decision, 'account', v_account, 'suggested', v_r.match_account_id,
                       'score', v_r.match_score),
    'ui', v_reason, null);
  perform public.import_finish_batch(v_r.batch_id);
  return v_account;
end;
$$;

-- ---------------------------------------------------------------- approve_import_rows
-- Bulk approve, an explicit action on rows shown on screen: undecided New rows
-- become agencies, undecided Matched rows are linked. p_row_ids limits it to a
-- selection. A row that fails (e.g. an agency with a similar name was added a
-- moment ago) moves to "needs a decision" instead. Works in chunks of p_limit;
-- returns what was done and how many are left.
create or replace function public.approve_import_rows(
  p_batch_id uuid,
  p_row_ids uuid[] default null,
  p_limit integer default 200
)
returns table (added integer, matched integer, to_review integer, remaining integer)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_row record;
  v_added integer := 0;
  v_matched integer := 0;
  v_review integer := 0;
  v_left integer;
begin
  perform public.require_permission('evidence.write');
  if not exists (select 1 from public.import_batch b where b.id = p_batch_id) then
    raise exception 'import not found' using errcode = 'P0002';
  end if;

  for v_row in
    select r.id, r.status from public.import_row r
    where r.batch_id = p_batch_id and r.decided_at is null and r.status in ('new', 'matched')
      and (p_row_ids is null or r.id = any (p_row_ids))
    order by r.row_number
    limit greatest(least(coalesce(p_limit, 200), 500), 1)
  loop
    begin
      perform public.decide_import_row(v_row.id, case when v_row.status = 'new' then 'new' else 'match' end);
      if v_row.status = 'new' then v_added := v_added + 1; else v_matched := v_matched + 1; end if;
    exception when others then
      -- Rolled back to before this row: look again, then a person decides.
      perform public.import_match_row(v_row.id);
      update public.import_row set status = 'review' where id = v_row.id and decided_at is null;
      v_review := v_review + 1;
    end;
  end loop;

  select count(*) into v_left from public.import_row r
  where r.batch_id = p_batch_id and r.decided_at is null and r.status in ('new', 'matched')
    and (p_row_ids is null or r.id = any (p_row_ids));
  return query select v_added, v_matched, v_review, v_left;
end;
$$;

-- ---------------------------------------------------------------- discard_import_batch
-- A wrong file: nothing more is checked or approved. Rows already decided stay.
create or replace function public.discard_import_batch(p_batch_id uuid, p_reason text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_old text;
begin
  perform public.require_permission('evidence.write');
  select b.status into v_old from public.import_batch b where b.id = p_batch_id for update;
  if not found then
    raise exception 'import not found' using errcode = 'P0002';
  end if;
  if v_old in ('approved', 'discarded') then
    raise exception 'this import is already finished' using errcode = 'P0001';
  end if;
  update public.import_batch set status = 'discarded', updated_at = now() where id = p_batch_id;
  perform public.write_audit('import_batch', p_batch_id, 'status', to_jsonb(v_old), to_jsonb('discarded'::text),
    'ui', p_reason, null);
end;
$$;

-- ---------------------------------------------------------------- grants
revoke execute on function public.create_import_batch(text, text, jsonb) from public, anon;
revoke execute on function public.add_import_rows(uuid, jsonb) from public, anon;
revoke execute on function public.check_import_rows(uuid, integer) from public, anon;
revoke execute on function public.decide_import_row(uuid, text, uuid, text) from public, anon;
revoke execute on function public.approve_import_rows(uuid, uuid[], integer) from public, anon;
revoke execute on function public.discard_import_batch(uuid, text) from public, anon;
grant execute on function public.create_import_batch(text, text, jsonb) to authenticated;
grant execute on function public.add_import_rows(uuid, jsonb) to authenticated;
grant execute on function public.check_import_rows(uuid, integer) to authenticated;
grant execute on function public.decide_import_row(uuid, text, uuid, text) to authenticated;
grant execute on function public.approve_import_rows(uuid, uuid[], integer) to authenticated;
grant execute on function public.discard_import_batch(uuid, text) to authenticated;

-- ---------------------------------------------------------------- views
-- One row per import row with what it matched / became, and a preview state:
-- invalid · unchecked · new · matched · review (open) · added · linked · skipped (done).
create or replace view public.v_import_row
with (security_invoker = true) as
select r.id,
       r.batch_id,
       r.row_number,
       r.status,
       r.error,
       r.raw,
       r.parsed,
       r.parsed ->> 'name' as name,
       r.parsed ->> 'country' as country_code,
       r.parsed ->> 'agency_type' as agency_type,
       r.match_account_id,
       ma.canonical_name as match_name,
       r.match_score,
       r.match_kind,
       r.blocked_by_id,
       bl.strength as block_strength,
       r.account_id,
       a.canonical_name as account_name,
       r.decided_by,
       r.decided_at,
       r.decision_reason,
       case
         when r.status = 'error' then 'invalid'
         when r.status = 'pending' then 'unchecked'
         when r.decided_at is null then r.status
         when r.status = 'skipped' then 'skipped'
         when r.status = 'new' then 'added'
         else 'linked'
       end as preview_state
from public.import_row r
left join public.account ma on ma.id = r.match_account_id
left join public.account a on a.id = r.account_id
left join public.block_list bl on bl.id = r.blocked_by_id;

create or replace view public.v_import_batch
with (security_invoker = true) as
select b.id,
       b.file_name,
       b.import_kind,
       b.status,
       b.row_count,
       b.uploaded_by,
       b.approved_by,
       b.approved_at,
       b.created_at,
       count(r.id) filter (where r.status = 'error') as invalid,
       count(r.id) filter (where r.status = 'pending') as unchecked,
       count(r.id) filter (where r.decided_at is null and r.status = 'new') as open_new,
       count(r.id) filter (where r.decided_at is null and r.status = 'matched') as open_matched,
       count(r.id) filter (where r.decided_at is null and r.status = 'review') as open_review,
       count(r.id) filter (where r.decided_at is not null and r.status = 'new') as added,
       count(r.id) filter (where r.decided_at is not null and r.status = 'matched') as linked,
       count(r.id) filter (where r.decided_at is not null and r.status = 'skipped') as skipped
from public.import_batch b
left join public.import_row r on r.batch_id = b.id
group by b.id;

revoke all on public.v_import_row, public.v_import_batch from anon;
grant select on public.v_import_row, public.v_import_batch to authenticated;
