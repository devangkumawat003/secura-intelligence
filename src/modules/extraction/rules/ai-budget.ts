import { z } from "zod";

/** `rule_version 'ai_budget'` params (FR-AIC-10, NFR-14/16): one schema for the worker, the jobs and the live-row test. */
export const aiBudgetSchema = z.object({
  perRunUsd: z.number().nonnegative().default(0.5),
  monthlyUsd: z.number().nonnegative().default(50),
  /** Unused since owner decision 19 (11 Nov 2026): older rule versions still carry it. */
  maxOpenProposals: z.number().int().positive().optional(),
  pauseBelowAcceptance: z.number().min(0).max(1).default(0.7),
  pauseAfterDays: z.number().int().positive().default(14),
  pauseMinDecisions: z.number().int().positive().default(10),
  pagesPerJob: z.number().int().positive().max(200).default(20),
  /** ai_budget v5 (owner decision 23): undo rate of reviewed Auto-accept batches above which Auto-accept pauses. */
  pauseAboveUndoRate: z.number().min(0).max(1).optional(),
});
export type AiBudget = z.infer<typeof aiBudgetSchema>;
