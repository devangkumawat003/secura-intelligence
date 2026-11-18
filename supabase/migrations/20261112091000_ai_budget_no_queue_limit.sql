-- Owner decision 19 (11 Nov 2026): the AI page reader no longer pauses when many suggestions wait for review
-- (replaces FR-AIC-10's "AI cannot outrun review" queue limit). The cost budgets, the switches and the
-- auto-pause below the acceptance threshold stay. A new ai_budget version without maxOpenProposals.
update public.rule_version set valid_to = now()
 where rule = 'ai_budget' and program = 'dfr' and valid_to is null;
insert into public.rule_version (rule, program, version, params, reason)
select 'ai_budget', 'dfr', coalesce(max(version), 0) + 1,
       (select params from public.rule_version where rule = 'ai_budget' and program = 'dfr' order by version desc limit 1)
         - 'maxOpenProposals',
       'Owner decision 19: no pause above a number of open AI suggestions'
  from public.rule_version where rule = 'ai_budget' and program = 'dfr';
