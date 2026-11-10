-- P12 — RLS sweep (S-local-24, approved 2 Nov 2026). NFR-9, PRD § 18 ("RLS policy
-- tests pass"). Before this, the RLS tests listed tables by hand, so a new table
-- could ship without RLS unnoticed. rls_report() lists every table and view in
-- `public` with: row level security on?, the roles its policies apply to, and
-- whether anon holds any privilege on it. Service role only (it reads the catalog).

create or replace function public.rls_report()
returns table (relname text, relkind text, rls_enabled boolean, policy_roles text[], anon_privileges text[])
language sql
stable
security definer
set search_path = ''
as $$
  select c.relname::text,
         case c.relkind when 'r' then 'table' when 'v' then 'view' when 'm' then 'materialized view' when 'p' then 'table' end,
         c.relrowsecurity,
         coalesce((select array_agg(distinct r) from pg_catalog.pg_policies p, unnest(p.roles) r where p.schemaname = 'public' and p.tablename = c.relname), '{}'),
         coalesce((select array_agg(g.privilege_type::text order by g.privilege_type::text) from information_schema.role_table_grants g
                    where g.table_schema = 'public' and g.table_name = c.relname and g.grantee = 'anon'), '{}')
  from pg_catalog.pg_class c
  join pg_catalog.pg_namespace n on n.oid = c.relnamespace
  where n.nspname = 'public' and c.relkind in ('r', 'v', 'm', 'p')
  order by c.relname;
$$;
revoke execute on function public.rls_report() from public, anon, authenticated;
grant execute on function public.rls_report() to service_role;
