-- Owner decision 28 (23 Nov 2026): "any one source is also good from now on". Rule 9.1 v5: one Strong origin makes a
-- fact Verified (was two different Strong origins); one Primary origin still does; Weak still never confirms (and no
-- source is Weak by default since S-local-81). Contradiction (9.2) is unchanged. recompute_confidence() and
-- cleanup_recompute_labels() read this value, so only the parameter changes: version 1 closes, version 2 opens.
-- Mirrors DEFAULT_CONFIDENCE_PARAMS in src/modules/claims/rules/confidence.ts (parity: tests/db/confidence-parity.test.ts).
update public.rule_version set valid_to = now()
 where rule = 'confidence' and program = 'dfr' and valid_to is null;
insert into public.rule_version (rule, program, version, params, reason)
select 'confidence', 'dfr', coalesce(max(version), 0) + 1,
       jsonb_build_object('strongOriginsToConfirm', 1),
       'Owner decision 28 (23 Nov 2026): any one source is enough to make a fact Verified'
  from public.rule_version where rule = 'confidence' and program = 'dfr';
