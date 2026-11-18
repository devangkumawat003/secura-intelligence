-- S-local-50: the indexer saves its cursor through an RPC (writes only through RPC functions), service role only.
create or replace function public.search_index_set_cursor(p_entity_kind text, p_cursor_at timestamptz, p_rows integer)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_service_role() then
    raise exception 'search_index_set_cursor is for the indexer job only' using errcode = '42501';
  end if;
  insert into public.search_index_state (entity_kind, cursor_at, rows_indexed, updated_at)
  values (p_entity_kind, p_cursor_at, coalesce(p_rows, 0), now())
  on conflict (entity_kind) do update
    set cursor_at = excluded.cursor_at,
        rows_indexed = public.search_index_state.rows_indexed + excluded.rows_indexed,
        updated_at = now();
end;
$$;
revoke execute on function public.search_index_set_cursor(text, timestamptz, integer) from public, anon, authenticated;
grant execute on function public.search_index_set_cursor(text, timestamptz, integer) to service_role;

notify pgrst, 'reload schema';
