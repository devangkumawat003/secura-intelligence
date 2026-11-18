-- S-local-50 fix (12 Nov 2026): search_chunk_replace stored no vector when the indexer sent pgvector's text form
-- ("[0.1,0.2,…]", a JSON string) instead of a JSON array; embed_model was set anyway. Accept both forms, and set
-- embed_model only when a vector is stored. Existing chunks with a model but no vector are cleared for re-embedding.
create or replace function public.search_chunk_replace(p_entity_kind text, p_entity_id uuid, p_chunks jsonb)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  n integer := 0;
  c jsonb;
  v extensions.vector;
begin
  if not public.is_service_role() then
    raise exception 'search_chunk_replace is for the indexer job only' using errcode = '42501';
  end if;
  delete from public.search_chunk where entity_kind = p_entity_kind and entity_id = p_entity_id;
  for c in select * from jsonb_array_elements(coalesce(p_chunks, '[]'::jsonb)) loop
    v := case when jsonb_typeof(c -> 'embedding') in ('string', 'array') then (c ->> 'embedding')::extensions.vector else null end;
    insert into public.search_chunk (entity_kind, entity_id, chunk_no, account_id, country, language, title, text,
                                     embedding, embed_model, content_hash, status, published_on, source_item_id)
    values (p_entity_kind, p_entity_id, n, nullif(c ->> 'account_id', '')::uuid, nullif(c ->> 'country', ''),
            nullif(c ->> 'language', ''), nullif(c ->> 'title', ''), c ->> 'text',
            v, case when v is null then null else nullif(c ->> 'embed_model', '') end,
            c ->> 'content_hash', nullif(c ->> 'status', ''),
            nullif(c ->> 'published_on', '')::date, nullif(c ->> 'source_item_id', '')::uuid);
    n := n + 1;
  end loop;
  return n;
end;
$$;

update public.search_chunk set embed_model = null where embedding is null and embed_model is not null;

notify pgrst, 'reload schema';
