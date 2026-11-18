-- S-local-49 (approved by the owner 18 Nov 2026; drafted 12 Nov as 20261112150000, which is now an empty step).
-- Moved here so it runs after S-local-56 (fit_score / intent_score) and the precomputed profile includes them.
-- S-local-49 (12 Nov 2026): precompute v_dfr_account_profile, the same pattern as S-local-48.
-- The Accounts list is paged (100 rows) but still timed out: sorting and counting a page builds the profile for all
-- ~12,600 accounts (1–1.6 s quiet, past the 8 s timeout under load). The profile sits under Accounts, Leads,
-- the Dashboard and the Signals drawer.
--
-- * The view is renamed v_dfr_account_profile_live (views built on it, v_tender_list / v_waiver_list /
--   v_stale_records / v_signal_live, keep reading it live: dependencies are by id).
-- * private.mv_dfr_account_profile holds the rows; v_dfr_account_profile reads it behind the same check as every table.
-- * refresh_read_model() rebuilds it first; refresh_account_profile() rebuilds only it (about 1 s) and is called by
--   the actions where a person sets a profile value by hand, so "a person always wins" shows on the next screen.
-- * Two grouped reads replace load-everything loops: account_countries() (Scope menu) and
--   agency_type_counts(country) (Markets).
-- Logic changes edit v_dfr_account_profile_base (or _live for added columns), then `select public.refresh_read_model(true)`.

set statement_timeout = '10min';

-- 18 Nov 2026: the live logic keeps its body as v_dfr_account_profile_base (views built on it, v_tender_list /
-- v_waiver_list / v_stale_records / v_signal_live, follow the rename by id and keep reading it live).
-- v_dfr_account_profile_live adds Fit and Intent (S-local-56) so the precomputed copy carries them: the copy takes the
-- live view's columns once, when it is created.
alter view public.v_dfr_account_profile rename to v_dfr_account_profile_base;
revoke all on public.v_dfr_account_profile_base from anon;

create view public.v_dfr_account_profile_live with (security_invoker = true) as
  select b.*, p.fit_score, p.intent_score
    from public.v_dfr_account_profile_base b
    left join public.account_dfr_profile p on p.account_id = b.account_id;
revoke all on public.v_dfr_account_profile_live from anon;
grant select on public.v_dfr_account_profile_live to authenticated, service_role;

create materialized view private.mv_dfr_account_profile as
  select * from public.v_dfr_account_profile_live
with no data;
create unique index mv_dfr_account_profile_id on private.mv_dfr_account_profile (account_id);
create index mv_dfr_account_profile_tier on private.mv_dfr_account_profile (tier);
create index mv_dfr_account_profile_country on private.mv_dfr_account_profile (country_code);
create index mv_dfr_account_profile_parent on private.mv_dfr_account_profile (parent_account_id);
create index mv_dfr_account_profile_name on private.mv_dfr_account_profile (canonical_name);
create index mv_dfr_account_profile_created on private.mv_dfr_account_profile (created_at desc);
revoke all on private.mv_dfr_account_profile from public, anon;
grant select on private.mv_dfr_account_profile to authenticated, service_role;

-- The old name, every column in the old order, gated like the source tables.
do $$
declare
  cols text;
begin
  select string_agg(format('m.%I', a.attname), ', ' order by a.attnum) into cols
    from pg_attribute a
   where a.attrelid = 'public.v_dfr_account_profile_live'::regclass and a.attnum > 0 and not a.attisdropped;
  execute format(
    'create view public.v_dfr_account_profile with (security_invoker = true) as select %s from private.mv_dfr_account_profile m '
    'where (select public.authorize(''evidence.write'')) or (select public.is_service_role())', cols);
end;
$$;
revoke all on public.v_dfr_account_profile from anon;
grant select on public.v_dfr_account_profile to authenticated, service_role;

refresh materialized view private.mv_dfr_account_profile;

-- Only the profile (about 1 s): called by the actions where a person sets a profile value by hand.
create or replace function public.refresh_account_profile()
returns text
language plpgsql
security definer
set search_path = ''
set statement_timeout = '120s'
as $$
begin
  if session_user not in ('postgres', 'supabase_admin')
     and not public.is_service_role()
     and not public.authorize('evidence.write') then
    raise exception 'Not allowed: evidence.write' using errcode = '42501';
  end if;
  if exists (select 1 from public.job_switch s where s.job = 'read_model' and not s.enabled) then
    return 'disabled';
  end if;
  perform pg_advisory_xact_lock(hashtext('job:account_profile'));
  refresh materialized view concurrently private.mv_dfr_account_profile;
  return 'refreshed';
end;
$$;
revoke execute on function public.refresh_account_profile() from public, anon;
grant execute on function public.refresh_account_profile() to authenticated, service_role;

-- refresh_read_model(): the profile first.
do $$
declare
  d text := pg_get_functiondef('public.refresh_read_model(boolean)'::regprocedure);
begin
  d := replace(d,
    'refresh materialized view concurrently private.mv_account_timeline;',
    'perform pg_advisory_xact_lock(hashtext(''job:account_profile''));
    refresh materialized view concurrently private.mv_dfr_account_profile;
    refresh materialized view concurrently private.mv_account_timeline;');
  if position('mv_dfr_account_profile' in d) = 0 then
    raise exception 'refresh_read_model: refresh line not found';
  end if;
  execute d;
end;
$$;

-- Scope menu: countries that have a live account (was 13 pages of account rows).
create or replace function public.account_countries()
returns setof text
language sql
stable
security invoker
set search_path = ''
as $$
  select distinct upper(a.country_code) from public.account a
   where a.merged_into_id is null and a.country_code is not null
   order by 1;
$$;
revoke execute on function public.account_countries() from public, anon;
grant execute on function public.account_countries() to authenticated, service_role;

-- Markets: accounts per agency type in one country (was paging every profile row of the country).
create or replace function public.agency_type_counts(p_country text)
returns table (agency_type text, accounts bigint)
language sql
stable
security invoker
set search_path = ''
as $$
  select coalesce(p.agency_type, 'unknown') as agency_type, count(*) as accounts
    from public.account_dfr_profile p
    join public.account a on a.id = p.account_id
   where a.country_code = upper(p_country) and a.merged_into_id is null
   group by 1;
$$;
revoke execute on function public.agency_type_counts(text) from public, anon;
grant execute on function public.agency_type_counts(text) to authenticated, service_role;
