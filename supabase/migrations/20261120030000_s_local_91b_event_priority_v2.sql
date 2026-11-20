-- S-local-91 follow-up (owner, 19 Nov 2026: "Drop the segment rule"): event_priority v2 turns requireSegment off.
-- No series had DFR / SSP set, so every event was Low and the Overview had no target events. Priority now comes
-- from priority partners and our accounts only; DFR / SSP stays a tag and a filter. Thresholds unchanged.
update public.rule_version set valid_to = now()
 where rule = 'event_priority' and program = 'dfr' and valid_to is null;

insert into public.rule_version (rule, program, version, params, reason)
select 'event_priority', 'dfr', v.version + 1,
       v.params || jsonb_build_object('requireSegment', false),
       'Owner, 19 Nov 2026: drop the segment rule; priority from priority partners and accounts only.'
  from public.rule_version v
 where v.rule = 'event_priority' and v.program = 'dfr'
 order by v.version desc
 limit 1;
