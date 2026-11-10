-- Fix: set_account_parent appended to locked_fields with `||` and a bare
-- string literal, which Postgres read as an array literal ("malformed array
-- literal"). Use array_append. Everything else unchanged (FR-ACCT-2).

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
                              else array_append(locked_fields, 'parent_account_id') end
   where id = p_account_id;

  perform public.write_audit('account', p_account_id, 'set_parent',
    jsonb_build_object('parent', v_a.parent_account_id),
    jsonb_build_object('parent', p_parent_id),
    'ui', nullif(trim(coalesce(p_reason, '')), ''), null);
end;
$$;
revoke all on function public.set_account_parent(uuid, uuid, text) from public, anon;
grant execute on function public.set_account_parent(uuid, uuid, text) to authenticated;

