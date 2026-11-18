-- S-local-52 (approved by the owner 18 Nov 2026): pre-read check + BOAMP connector. Owner decision 24.
-- S-local-52 (part 1): pre-read check (owner, 18 Nov 2026). Rule: src/modules/extraction/rules/pre-read.ts.
-- The page reader's queue leaves out pages the pre-read check skipped (an ai_run step 'reader', status 'skipped',
-- goal 'pre-read check'). Nothing else changes: other skipped runs still come back, and Read with AI on a page
-- still reads it by hand.
create or replace view public.v_ai_reader_queue
with (security_invoker = true) as
select si.id as source_item_id, si.url, si.title, si.tier, si.source_id, si.fetched_at, si.language
from public.source_item si
where si.capture_kind in ('web', 'pasted_text', 'file')
  and si.snapshot_path is not null
  and not exists (select 1 from public.source_item newer where newer.supersedes_item_id = si.id)
  and not exists (
    select 1 from public.ai_run r
    where r.source_item_id = si.id and r.step = 'reader'
      and (r.status in ('running', 'succeeded') or (r.status = 'skipped' and r.goal = 'pre-read check'))
  )
order by si.fetched_at asc;

comment on view public.v_ai_reader_queue is
  'P10a + S-local-52: saved pages the page reader has not read, oldest first; pages skipped by the pre-read check are left out.';

-- 'pre_read' joins the rule names (same pattern as 20261112160000_s_local_50_search_skills.sql).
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
  if not ('pre_read' = any (v_vals)) then
    v_vals := array_append(v_vals, 'pre_read'::text);
    execute 'alter table public.rule_version drop constraint rule_version_rule_check';
    execute format('alter table public.rule_version add constraint rule_version_rule_check check (rule = any (%L::text[]))', v_vals);
  end if;
end;
$$;

-- The check's thresholds (rule_version, never hard-coded). Without this row the worker does no pre-read check.
insert into public.rule_version (rule, program, version, params, reason)
select 'pre_read', 'dfr', coalesce(max(version), 0) + 1,
       jsonb_build_object('skipNoise', true, 'sameTitleDays', 14, 'minTitleChars', 24, 'skipDelivery', true),
       'Owner, 18 Nov 2026: no AI read for noise pages, a headline already read within 14 days, or drone-delivery-only stories'
  from public.rule_version where rule = 'pre_read' and program = 'dfr';

-- S-local-52 (part 2): BOAMP (France) connector for register feeds. ENAC / ILT / CASA permit lists use the
-- existing 'list_page' adapter with their format in config; AusTender is OCDS config; Case Planet is a feed_url feed.
do $$
declare c text;
begin
  select conname into c from pg_constraint
   where conrelid = 'public.feed'::regclass and contype = 'c'
     and pg_get_constraintdef(oid) like '%adapter%faa_part107%';
  if c is not null then execute format('alter table public.feed drop constraint %I', c); end if;
end $$;
alter table public.feed add constraint feed_adapter_check
  check (adapter in ('ted', 'ocds', 'rss_atom', 'list_page', 'faa_part107', 'boamp'));
