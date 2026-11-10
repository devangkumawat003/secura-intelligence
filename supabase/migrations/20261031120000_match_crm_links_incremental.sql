-- match_crm_links v3: incremental. A CRM can hold thousands of unmatched
-- companies (FlytForce: 7,000+); re-running the similarity search over all
-- of them on every sync took seconds and tripped statement timeouts. Now a
-- row is re-checked only when it is new, its name or website changed
-- (upsert_crm_links clears matched_at), or an agency / alias was added since
-- it was last checked. p_all := true forces a full pass (Re-check in Settings).

alter table public.crm_link add column matched_at timestamptz;
create index crm_link_unmatched_idx on public.crm_link (crm_system, matched_at)
  where account_id is null and gone_at is null and kind <> 'contact';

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
    if coalesce(r ->> 'crm_system', '') = '' then
      raise exception 'each row needs crm_system' using errcode = '22023';
    end if;
    insert into public.crm_link (crm_system, kind, crm_id, crm_name, crm_status, account_manager, company_crm_id, details, pod, industry, last_synced_at)
    values (
      r ->> 'crm_system', r ->> 'kind', r ->> 'crm_id', r ->> 'crm_name',
      coalesce(r ->> 'crm_status', 'other'), nullif(trim(coalesce(r ->> 'account_manager', '')), ''),
      nullif(r ->> 'company_crm_id', ''), coalesce(r -> 'details', '{}'::jsonb),
      nullif(trim(coalesce(r ->> 'pod', '')), ''), nullif(trim(coalesce(r ->> 'industry', '')), ''), now())
    on conflict (crm_system, kind, crm_id) do update
      set crm_name = excluded.crm_name,
          crm_status = excluded.crm_status,
          account_manager = excluded.account_manager,
          company_crm_id = excluded.company_crm_id,
          details = excluded.details,
          pod = excluded.pod,
          industry = excluded.industry,
          last_synced_at = now(),
          gone_at = null,
          -- A changed name or website is matched again.
          matched_at = case
            when public.crm_link.crm_name is distinct from excluded.crm_name
              or (public.crm_link.details ->> 'domain') is distinct from (excluded.details ->> 'domain')
            then null else public.crm_link.matched_at end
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

drop function public.match_crm_links(text);
create or replace function public.match_crm_links(p_crm_system text, p_all boolean default false)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  l record;
  v_domain text;
  v_name text;
  v_country text;
  v_target uuid;
  v_hits integer;
  v_score real;
  v_linked integer := 0;
  v_candidates integer := 0;
  v_checked integer := 0;
  v_since timestamptz;
begin
  if not public.is_service_role() then
    perform public.require_permission('evidence.write');
  end if;
  -- When an agency or alias was last added: rows checked after that need no new pass.
  select greatest(
    coalesce((select max(created_at) from public.account), '-infinity'::timestamptz),
    coalesce((select max(created_at) from public.account_alias), '-infinity'::timestamptz))
  into v_since;

  for l in
    select id, crm_name, details, rejected_account_ids
    from public.crm_link
    where crm_system = p_crm_system and kind <> 'contact' and account_id is null and gone_at is null
      and (p_all or matched_at is null or matched_at < v_since)
    order by last_synced_at desc
  loop
    v_checked := v_checked + 1;
    v_target := null; v_hits := null; v_score := null;
    v_domain := lower(nullif(trim(coalesce(l.details ->> 'domain', '')), ''));
    v_name := nullif(trim(l.crm_name), '');
    v_country := nullif(upper(trim(coalesce(l.details ->> 'country', ''))), '');

    -- 1. Exact website (one live account).
    if v_domain is not null then
      select min(a.id::text)::uuid, count(*) into v_target, v_hits
      from public.account a where a.merged_into_id is null and lower(a.domain) = v_domain;
      if v_hits <> 1 then v_target := null; end if;
    end if;
    -- 2. Exact name or alias in the same country (or when the country is unknown).
    if v_target is null and v_name is not null then
      select min(a.id::text)::uuid, count(distinct a.id) into v_target, v_hits
      from public.account_alias al join public.account a on a.id = al.account_id
      where a.merged_into_id is null
        and public.f_unaccent(lower(al.alias)) = public.f_unaccent(lower(v_name))
        and (v_country is null or a.country_code is null or a.country_code = v_country);
      if v_hits <> 1 then v_target := null; end if;
    end if;

    if v_target is not null and not (v_target = any (l.rejected_account_ids)) then
      update public.crm_link
         set account_id = v_target, candidate_account_id = null, candidate_score = null, matched_at = now()
       where id = l.id;
      perform public.write_audit('crm_link', l.id, 'account_id', null, to_jsonb(v_target),
        case when public.is_service_role() then 'job' else 'ui' end, 'exact match', null);
      v_linked := v_linked + 1;
      continue;
    end if;

    -- 3. Similar name: a candidate for a person to confirm on the account page.
    v_target := null;
    if v_name is not null then
      select m.account_id, m.score into v_target, v_score
      from public.top_account_matches(v_name, v_country, 1) m;
    end if;
    if v_target is not null and coalesce(v_score, 0) >= 0.6 and not (v_target = any (l.rejected_account_ids)) then
      update public.crm_link
         set candidate_account_id = v_target, candidate_score = round(v_score::numeric, 3), matched_at = now()
       where id = l.id;
      v_candidates := v_candidates + 1;
    else
      update public.crm_link set candidate_account_id = null, candidate_score = null, matched_at = now()
       where id = l.id;
    end if;
  end loop;
  return jsonb_build_object('linked', v_linked, 'candidates', v_candidates, 'checked', v_checked);
end;
$$;
revoke execute on function public.match_crm_links(text, boolean) from public, anon;
grant execute on function public.match_crm_links(text, boolean) to authenticated, service_role;
