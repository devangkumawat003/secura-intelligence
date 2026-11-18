-- S-local-50: replace the chunks of many entities in one call (one round trip per indexer batch instead of 100).
-- p_items: [{ "entity_kind": "...", "entity_id": "...", "chunks": [...] }]. Service role only.
create or replace function public.search_chunk_replace_many(p_items jsonb)
returns integer
language plpgsql
security definer
set search_path = ''
set statement_timeout = '120s'
as $$
declare
  n integer := 0;
  it jsonb;
begin
  if not public.is_service_role() then
    raise exception 'search_chunk_replace_many is for the indexer job only' using errcode = '42501';
  end if;
  for it in select * from jsonb_array_elements(coalesce(p_items, '[]'::jsonb)) loop
    n := n + public.search_chunk_replace(it ->> 'entity_kind', (it ->> 'entity_id')::uuid, coalesce(it -> 'chunks', '[]'::jsonb));
  end loop;
  return n;
end;
$$;
revoke execute on function public.search_chunk_replace_many(jsonb) from public, anon, authenticated;
grant execute on function public.search_chunk_replace_many(jsonb) to service_role;

notify pgrst, 'reload schema';
