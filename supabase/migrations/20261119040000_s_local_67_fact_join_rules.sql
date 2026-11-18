-- S-local-67: rule 9.4 v3, when a proof joins a fact, and one group per AI fact (remediation plan Phase 3 item 1,
-- owner-approved 18 Nov 2026 with the Phase 3 plan). Rule fixes only: no existing fact is changed.
--
-- * rule_version 'claim_key' v1: undatedJoinMonths (12). An undated proof joins only an undated fact with the same
--   value whose proof pages were seen within this many months (claims/rules/fact-join.ts, read by
--   claims/server/write/steps.ts › loadFactJoinParams).
-- * rekey_ai_answer_groups(p_dry): open AI suggestions that shared one group key by accident get their own:
--   - every ungrouped reader row of a run shared 'ai:<run>:row' → 'ai:<run>:<account or m-mention>:row-<id>';
--   - a key shared by open rows of two or more accounts / pending names → '<key>:<account or m-mention>'.
--   Only status 'proposed' rows; decided rows and facts stay as they are. Each change is audited (actor 'job').
--   Called once below; service role or collector.manage may run it again (rows written by a radar worker that still
--   runs the old reader code).

-- ===========================================================================
-- 1. rule name 'claim_key' (the S-local-61 / S-local-65 pattern)
-- ===========================================================================
do $$
declare
  v_def text;
  v_vals text[];
begin
  select pg_get_constraintdef(oid) into v_def from pg_constraint where conname = 'rule_version_rule_check' and conrelid = 'public.rule_version'::regclass;
  if v_def like '%{%' then
    v_vals := string_to_array(substring(v_def from '\{([^}]*)\}'), ',');
  else
    select array_agg(m[1]) into v_vals from regexp_matches(v_def, '''([a-z_]+)''', 'g') as m;
  end if;
  if v_vals is null or array_length(v_vals, 1) < 10 then
    raise exception 'could not read rule_version_rule_check: %', v_def;
  end if;
  if not ('claim_key' = any (v_vals)) then
    v_vals := array_append(v_vals, 'claim_key'::text);
    execute 'alter table public.rule_version drop constraint rule_version_rule_check';
    execute format('alter table public.rule_version add constraint rule_version_rule_check check (rule = any (%L::text[]))', v_vals);
  end if;
end;
$$;

insert into public.rule_version (rule, program, version, params, reason)
values ('claim_key', 'dfr', 1, jsonb_build_object('undatedJoinMonths', 12),
  'S-local-67, rule 9.4 v3: an undated proof joins only an undated fact with the same value whose proof pages were seen within undatedJoinMonths of the new page; a year-only date never combines; a dock with no site combines only with a dock with no site.');

-- ===========================================================================
-- 2. rekey_ai_answer_groups
-- ===========================================================================
create or replace function public.rekey_ai_answer_groups_run(p_dry boolean)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_ungrouped integer;
  v_shared integer;
  v_reason text := 'S-local-67: one group per AI fact (remediation plan Phase 3 item 1)';
begin
  create temporary table if not exists pg_temp._rekey (id uuid primary key, old_key text, new_key text) on commit drop;
  truncate pg_temp._rekey;

  -- Ungrouped reader rows of one run: each its own group.
  insert into pg_temp._rekey (id, old_key, new_key)
  select r.id, r.group_key,
    regexp_replace(r.group_key, ':row$', '') || ':' || coalesce(r.account_id::text, 'm-' || r.mention_id::text, 'none') || ':row-' || r.id::text
  from public.research_answer r
  where r.status = 'proposed' and r.origin = 'ai' and r.group_key ~ '^ai:[^:]+:row$';
  v_ungrouped := (select count(*) from pg_temp._rekey);

  -- A key shared by open rows of two or more accounts / pending names: the owner joins the key.
  insert into pg_temp._rekey (id, old_key, new_key)
  select r.id, r.group_key, r.group_key || ':' || coalesce(r.account_id::text, 'm-' || r.mention_id::text, 'none')
  from public.research_answer r
  where r.status = 'proposed' and r.group_key is not null and r.group_key !~ ':status:'
    and not exists (select 1 from pg_temp._rekey k where k.id = r.id)
    and r.group_key in (
      select x.group_key from public.research_answer x
      where x.status = 'proposed' and x.group_key is not null
        and not exists (select 1 from pg_temp._rekey k where k.id = x.id)
      group by x.group_key
      having count(distinct coalesce(x.account_id::text, 'm-' || x.mention_id::text, 'none')) > 1);
  v_shared := (select count(*) from pg_temp._rekey) - v_ungrouped;

  if not p_dry then
    update public.research_answer r set group_key = k.new_key from pg_temp._rekey k where k.id = r.id;
    insert into public.audit_log (entity_table, entity_id, field, old_value, new_value, actor_source, reason)
    select 'research_answer', k.id, 'group_key', to_jsonb(k.old_key), to_jsonb(k.new_key), 'job', v_reason from pg_temp._rekey k;
  end if;
  return jsonb_build_object('dry', p_dry, 'ungrouped', v_ungrouped, 'shared_across_accounts', v_shared);
end;
$$;
comment on function public.rekey_ai_answer_groups_run(boolean) is 'S-local-67: internal body of rekey_ai_answer_groups; not callable by clients.';
revoke all on function public.rekey_ai_answer_groups_run(boolean) from public, anon, authenticated;

create or replace function public.rekey_ai_answer_groups(p_dry boolean default true)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_service_role() then
    perform public.require_permission('collector.manage');
  end if;
  return public.rekey_ai_answer_groups_run(p_dry);
end;
$$;
comment on function public.rekey_ai_answer_groups(boolean) is 'S-local-67: gives open AI suggestions that shared a group key by accident their own key (dry run by default). Service role or collector.manage; audited.';
revoke all on function public.rekey_ai_answer_groups(boolean) from public, anon;
grant execute on function public.rekey_ai_answer_groups(boolean) to authenticated, service_role;

-- ===========================================================================
-- 3. Run it once for the open rows on the database now
-- ===========================================================================
do $$
declare v jsonb;
begin
  v := public.rekey_ai_answer_groups_run(false);
  raise notice 'S-local-67 rekey: %', v;
end;
$$;
