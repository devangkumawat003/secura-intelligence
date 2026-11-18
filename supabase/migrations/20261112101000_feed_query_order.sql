-- Owner decision 20 (12 Nov 2026): the radar runs only the first N of an account's template searches (its priority
-- band, rule_version 'radar'), so the order a template was written in must survive. Rows inserted in one call shared
-- now() as created_at, which lost the order. Same function, each row stamped with clock_timestamp().
create or replace function public.set_feed_queries(p_feed_id uuid, p_queries jsonb, p_origin text default 'template')
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  q jsonb;
  n integer := 0;
  v_query text;
begin
  if p_origin = 'manual' then
    perform public.require_permission('evidence.write');
  elsif not public.is_service_role() then
    perform public.require_permission('collector.manage');
  end if;
  if not exists (select 1 from public.feed where id = p_feed_id) then
    raise exception 'feed not found' using errcode = 'P0002';
  end if;
  if p_origin = 'manual' then
    update public.feed_query set retired_at = now() where feed_id = p_feed_id and retired_at is null;
  else
    update public.feed_query set retired_at = now()
     where feed_id = p_feed_id and retired_at is null and origin = 'template' and not locked
       and query not in (select x ->> 'query' from jsonb_array_elements(p_queries) x);
  end if;
  for q in select * from jsonb_array_elements(p_queries) loop
    v_query := trim(q ->> 'query');
    if coalesce(v_query, '') = '' then continue; end if;
    if p_origin = 'template' and exists (select 1 from public.feed_query fq where fq.feed_id = p_feed_id and fq.retired_at is null and fq.query = v_query) then
      continue;
    end if;
    insert into public.feed_query (feed_id, query, language, country, origin, locked, created_by, created_at)
    values (p_feed_id, v_query, q ->> 'language', upper(q ->> 'country'), p_origin, p_origin = 'manual', (select auth.uid()), clock_timestamp());
    n := n + 1;
  end loop;
  perform public.write_audit('feed', p_feed_id, 'queries', null, jsonb_build_object('origin', p_origin, 'added', n),
    case when public.is_service_role() then 'job' else 'ui' end, null, null);
  return n;
end;
$$;
