-- Owner decision 25 (17 Nov 2026, audit point 9): wider country news searches.
--   * newsItemsPerQuery 10 → 25: each search opens up to 25 new articles (links already opened in the run no longer
--     take a slot, collectors/server/runner.ts);
--   * existing country news feeds ("News: <CC> (<lang>)", source radar:<cc>:<lang>) may save 150 pages a run and
--     4,000 a month (was 60 / 1,500), as new ones are created (collectors/server/watches.ts).
-- The search words rotate daily (collectors/rules/queries.ts › countryNewsQueries); no schema change.
update public.rule_version set valid_to = now()
 where rule = 'radar' and program = 'dfr' and valid_to is null;
insert into public.rule_version (rule, program, version, params, reason)
select 'radar', 'dfr', coalesce(max(version), 0) + 1,
       (select params from public.rule_version where rule = 'radar' and program = 'dfr' order by version desc limit 1)
         || jsonb_build_object('newsItemsPerQuery', 25),
       'Owner, 17 Nov 2026 (decision 25): country news searches open up to 25 articles per search'
  from public.rule_version where rule = 'radar' and program = 'dfr';

update public.feed
   set budget_run = greatest(budget_run, 150), budget_month = greatest(budget_month, 4000)
 where kind = 'topic' and source_url like 'radar:%';
