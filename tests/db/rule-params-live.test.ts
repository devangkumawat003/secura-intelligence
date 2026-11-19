import { describe, expect, it } from "vitest";
import { DEFAULT_RADAR_PARAMS, radarParamsSchema } from "@/modules/collectors/rules/radar";
import { preReadParamsSchema } from "@/modules/extraction/rules/pre-read";
import { DEFAULT_FRESHNESS_PARAMS, freshnessParamsSchema } from "@/modules/accounts/rules/freshness";
import { DEFAULT_SCORING_PARAMS, scoringParamsSchema } from "@/modules/accounts/rules/fit-intent";
import { DEFAULT_PRIORITY_PARAMS, priorityParamsSchema } from "@/modules/recommendations/rules/priority";
import { DEFAULT_OPERATOR_CLASSES, operatorClassesSchema } from "@/modules/waivers/rules/operator-class";
import { mediaParamsSchema } from "@/modules/evidence/rules/media";
import { z } from "zod";
import { aiBudgetSchema } from "@/modules/extraction/rules/ai-budget";
import { loadRuleParams } from "@/shared/rule-params";
import { runDbTests, serviceClient } from "./helpers";

/**
 * Remediation plan Phase 6 (P3): every live rule_version row that a loader reads through `loadRuleParams` parses with
 * the loader's full schema. Before, a bad row made the loader fall back to its defaults in silence (or, for scoring,
 * score with NaN). A failing case here is a rule row to fix, not a test to loosen.
 */
const signalPrioritySchema = z.object({ recentDays: z.number().int().positive(), tenderDays: z.number().int().positive(), waiverDays: z.number().int().positive(), cap: z.number().int().positive() });

const CASES: { rule: string; schema: z.ZodType; defaults: unknown; required?: boolean }[] = [
  { rule: "radar", schema: radarParamsSchema, defaults: DEFAULT_RADAR_PARAMS },
  { rule: "pre_read", schema: preReadParamsSchema, defaults: preReadParamsSchema.parse({}) },
  { rule: "freshness", schema: freshnessParamsSchema, defaults: DEFAULT_FRESHNESS_PARAMS },
  { rule: "scoring", schema: scoringParamsSchema, defaults: DEFAULT_SCORING_PARAMS, required: true },
  { rule: "ai_budget", schema: aiBudgetSchema, defaults: aiBudgetSchema.parse({}) },
  { rule: "priority", schema: priorityParamsSchema, defaults: DEFAULT_PRIORITY_PARAMS },
  { rule: "signal_priority", schema: signalPrioritySchema, defaults: { recentDays: 30, tenderDays: 30, waiverDays: 90, cap: 10 } },
  { rule: "operator_classes", schema: operatorClassesSchema, defaults: DEFAULT_OPERATOR_CLASSES },
  { rule: "media", schema: mediaParamsSchema, defaults: mediaParamsSchema.parse({}) },
];

describe.skipIf(!runDbTests)("live rule_version rows parse with their loader's full schema (P3)", () => {
  it.each(CASES)("$rule", async ({ rule, schema, defaults, required }) => {
    const r = await loadRuleParams(serviceClient(), rule, schema, { defaults: defaults as never, missing: required ? "throw" : "defaults" });
    expect(r.params).toBeTruthy();
  });
});
