-- S-local-106 (owner, 20 Nov 2026): event DFR / SSP tags come from the accounts present.
-- "the accounts we have currently are all DFR accounts, the security [firms] will be SSP; the tagging will be based
-- on if those accounts are present there, then only the SSP and DFR tagging will be added to an event, otherwise no
-- tagging." Owner's answers: a tag set by hand still wins; an account at any edition tags the whole series; rows
-- pending review count (the tag matches the Accounts attending list).
--
-- 1. event_series.segments becomes nullable with no default: null = follow the accounts, an array = set by hand
--    (an empty array = set by hand to no tag). Every row today is '{}' and none was set by hand (one audited change
--    was cleared back to empty), so '{}' → null.
-- 2. reset_series_segments(p_series_id): clears the hand setting (back to the accounts). Same permission
--    (evidence.write) and audit as set_series_segments, which keeps setting by hand.
-- 3. v_event_series_segments: per series, the segments from the accounts in v_event_accounts (current employers of
--    speakers and attendees, exhibitors; partners and undone rows left out; pending rows count), whether a person
--    set them by hand, and the effective value. TS twin: src/modules/events/rules/segments.ts.

-- ===========================================================================
-- 1. segments: null = follow the accounts
-- ===========================================================================
alter table public.event_series alter column segments drop default;
alter table public.event_series alter column segments drop not null;
update public.event_series set segments = null where segments = '{}';
comment on column public.event_series.segments is 'S-local-60 / S-local-106: DFR and/or SSP set by hand (an empty array = set by hand to no tag). Null = follow the accounts present (v_event_series_segments). Set with set_series_segments.';

-- ===========================================================================
-- 2. reset_series_segments: back to the accounts present (set_series_segments keeps setting by hand)
-- ===========================================================================
create or replace function public.reset_series_segments(p_series_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_old jsonb;
begin
  perform public.require_permission('evidence.write');
  select jsonb_build_object('segments', segments) into v_old from public.event_series where id = p_series_id for update;
  if v_old is null then
    raise exception 'event not found' using errcode = 'P0002';
  end if;
  update public.event_series set segments = null, updated_at = now() where id = p_series_id;
  perform public.write_audit('event_series', p_series_id, 'segments', v_old, jsonb_build_object('segments', null::text[]), 'ui', 'reset to the accounts present', null);
end;
$$;
revoke execute on function public.reset_series_segments(uuid) from public, anon;
grant execute on function public.reset_series_segments(uuid) to authenticated, service_role;

-- ===========================================================================
-- 3. v_event_series_segments
-- ===========================================================================
create or replace view public.v_event_series_segments with (security_invoker = true) as
with present as (
  select distinct ea.series_id,
    case
      when a.kind = 'enterprise'
        or prof.agency_type in ('security_guarding', 'security_monitoring', 'security_integrator', 'drone_security_operator',
                                'aviation_security', 'close_protection', 'fire_and_security') then 'ssp'
      when a.kind in ('agency', 'parent_body') then 'dfr'
    end as segment
  from public.v_event_accounts ea
  join public.account a on a.id = ea.account_id
  left join public.account_dfr_profile prof on prof.account_id = a.id
),
auto as (
  select series_id, array_agg(segment order by segment) as from_accounts
  from present
  where segment is not null
  group by series_id
)
select s.id as series_id,
  coalesce(auto.from_accounts, '{}'::text[]) as from_accounts,
  s.segments is not null as set_by_hand,
  coalesce(s.segments, auto.from_accounts, '{}'::text[]) as segments
from public.event_series s
left join auto on auto.series_id = s.id;
comment on view public.v_event_series_segments is 'S-local-106: DFR when a public-safety account is present at any edition, SSP when a private security company is; set by hand wins (event_series.segments not null). TS twin: events/rules/segments.ts.';
revoke all on public.v_event_series_segments from public, anon;
grant select on public.v_event_series_segments to authenticated, service_role;
