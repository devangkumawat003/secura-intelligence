-- Parent accounts in the universe import, and setting a parent afterwards.
-- FR-ACCT-2 / Appendix G: account.parent_account_id is the only hierarchy (a
-- trigger rejects cycles). Example: "Polizeipräsidium Mittelfranken" is a child
-- of "Bayerische Polizei". No new column: the parent's name travels in
-- import_row.parsed ->> 'parent' (the optional CSV column), and create_account
-- already takes p_parent_account_id.

-- ---------------------------------------------------------------- import_find_parent
-- The one account a parent name points to, inside the country: exact canonical
-- name, native name or alias (case and surrounding spaces ignored), merges
-- followed. Two different accounts with that name → null (a person decides).
-- Security invoker, so the caller's RLS applies; read-only. Granted to
-- authenticated because v_import_row (security_invoker) calls it.
create or replace function public.import_find_parent(p_name text, p_country text)
returns uuid
language sql
stable
security invoker
set search_path = ''
as $$
  with hits as (
    select distinct coalesce(a.merged_into_id, a.id) as id
    from public.account a
    where p_name is not null and trim(p_name) <> ''
      and a.country_code is not distinct from nullif(p_country, '')
      and (lower(trim(a.canonical_name)) = lower(trim(p_name))
           or lower(trim(a.native_name)) = lower(trim(p_name))
           or exists (select 1 from public.account_alias al
                      where al.account_id = a.id and lower(trim(al.alias)) = lower(trim(p_name))))
  )
  select case when (select count(*) from hits) = 1 then (select id from hits) end;
$$;
revoke all on function public.import_find_parent(text, text) from public, anon;
grant execute on function public.import_find_parent(text, text) to authenticated;

-- ---------------------------------------------------------------- decide_import_row
-- Same as P6d, plus: a New row whose parsed 'parent' resolves gets that parent.
-- A parent that does not resolve never blocks the row: it is added without a
-- parent and the audit says so (a person can set it later with set_account_parent).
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
  v_parent_name text;
  v_parent uuid;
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
  v_parent_name := nullif(trim(coalesce(v_r.parsed ->> 'parent', '')), '');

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
    if v_parent_name is not null then
      v_parent := public.import_find_parent(v_parent_name, nullif(v_r.parsed ->> 'country', ''));
    end if;
    v_account := public.create_account(
      p_kind => 'agency',
      p_canonical_name => v_name,
      p_country_code => nullif(v_r.parsed ->> 'country', ''),
      p_native_name => v_native,
      p_region => nullif(trim(coalesce(v_r.parsed ->> 'region', '')), ''),
      p_domain => nullif(trim(coalesce(v_r.parsed ->> 'domain', '')), ''),
      p_parent_account_id => v_parent,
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
                       'score', v_r.match_score, 'parent_name', v_parent_name, 'parent', v_parent),
    'ui', v_reason, null);
  perform public.import_finish_batch(v_r.batch_id);
  return v_account;
end;
$$;

-- ---------------------------------------------------------------- set_account_parent
-- A person sets or clears an account's parent body (FR-ACCT-2). Approver or
-- admin (same permission as merging records: it changes the hierarchy).
-- Same country unless the parent is a parent_body; the cycle trigger still
-- applies. The field is locked so no job re-derives it ("a person always wins").
create or replace function public.set_account_parent(
  p_account_id uuid,
  p_parent_id uuid,
  p_reason text default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_a public.account%rowtype;
  v_p public.account%rowtype;
begin
  perform public.require_permission('record.merge');
  select * into v_a from public.account where id = p_account_id for update;
  if not found or v_a.merged_into_id is not null then
    raise exception 'account not found' using errcode = 'P0002';
  end if;
  if p_parent_id is not null then
    select * into v_p from public.account where id = p_parent_id;
    if not found or v_p.merged_into_id is not null then
      raise exception 'parent account not found' using errcode = 'P0002';
    end if;
    if v_p.id = v_a.id then
      raise exception 'an account cannot be its own parent' using errcode = '22023';
    end if;
    if v_p.kind <> 'parent_body' and v_p.country_code is distinct from v_a.country_code then
      raise exception 'the parent must be in the same country' using errcode = '22023', hint = 'other_country';
    end if;
  end if;
  if v_a.parent_account_id is not distinct from p_parent_id then
    return;
  end if;

  update public.account
     set parent_account_id = p_parent_id,
         locked_fields = case when 'parent_account_id' = any (locked_fields) then locked_fields
                              else locked_fields || 'parent_account_id' end
   where id = p_account_id;

  perform public.write_audit('account', p_account_id, 'set_parent',
    jsonb_build_object('parent', v_a.parent_account_id),
    jsonb_build_object('parent', p_parent_id),
    'ui', nullif(trim(coalesce(p_reason, '')), ''), null);
end;
$$;
revoke all on function public.set_account_parent(uuid, uuid, text) from public, anon;
grant execute on function public.set_account_parent(uuid, uuid, text) to authenticated;

-- ---------------------------------------------------------------- v_import_row
-- Adds the parent the row names and the account it resolves to (preview:
-- "Child of X" / "Parent not found"). Columns appended at the end.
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
       end as preview_state,
       nullif(trim(coalesce(r.parsed ->> 'parent', '')), '') as parent_name,
       coalesce(a.parent_account_id, pp.id) as parent_account_id,
       coalesce(ap.canonical_name, pp.canonical_name) as parent_account_name
from public.import_row r
left join public.account ma on ma.id = r.match_account_id
left join public.account a on a.id = r.account_id
left join public.account ap on ap.id = a.parent_account_id
left join public.block_list bl on bl.id = r.blocked_by_id
left join lateral (
  select x.id, x.canonical_name from public.account x
  where r.account_id is null
    and x.id = public.import_find_parent(r.parsed ->> 'parent', r.parsed ->> 'country')
) pp on true;
