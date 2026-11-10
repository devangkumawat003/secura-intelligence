-- add_source_item raises for a Never website, which rolls back its hit count.
-- The app calls this right after that refusal so "times it came back" is true
-- (owner decision 6: a Never thing is dropped and only counted).
create or replace function public.count_refused_website(p_url text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_block uuid;
  v_strength text;
begin
  perform public.require_permission('evidence.write');
  select fb.block_id, fb.strength into v_block, v_strength from public.find_website_block(p_url) fb;
  if v_strength = 'never' then
    perform public.block_hit_count(v_block);
  end if;
end;
$$;
revoke execute on function public.count_refused_website(text) from public, anon;
grant execute on function public.count_refused_website(text) to authenticated, service_role;
