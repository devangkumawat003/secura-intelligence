-- refresh_warm_paths v2: the ON CONFLICT target spells the zero uuid as a
-- literal. With a plpgsql variable, Postgres's generic plan (after five calls
-- on one connection) no longer matched the warm_path_unique index expression
-- and raised "no unique or exclusion constraint matching the ON CONFLICT
-- specification". Body otherwise unchanged from 20261030190000.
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
    on conflict (target_account_id,
                 coalesce(target_person_id, '00000000-0000-0000-0000-000000000000'::uuid),
                 coalesce(connector_account_id, '00000000-0000-0000-0000-000000000000'::uuid),
                 coalesce(connector_person_id, '00000000-0000-0000-0000-000000000000'::uuid),
                 link_type)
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
