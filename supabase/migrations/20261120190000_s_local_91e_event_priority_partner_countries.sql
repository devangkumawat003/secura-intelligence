-- S-local-91 follow-up (owner, 20 Nov 2026: of 22 US / Canadian / Australian events that were High only because Genetec or
-- Milestone attends, none has a target account; owner chose "only where targets are"): event_priority v5. A priority
-- partner makes an event High only when the event's country has target accounts (Tier 1 or 2); elsewhere it counts as
-- any other partner (Medium). Accounts, scale and every other threshold unchanged. Rule: events/rules/priority.ts.
update public.rule_version set valid_to = now()
 where rule = 'event_priority' and program = 'dfr' and valid_to is null;

insert into public.rule_version (rule, program, version, params, reason)
select 'event_priority', 'dfr', v.version + 1,
       v.params || jsonb_build_object('priorityPartnerTargetCountriesOnly', true),
       'Owner, 20 Nov 2026: a priority partner makes an event High only in a country where we hold target accounts (Tier 1 or 2).'
  from public.rule_version v
 where v.rule = 'event_priority' and v.program = 'dfr'
 order by v.version desc
 limit 1;
