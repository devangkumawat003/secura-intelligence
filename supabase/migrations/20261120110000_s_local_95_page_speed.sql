-- S-local-95: page speed (owner, 19 Nov 2026; read-only RPCs and indexes pre-approved for dev).
-- Root cause analysis: list pages read whole views 1,000 rows a request, one request after another, only to count
-- rows or fill a dropdown in TypeScript (Contacts: 3,198 rows in 4 trips, 3.0 s, before the 50 rows shown).
-- These functions return grouped counts only. The rules stay in TypeScript (one definition per rule): the caller
-- passes the ids or CRM systems to leave out and does the final counting.
-- All are stable, security invoker (RLS and the views' own guards apply), no writes, no audit row.

-- 1. v_contact_list's "next event" lateral looked up event_appearance by person through
--    event_appearance_edition_id_person_id_role_key (edition_id first): 3,185 loops, ~225 of ~300 ms per call.
create index if not exists event_appearance_person_idx
  on public.event_appearance (person_id)
  where review_status <> 'undone';

-- 2. Contacts quick-view counts and the Account filter options in one read (was a full read of v_contact_list).
--    groups: one row per (contact_status, tier) with its count; countContactViews (champions/rules/contacts.ts) counts.
--    accounts: distinct (id, name). One jsonb value, because PostgREST caps a set result at max_rows (1,000).
create or replace function public.contact_list_summary(p_country text default null)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  with base as materialized (
    select v.account_id, v.account_name, v.contact_status, v.tier
      from public.v_contact_list v
     where p_country is null or v.country_code = p_country
  )
  select jsonb_build_object(
    'groups', coalesce((
      select jsonb_agg(jsonb_build_object('contact_status', g.contact_status, 'tier', g.tier, 'n', g.n))
        from (select b.contact_status, b.tier, count(*) as n from base b group by 1, 2) g
    ), '[]'::jsonb),
    'accounts', coalesce((
      select jsonb_agg(jsonb_build_object('id', a.account_id, 'name', a.account_name))
        from (select distinct b.account_id, b.account_name from base b) a
    ), '[]'::jsonb)
  );
$$;
revoke execute on function public.contact_list_summary(text) from public, anon;
grant execute on function public.contact_list_summary(text) to authenticated, service_role;
comment on function public.contact_list_summary(text) is
  'S-local-95: Contacts quick-view groups (contact_status, tier, n) and Account options, one read instead of every row.';

-- 3. Leads quick-view counts (MQL / One step away / Candidates / Disqualified): rows per lead_state.
--    p_exclude: the accounts sales owns (withSalesAccountIds, leads/server/board.ts), decided in TypeScript.
--    Rows without an account are counted, as before.
create or replace function public.lead_state_counts(p_country text default null, p_exclude uuid[] default '{}')
returns table (lead_state text, n bigint)
language sql
stable
security invoker
set search_path = ''
as $$
  select v.lead_state, count(*)
    from public.v_lead_board v
   where (p_country is null or v.country_code = p_country)
     and (v.account_id is null or v.account_id <> all (coalesce(p_exclude, '{}'::uuid[])))
   group by 1;
$$;
revoke execute on function public.lead_state_counts(text, uuid[]) from public, anon;
grant execute on function public.lead_state_counts(text, uuid[]) to authenticated, service_role;
comment on function public.lead_state_counts(text, uuid[]) is
  'S-local-95: Leads quick-view counts per lead_state, leaving out the accounts sales owns (passed in).';

-- 4. Reviewed signals per UTC day since p_since (Dashboard chart; the weeks are bucketed in TypeScript, as before).
--    Same window end and CRM filter as the Signals list: agencies linked in a hidden CRM are left out.
create or replace function public.signals_by_day(p_country text default null, p_since timestamptz default now() - interval '12 weeks', p_hidden_crm text[] default '{}')
returns table (day date, n bigint)
language sql
stable
security invoker
set search_path = ''
as $$
  select (s.occurred_at at time zone 'UTC')::date, count(*)
    from public.v_signal s
   where s.reviewed
     and s.occurred_at >= p_since
     and s.occurred_at <= now() + interval '1 day'
     and (p_country is null or s.country_code = p_country)
     and (
       s.account_id is null
       or coalesce(cardinality(p_hidden_crm), 0) = 0
       or not exists (select 1 from public.v_account_crm c where c.account_id = s.account_id and c.systems && p_hidden_crm)
     )
   group by 1;
$$;
revoke execute on function public.signals_by_day(text, timestamptz, text[]) from public, anon;
grant execute on function public.signals_by_day(text, timestamptz, text[]) to authenticated, service_role;
comment on function public.signals_by_day(text, timestamptz, text[]) is
  'S-local-95: reviewed signals per UTC day for the Dashboard chart, leaving out agencies in hidden CRMs.';
