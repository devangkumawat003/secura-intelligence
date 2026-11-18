-- Owner decision 20 (12 Nov 2026): the radar. Every account is searched on a set schedule by the radar worker
-- (scripts/radar/worker.ts), so this replaces FR-SRC-7's "a person switches account watches on in batches".
-- The off switches stay: all feeds, each lane, firecrawl, each feed. Data only; no table or column changes.

-- 0. 'radar' joins the rule names (same pattern as S-local-35).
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
  if not ('radar' = any (v_vals)) then
    v_vals := array_append(v_vals, 'radar'::text);
    execute 'alter table public.rule_version drop constraint rule_version_rule_check';
    execute format('alter table public.rule_version add constraint rule_version_rule_check check (rule = any (%L::text[]))', v_vals);
  end if;
end;
$$;

-- 1. The radar's schedule (collectors/rules/radar.ts › radarParamsSchema). Owner's answers of 12 Nov 2026:
--    Tier 1–2, leads and Verified DJI docks every day, Tier 3 every 7 days, not scored every 14.
update public.rule_version set valid_to = now()
 where rule = 'radar' and program = 'dfr' and valid_to is null;
insert into public.rule_version (rule, program, version, params, reason)
select 'radar', 'dfr', coalesce(max(version), 0) + 1,
       jsonb_build_object(
         'cadenceDays', jsonb_build_object('priority', 1, 'tier3', 7, 'other', 14),
         'queryLimit', jsonb_build_object('priority', null, 'tier3', 6, 'other', 3),
         'countryCadenceDays', 1,
         'googleGapMs', 1500,
         'firecrawlPerMinute', 30,
         'webResults', 5),
       'Owner decision 20: the radar searches every account on a set schedule'
  from public.rule_version where rule = 'radar' and program = 'dfr';

-- 2. Account watches run (they were created switched off for batch switch-on).
with changed as (
  update public.feed set enabled = true
   where kind = 'account_watch' and not enabled
  returning id
)
insert into public.audit_log (entity_table, entity_id, field, old_value, new_value, actor_source, reason)
select 'feed', id, 'enabled', 'false'::jsonb, 'true'::jsonb, 'job', 'Owner decision 20 (12 Nov 2026): every account watch runs on the radar schedule'
  from changed;

-- 3. One-off research sources (hand-run sweeps, discovery, the Researcher chat) are never scheduled: "By hand".
with changed as (
  update public.feed set schedule = 'manual'
   where kind = 'topic' and schedule <> 'manual'
     and (source_url like 'research:%' or source_url = 'researcher:chat' or name like 'Discovery:%')
  returning id
)
insert into public.audit_log (entity_table, entity_id, field, old_value, new_value, actor_source, reason)
select 'feed', id, 'schedule', '"inherit"'::jsonb, '"manual"'::jsonb, 'job', 'Owner decision 20 (12 Nov 2026): one-off research sources run by hand only, not on the radar schedule'
  from changed;
