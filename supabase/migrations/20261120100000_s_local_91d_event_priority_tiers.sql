-- S-local-91 follow-up (owner, 19 Nov 2026: "in the priority list the accounts attending should be based on only tier 1
-- and tier 2 accounts attending instead of accounts attending; rest all we keep same"): event_priority v4. The account
-- thresholds (High 4+, Medium 1+) count only Tier 1 and Tier 2 accounts attending. Partners and scale unchanged.
update public.rule_version set valid_to = now()
 where rule = 'event_priority' and program = 'dfr' and valid_to is null;

insert into public.rule_version (rule, program, version, params, reason)
select 'event_priority', 'dfr', v.version + 1,
       v.params || jsonb_build_object('accountTiers', jsonb_build_array(1, 2)),
       'Owner, 19 Nov 2026: accounts attending in the priority count only Tier 1 and Tier 2 accounts.'
  from public.rule_version v
 where v.rule = 'event_priority' and v.program = 'dfr'
 order by v.version desc
 limit 1;
