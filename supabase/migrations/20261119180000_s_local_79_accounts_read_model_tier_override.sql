-- S-local-79 (19 Nov 2026, remediation plan Phase 5 items 1 and 2; pre-approved by the owner with the plan).
--
-- Item 1: All accounts and the Dashboard load from the precomputed account list.
--   * The precomputed profile (private.mv_dfr_account_profile, S-local-49) gains has_dock: the account has its own
--     live dock_deployment fact (not archived, sources not in disagreement; S-local-30: a parent's dock never counts).
--     Accounts › With a dock filters on it instead of an id list read from claim first.
--   * account_view_counts(p_country, p_exclude_kinds, p_hidden_crm) counts the five quick views in one read of the
--     precomputed list, with the same filters as the list itself (accounts/server/queries.ts applyListFilters).
--
-- Item 2: Set by hand for the tier (rule 9.7 v2, "a person always wins").
--   * set_account_tier(p_account_id, p_tier, p_reason) writes account_dfr_profile.fit_override (1–3, or null to use
--     the computed tier again). Approver/admin only (confidence.override: the permission that already lets a person
--     override a computed label), never the Auto-accept user, reason required, audited (field fit_override).
--     save_account_score never touches fit_override, and every reader takes coalesce(fit_override, tier).
--   * tier_set_by_hand(p_account_id): who set it, when and why (the newest fit_override audit row), readable by
--     anyone who can read accounts, so the screen says "Set by hand by X on date" to members too.

set statement_timeout = '10min';

-- 1a. has_dock on the live profile, then rebuild the precomputed copy (its columns are fixed when it is created).
create or replace view public.v_dfr_account_profile_live with (security_invoker = true) as
  select b.*, p.fit_score, p.intent_score,
         exists (
           select 1 from public.claim c
            where c.subject_account_id = b.account_id
              and c.claim_type = 'dock_deployment'
              and c.status <> 'archived'
              and c.confidence <> 'sources_disagree'
         ) as has_dock
    from public.v_dfr_account_profile_base b
    left join public.account_dfr_profile p on p.account_id = b.account_id;
revoke all on public.v_dfr_account_profile_live from anon;
grant select on public.v_dfr_account_profile_live to authenticated, service_role;

-- The refresh job takes this lock; hold it so no refresh runs against a half-built copy.
select pg_advisory_xact_lock(hashtext('job:account_profile'));

drop view public.v_dfr_account_profile;
drop materialized view private.mv_dfr_account_profile;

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

-- 1b. The five quick-view counts in one read. The caller passes the partner kinds (left out of the list) and the
-- CRM systems hidden by default (left out except in the In FlytForce view, which asks for that CRM).
create or replace function public.account_view_counts(
  p_country text default null,
  p_exclude_kinds text[] default '{}',
  p_hidden_crm text[] default '{}'
)
returns table (dock bigint, flytforce bigint, tier1 bigint, tier2 bigint, all_accounts bigint)
language sql
stable
security invoker
set search_path = ''
as $$
  with base as (
    select v.has_dock, v.tier, v.crm_systems,
           (v.crm_systems is null or not (v.crm_systems && coalesce(p_hidden_crm, '{}'::text[]))) as shown
      from public.v_dfr_account_profile v
     where (p_country is null or v.country_code = p_country)
       and v.kind <> all (coalesce(p_exclude_kinds, '{}'::text[]))
       and (v.block_strength is null or v.block_strength <> 'never')
  )
  select count(*) filter (where shown and has_dock),
         count(*) filter (where crm_systems @> array['flytforce']::text[]),
         count(*) filter (where shown and tier = 1),
         count(*) filter (where shown and tier = 2),
         count(*) filter (where shown)
    from base;
$$;
revoke execute on function public.account_view_counts(text, text[], text[]) from public, anon;
grant execute on function public.account_view_counts(text, text[], text[]) to authenticated, service_role;
comment on function public.account_view_counts(text, text[], text[]) is
  'S-local-79: Accounts quick-view counts (With a dock, In FlytForce, Tier 1, Tier 2, All) from the precomputed list.';

-- 2a. Set the tier by hand (or go back to the computed tier with null).
create or replace function public.set_account_tier(p_account_id uuid, p_tier smallint, p_reason text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_old smallint;
  v_tier smallint;
begin
  perform public.require_permission('confidence.override');
  if public.is_auto_accept_user() then
    raise exception 'Only a person can set the tier by hand' using errcode = '42501';
  end if;
  if p_tier is not null and p_tier not between 1 and 3 then
    raise exception 'The tier is 1, 2 or 3' using errcode = '22023';
  end if;
  if p_reason is null or length(btrim(p_reason)) < 3 then
    raise exception 'Give a reason' using errcode = '22023', hint = 'reason';
  end if;
  select fit_override into v_old from public.account_dfr_profile where account_id = p_account_id for update;
  if not found then
    raise exception 'Set the agency type to score this agency' using errcode = 'P0001', hint = 'no_profile';
  end if;
  if v_old is not distinct from p_tier then
    select coalesce(fit_override, tier) into v_tier from public.account_dfr_profile where account_id = p_account_id;
    return jsonb_build_object('tier', v_tier, 'changed', false);
  end if;
  update public.account_dfr_profile set fit_override = p_tier where account_id = p_account_id
  returning coalesce(fit_override, tier) into v_tier;
  perform public.write_audit('account_dfr_profile', p_account_id, 'fit_override', to_jsonb(v_old), to_jsonb(p_tier),
    'ui', btrim(p_reason), null);
  return jsonb_build_object('tier', v_tier, 'changed', true);
end;
$$;
revoke execute on function public.set_account_tier(uuid, smallint, text) from public, anon;
grant execute on function public.set_account_tier(uuid, smallint, text) to authenticated;
comment on function public.set_account_tier(uuid, smallint, text) is
  'S-local-79: a person sets the tier by hand (fit_override 1–3) or clears it (null); confidence.override, reason, audited. Scoring never changes it.';

-- 2b. Who set it, when and why (newest fit_override audit row while an override is in force).
create or replace function public.tier_set_by_hand(p_account_id uuid)
returns table (tier smallint, by_name text, at timestamptz, reason text)
language sql
stable
security definer
set search_path = ''
as $$
  select p.fit_override, coalesce(u.display_name, u.email), l.at, l.reason
    from public.account_dfr_profile p
    left join lateral (
      select a.actor_user_id, a.at, a.reason from public.audit_log a
       where a.entity_table = 'account_dfr_profile' and a.entity_id = p.account_id and a.field = 'fit_override'
       order by a.at desc limit 1
    ) l on true
    left join public.app_user u on u.id = l.actor_user_id
   where p.account_id = p_account_id
     and p.fit_override is not null
     and (select public.authorize('evidence.write'));
$$;
revoke execute on function public.tier_set_by_hand(uuid) from public, anon;
grant execute on function public.tier_set_by_hand(uuid) to authenticated;
comment on function public.tier_set_by_hand(uuid) is
  'S-local-79: the hand-set tier with who set it, when and the reason (from audit_log), for "Set by hand by X on date".';
