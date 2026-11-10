-- match_crm_links v4: the similarity step no longer goes through
-- top_account_matches, whose authorize('evidence.write') check is false for
-- the service role (the sync), so no candidate was ever found by a job.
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
      -- Inlined (not top_account_matches): that helper checks authorize(),
      -- which is false for the service role the sync runs as.
      select a.id, max(extensions.similarity(public.f_unaccent(lower(al.alias)), public.f_unaccent(lower(v_name))))
        into v_target, v_score
      from public.account_alias al
      join public.account a on a.id = al.account_id
      where a.merged_into_id is null
        and (v_country is null or a.country_code is null or a.country_code = v_country)
      group by a.id
      order by 2 desc
      limit 1;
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
