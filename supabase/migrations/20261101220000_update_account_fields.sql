-- update_account_fields: a person corrects an account's name, native name,
-- website or region (FR-ACCT-10 survivorship: a manual edit wins and locks
-- the field; FR-ACCT-7: the old name is kept as a 'former' alias so pages
-- that use it still match). No new columns: account.locked_fields and
-- account_alias (alias_type 'former') already exist (Appendix G).
--
-- Arguments left null are not changed. p_clear_domain = true empties the
-- website (e.g. it turned out to be a city or shared host). Audited per field.
create or replace function public.update_account_fields(
  p_account_id uuid,
  p_canonical_name text default null,
  p_native_name text default null,
  p_domain text default null,
  p_region text default null,
  p_clear_domain boolean default false,
  p_reason text default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_a public.account%rowtype;
  v_reason text := nullif(trim(coalesce(p_reason, '')), '');
  v_name text := nullif(trim(coalesce(p_canonical_name, '')), '');
  v_native text := nullif(trim(coalesce(p_native_name, '')), '');
  v_region text := nullif(trim(coalesce(p_region, '')), '');
  v_domain text := lower(nullif(trim(coalesce(p_domain, '')), ''));
  v_locked text[];
  v_changed jsonb := '{}';
  v_old jsonb := '{}';
begin
  perform public.require_permission('evidence.write');
  if v_reason is null or length(v_reason) < 5 then
    raise exception 'give a reason for the correction' using errcode = '22023', hint = 'reason_needed';
  end if;
  if v_domain is not null and p_clear_domain then
    raise exception 'set a website or clear it, not both' using errcode = '22023';
  end if;
  if v_domain is not null then
    v_domain := regexp_replace(regexp_replace(v_domain, '^[a-z][a-z0-9+.-]*://', ''), '^www\.', '');
    v_domain := split_part(split_part(v_domain, '/', 1), '?', 1);
    if v_domain !~ '^[a-z0-9¡-￿]([a-z0-9¡-￿-]*[a-z0-9¡-￿])?(\.[a-z0-9¡-￿]([a-z0-9¡-￿-]*[a-z0-9¡-￿])?)+$' then
      raise exception 'the website does not look like a web address' using errcode = '22023';
    end if;
  end if;

  select * into v_a from public.account where id = p_account_id for update;
  if not found or v_a.merged_into_id is not null then
    raise exception 'account not found' using errcode = 'P0002';
  end if;
  v_locked := v_a.locked_fields;

  if v_name is not null and v_name is distinct from v_a.canonical_name then
    insert into public.account_alias (account_id, alias, alias_type)
    values (v_a.id, v_a.canonical_name, 'former') on conflict do nothing;
    v_old := v_old || jsonb_build_object('canonical_name', v_a.canonical_name);
    v_changed := v_changed || jsonb_build_object('canonical_name', v_name);
    if not ('canonical_name' = any (v_locked)) then v_locked := array_append(v_locked, 'canonical_name'); end if;
  else
    v_name := v_a.canonical_name;
  end if;

  if v_native is not null and v_native is distinct from v_a.native_name then
    if v_a.native_name is not null then
      insert into public.account_alias (account_id, alias, alias_type)
      values (v_a.id, v_a.native_name, 'former') on conflict do nothing;
    end if;
    insert into public.account_alias (account_id, alias, alias_type)
    values (v_a.id, v_native, 'native') on conflict do nothing;
    v_old := v_old || jsonb_build_object('native_name', v_a.native_name);
    v_changed := v_changed || jsonb_build_object('native_name', v_native);
    if not ('native_name' = any (v_locked)) then v_locked := array_append(v_locked, 'native_name'); end if;
  else
    v_native := v_a.native_name;
  end if;

  if p_clear_domain and v_a.domain is not null then
    v_old := v_old || jsonb_build_object('domain', v_a.domain);
    v_changed := v_changed || jsonb_build_object('domain', null);
    v_domain := null;
    if not ('domain' = any (v_locked)) then v_locked := array_append(v_locked, 'domain'); end if;
  elsif v_domain is not null and v_domain is distinct from v_a.domain then
    v_old := v_old || jsonb_build_object('domain', v_a.domain);
    v_changed := v_changed || jsonb_build_object('domain', v_domain);
    if not ('domain' = any (v_locked)) then v_locked := array_append(v_locked, 'domain'); end if;
  else
    v_domain := v_a.domain;
  end if;

  if v_region is not null and v_region is distinct from v_a.region then
    v_old := v_old || jsonb_build_object('region', v_a.region);
    v_changed := v_changed || jsonb_build_object('region', v_region);
    if not ('region' = any (v_locked)) then v_locked := array_append(v_locked, 'region'); end if;
  else
    v_region := v_a.region;
  end if;

  if v_changed = '{}' then
    return;
  end if;

  update public.account
     set canonical_name = v_name, native_name = v_native, domain = v_domain, region = v_region,
         locked_fields = v_locked
   where id = p_account_id;

  perform public.write_audit('account', p_account_id, 'correct_fields', v_old, v_changed, 'ui', v_reason, null);
end;
$$;
revoke all on function public.update_account_fields(uuid, text, text, text, text, boolean, text) from public, anon;
grant execute on function public.update_account_fields(uuid, text, text, text, text, boolean, text) to authenticated;
