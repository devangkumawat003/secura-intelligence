-- S-local-66 (remediation plan Phase 2, 18 Nov 2026; pre-approved by the owner with the plan):
-- the jobs that never ran get a schedule in the radar worker, and every job switch really stops its job.
--   * rule_version 'radar' v5 = v4 + jobCadenceHours (hours between runs of the worker's scheduled lanes):
--     detect_changes 24 (also right after each account_scoring run), ai_text 6 (at most ai_budget.pagesPerJob calls a
--     run), ai_quality 24 (FR-AIC-10 auto-pause), ai_drift 720 (PRD 15.2: monthly; one model call per gold page).
--     Read by collectors/rules/radar.ts (radarParamsSchema.jobCadenceHours, same defaults in code).
--   * job_switch rows for 'account_scoring' and 'radar_upkeep', so set_job_switch can switch them off (it refuses an
--     unknown job; job_begin treats a missing row as on). Both start on, as they run today.
update public.rule_version set valid_to = now()
 where rule = 'radar' and program = 'dfr' and valid_to is null;
insert into public.rule_version (rule, program, version, params, reason)
select 'radar', 'dfr', coalesce(max(version), 0) + 1,
       (select params from public.rule_version where rule = 'radar' and program = 'dfr' order by version desc limit 1)
         || jsonb_build_object('jobCadenceHours', jsonb_build_object('detectChanges', 24, 'aiText', 6, 'aiQuality', 24, 'aiDrift', 720)),
       'Remediation plan Phase 2 (S-local-66): schedules for detect_changes, ai_text, ai_quality and ai_drift in the radar worker'
  from public.rule_version where rule = 'radar' and program = 'dfr';

insert into public.job_switch (job, note) values
  ('account_scoring', 'Daily Fit + Intent re-score of every account (radar worker lane scoring, owner decision 25)'),
  ('radar_upkeep', 'Daily radar upkeep: account and web watches, country news feeds, TED feeds (radar worker)')
on conflict (job) do nothing;
