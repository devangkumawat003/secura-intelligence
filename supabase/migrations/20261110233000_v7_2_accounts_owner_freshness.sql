-- V7-2a Accounts list (owner decision 18, 10 Nov 2026).
-- 1. rule_version 'freshness' (rule 9.5 bands, owner decision 5): Fresh under 6 months,
--    Ageing 6–12, Stale over 12, measured from the newest accepted fact's known date.
-- 2. set_account_owner(): the Accounts bulk bar's "Assign owner" (rule 9.11: one owner per
--    agency, stored as a user id). No new table or column: account.owner_user_id is in
--    Appendix G. A person sets it; jobs never re-derive it (precedence ladder 5).

do $$
declare
  v_def text;
  v_vals text[];
begin
  select pg_get_constraintdef(oid) into v_def from pg_constraint where conname = 'rule_version_rule_check' and conrelid = 'public.rule_version'::regclass;
  -- The CHECK reads either `rule = ANY ('{a,b}'::text[])` or `rule IN ('a', 'b')`: collect every word.
  select array_agg(distinct m[1]) into v_vals
    from regexp_matches(substring(v_def from position('(' in v_def)), '([a-z][a-z_]*[a-z])', 'g') as m
   where m[1] not in ('rule', 'any', 'text', 'array');
  if not coalesce('freshness' = any (v_vals), false) then
    v_vals := array_append(v_vals, 'freshness'::text);
    execute 'alter table public.rule_version drop constraint rule_version_rule_check';
    execute format('alter table public.rule_version add constraint rule_version_rule_check check (rule = any (%L::text[]))', v_vals);
  end if;
end;
$$;

insert into public.rule_version (rule, program, version, params, reason)
select 'freshness', 'dfr', 1, '{"freshMonths": 6, "staleMonths": 12}',
       'Rule 9.5 freshness bands (owner decision 5, 10 Nov 2026, V7): Fresh under 6 months, Ageing 6 to 12, Stale over 12, from the newest accepted fact''s known date'
where not exists (select 1 from public.rule_version where rule = 'freshness' and valid_to is null);

-- Rule 9.11: set (or clear, p_owner_user_id null) the owner of up to 200 accounts at once.
-- Permission evidence.write (every role edits account fields). One audit row per changed account.
create or replace function public.set_account_owner(p_account_ids uuid[], p_owner_user_id uuid, p_reason text default null)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_changed integer := 0;
  v_row record;
begin
  perform public.require_permission('evidence.write');
  if p_account_ids is null or cardinality(p_account_ids) = 0 then
    raise exception 'choose at least one account' using errcode = '22023';
  end if;
  if cardinality(p_account_ids) > 200 then
    raise exception 'assign at most 200 accounts at once' using errcode = '22023';
  end if;
  if p_owner_user_id is not null and not exists (select 1 from public.app_user where id = p_owner_user_id and active) then
    raise exception 'the owner must be an active user' using errcode = '22023';
  end if;

  for v_row in
    select id, owner_user_id from public.account
     where id = any (p_account_ids) and merged_into_id is null
     order by id
       for update
  loop
    if v_row.owner_user_id is distinct from p_owner_user_id then
      update public.account set owner_user_id = p_owner_user_id where id = v_row.id;
      perform public.write_audit('account', v_row.id, 'owner_user_id',
        jsonb_build_object('owner_user_id', v_row.owner_user_id),
        jsonb_build_object('owner_user_id', p_owner_user_id),
        'ui', nullif(trim(coalesce(p_reason, '')), ''), null);
      v_changed := v_changed + 1;
    end if;
  end loop;
  return v_changed;
end;
$$;
revoke all on function public.set_account_owner(uuid[], uuid, text) from public, anon;
grant execute on function public.set_account_owner(uuid[], uuid, text) to authenticated;
