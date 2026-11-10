import { z } from "zod";

/** The relevance judge's answer (one prompt, one job: relevance only, FR-AIC-9). */
export const relevanceOutputSchema = z.object({
  score: z.number().int().min(0).max(3),
  reason: z.string().max(400),
  agency: z.string().max(200).nullable(),
});
export type RelevanceOutput = z.infer<typeof relevanceOutputSchema>;

export const RELEVANCE_JSON_SCHEMA: Record<string, unknown> = {
  type: "object",
  additionalProperties: false,
  required: ["score", "reason", "agency"],
  properties: {
    score: { type: "integer", minimum: 0, maximum: 3 },
    reason: { type: "string" },
    agency: { type: ["string", "null"] },
  },
};
