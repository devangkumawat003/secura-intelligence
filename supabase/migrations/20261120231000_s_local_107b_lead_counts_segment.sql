-- S-local-107b: the Leads quick-view counts take the DFR / SSP segment too (owner, 20 Nov 2026: All | DFR | SSP on
-- every page). Same body as S-local-95's lead_state_counts plus p_segment (null = All).
drop function if exists public.lead_state_counts(text, uuid[]);
create or replace function public.lead_state_counts(p_country text default null, p_exclude uuid[] default '{}', p_segment text default null)
returns table (lead_state text, n bigint)
language sql
stable
security invoker
set search_path = ''
as $$
  select v.lead_state, count(*)
    from public.v_lead_board v
   where (p_country is null or v.country_code = p_country)
     and (p_segment is null or v.segment = p_segment)
     and (v.account_id is null or v.account_id <> all (coalesce(p_exclude, '{}'::uuid[])))
   group by 1;
$$;
revoke execute on function public.lead_state_counts(text, uuid[], text) from public, anon;
grant execute on function public.lead_state_counts(text, uuid[], text) to authenticated, service_role;
comment on function public.lead_state_counts(text, uuid[], text) is
  'S-local-95 + S-local-107b: Leads quick-view counts per lead_state, leaving out the accounts sales owns (passed in); p_segment dfr | ssp | null (All).';
