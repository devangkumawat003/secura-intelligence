-- S-local-98 (19 Nov 2026, remediation, pre-approved): search_chunks() fast again (owner decision 22, S-local-50).
--
-- The Researcher's search_database timed out ("canceling statement due to statement timeout", 8 s for authenticated)
-- on "Gdańsk Regional State Fire Service HQ" with kinds person/account/page. EXPLAIN ANALYZE on dev (126,141 chunks,
-- 85,029 of them pages): 10.3-11.6 s. The filters lived in a `candidates` CTE that both branches read, so Postgres
-- materialised it: a sequential scan of every chunk, ~100,000 rows (with their toasted tsvectors) written to temp,
-- then `tsv @@ query` tested row by row. The GIN index on tsv and the HNSW index on embedding were never used.
--
-- Now (same signature, same columns, same RRF scoring, still security invoker so RLS applies):
-- 1. Dynamic SQL with only the filters that are set (`c.tsv @@ q` + country / account / kinds / statuses), so the
--    planner uses the GIN index (bitmap scan) and the account / country indexes, with a plan for these values.
-- 2. Keyword branch: rank at most 5,000 matching chunks (`ts_rank_cd` reads each tsvector; "drone" alone matches
--    12,239 chunks). Measured: Gdańsk query 20 ms; "drone" 22-51 ms pooled vs 126-138 ms warm / 5.3 s cold unpooled.
-- 3. Meaning branch: HNSW only for wide searches (no country, no account, kinds unset or including pages). With a
--    narrow filter, HNSW post-filtering found 0 of 40 nearest neighbours for kinds = person (ef_search 40), and
--    pgvector's iterative scan took 7.7-8.2 s, so a narrow search sorts the exact distance over the filtered rows
--    instead (16k account + person chunks: 192-404 ms warm). `+ 0` on the distance keeps the planner off the index.

create or replace function public.search_chunks(
  p_query text,
  p_embedding extensions.vector(1024) default null,
  p_filters jsonb default '{}'::jsonb,
  p_k integer default 10,
  p_full_text_weight double precision default 1,
  p_semantic_weight double precision default 1,
  p_rrf_k integer default 50
)
returns table (
  id uuid, entity_kind text, entity_id uuid, chunk_no integer, account_id uuid, country text, language text,
  title text, text text, status text, published_on date, source_item_id uuid, score double precision
)
language plpgsql
stable
security invoker
set search_path = ''
as $$
declare
  v_q tsquery := websearch_to_tsquery('simple', public.f_unaccent(lower(coalesce(p_query, ''))));
  v_country text := nullif(p_filters ->> 'country', '');
  v_account uuid := nullif(p_filters ->> 'account_id', '')::uuid;
  v_kinds text[] := case when jsonb_typeof(p_filters -> 'kinds') = 'array'
                         then array(select jsonb_array_elements_text(p_filters -> 'kinds')) end;
  v_statuses text[] := case when jsonb_typeof(p_filters -> 'statuses') = 'array'
                            then array(select jsonb_array_elements_text(p_filters -> 'statuses')) end;
  v_k integer := least(greatest(coalesce(p_k, 10), 1), 50);
  -- Most matching chunks the keyword branch ranks (rule 2 above).
  v_pool constant integer := 5000;
  v_where text := '';
  v_order text;
begin
  if v_country is not null then v_where := v_where || ' and c.country = $1'; end if;
  if v_account is not null then v_where := v_where || ' and c.account_id = $2'; end if;
  if v_kinds is not null and cardinality(v_kinds) > 0 then v_where := v_where || ' and c.entity_kind = any ($3)'; end if;
  if v_statuses is not null and cardinality(v_statuses) > 0 then v_where := v_where || ' and c.status = any ($4)'; end if;

  -- Rule 3: the HNSW index for wide searches, the exact distance for narrow ones.
  v_order := case
    when v_country is null and v_account is null
         and (v_kinds is null or cardinality(v_kinds) = 0 or 'page' = any (v_kinds))
      then 'c.embedding operator(extensions.<=>) $6'
    else '(c.embedding operator(extensions.<=>) $6) + 0'
  end;

  return query execute format($sql$
    with full_text as (
      select m.id, row_number() over (order by ts_rank_cd(m.tsv, $5) desc) as rank_ix
        from (select c.id, c.tsv from public.search_chunk c
               where c.tsv @@ $5 %1$s
               limit $8) m
       order by rank_ix
       limit $7 * 4
    ),
    semantic as (
      select n.id, row_number() over (order by n.dist) as rank_ix
        from (select c.id, c.embedding operator(extensions.<=>) $6 as dist
                from public.search_chunk c
               where $6 is not null and c.embedding is not null %1$s
               order by %2$s
               limit $7 * 4) n
    ),
    fused as (
      select coalesce(f.id, s.id) as id,
             (coalesce(1.0 / ($9 + f.rank_ix), 0.0) * $10
            + coalesce(1.0 / ($9 + s.rank_ix), 0.0) * $11)::double precision as score
        from full_text f full outer join semantic s on f.id = s.id
    )
    select c.id, c.entity_kind, c.entity_id, c.chunk_no, c.account_id, c.country, c.language, c.title, c.text,
           c.status, c.published_on, c.source_item_id, fused.score
      from fused join public.search_chunk c on c.id = fused.id
     order by fused.score desc
     limit $7
  $sql$, v_where, v_order)
  using v_country, v_account, v_kinds, v_statuses, v_q, p_embedding, v_k, v_pool,
        coalesce(p_rrf_k, 50), coalesce(p_full_text_weight, 1), coalesce(p_semantic_weight, 1);
end;
$$;

comment on function public.search_chunks(text, extensions.vector, jsonb, integer, double precision, double precision, integer) is
  'S-local-50 hybrid search (RRF), S-local-98: dynamic filters so the GIN / HNSW indexes are used; keyword ranking pooled at 5,000; exact distance for narrow filters.';

revoke execute on function public.search_chunks(text, extensions.vector, jsonb, integer, double precision, double precision, integer) from public, anon;
grant execute on function public.search_chunks(text, extensions.vector, jsonb, integer, double precision, double precision, integer) to authenticated, service_role;
