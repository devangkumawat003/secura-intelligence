-- match_crm_links v2: no row cap. A CRM can hold thousands of unmatched
-- companies (FlytForce: 7,000+); every live, unmatched row is re-checked on
-- each sync so a newly added agency or alias is found the next night.
create or replace function public.match_crm_links(p_crm_system text)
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
begin
  if not public.is_service_role() then
    perform public.require_permission('evidence.write');
  end if;
  for l in
    select id, crm_name, details, rejected_account_ids
    from public.crm_link
    where crm_system = p_crm_system and kind <> 'contact' and account_id is null and gone_at is null
    order by last_synced_at desc
  loop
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
         set account_id = v_target, candidate_account_id = null, candidate_score = null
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
         set candidate_account_id = v_target, candidate_score = round(v_score::numeric, 3)
       where id = l.id and candidate_account_id is distinct from v_target;
      v_candidates := v_candidates + 1;
    else
      update public.crm_link set candidate_account_id = null, candidate_score = null
       where id = l.id and candidate_account_id is not null;
    end if;
  end loop;
  return jsonb_build_object('linked', v_linked, 'candidates', v_candidates);
end;
$$;
