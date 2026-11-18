-- Owner decision 25 (17 Nov 2026, audit point 1): every account gets its own news search, not only the
-- priority band. Cadence stays priority 1 / tier3 7 / other 14 days with 6 / 3 searches for tier3 / other.
-- Rule 9.16, collectors/rules/radar.ts.
update public.rule_version set valid_to = now()
 where rule = 'radar' and program = 'dfr' and valid_to is null;
insert into public.rule_version (rule, program, version, params, reason)
select 'radar', 'dfr', coalesce(max(version), 0) + 1,
       (select params from public.rule_version where rule = 'radar' and program = 'dfr' order by version desc limit 1)
         || jsonb_build_object('newsWatchBands', jsonb_build_array('priority', 'tier3', 'other')),
       'Owner, 17 Nov 2026 (decision 25): search every account by name, not only priority accounts'
  from public.rule_version where rule = 'radar' and program = 'dfr';
