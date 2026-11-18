-- Owner, 12 Nov 2026 (after Google News blocked the first radar test): search per country, not per account. Only
-- priority accounts (Tier 1–2, leads, Verified DJI docks) keep their own Google News searches; the rest are covered
-- by one set of country news searches per country and language, plus their own web watch. Firecrawl's plan allows
-- 15 requests a minute, so the radar uses 12. Rule 9.16, collectors/rules/radar.ts.
update public.rule_version set valid_to = now()
 where rule = 'radar' and program = 'dfr' and valid_to is null;
insert into public.rule_version (rule, program, version, params, reason)
select 'radar', 'dfr', coalesce(max(version), 0) + 1,
       (select params from public.rule_version where rule = 'radar' and program = 'dfr' order by version desc limit 1)
         || jsonb_build_object('newsWatchBands', jsonb_build_array('priority'), 'firecrawlPerMinute', 12, 'newsItemsPerQuery', 10, 'firstRunDays', 365),
       'Owner, 12 Nov 2026: country news searches replace per-account Google searches outside the priority band'
  from public.rule_version where rule = 'radar' and program = 'dfr';
