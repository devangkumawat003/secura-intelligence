import { z } from "zod";
import { SENIORITY_LEVELS } from "./level";

/** Must match the CHECK on `rank_ladder.status`. */
export const LADDER_STATUSES = ["draft", "approved", "retired"] as const;
export type LadderStatus = (typeof LADDER_STATUSES)[number];

/**
 * Which approved ladder applies to an account: one for its country and agency
 * type if there is one, else the country-wide one (agency type empty), else none.
 */
export function pickLadder<T extends { countryCode: string; agencyType: string | null; status: string }>(
  ladders: readonly T[],
  countryCode: string | null | undefined,
  agencyType: string | null | undefined,
): T | null {
  if (!countryCode) return null;
  const country = countryCode.toUpperCase();
  const approved = ladders.filter((l) => l.status === "approved" && l.countryCode.toUpperCase() === country);
  if (agencyType) {
    const typed = approved.find((l) => l.agencyType === agencyType);
    if (typed) return typed;
  }
  return approved.find((l) => l.agencyType === null) ?? null;
}

/** Comma- or line-separated text → trimmed, non-empty, de-duplicated list. */
export function splitList(text: string): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of text.split(/[\n,;]+/)) {
    const v = raw.trim();
    if (v === "" || seen.has(v.toLowerCase())) continue;
    seen.add(v.toLowerCase());
    out.push(v);
  }
  return out;
}

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((v) => (v === "" ? null : v))
    .nullable();

/** One rank in the editor (and in `save_rank_ladder`'s `p_steps`, renamed). */
export const ladderStepSchema = z.object({
  rankTitle: z.string().trim().min(1, "Type the rank title.").max(200),
  rankTitleEn: optionalText(200),
  aliases: z.array(z.string().trim().min(1).max(200)).max(30),
  level: z.enum(SENIORITY_LEVELS, { error: "Pick a level." }),
});
export type LadderStepDraft = z.infer<typeof ladderStepSchema>;

/** What the rank list editor sends to the server. */
export const ladderDraftSchema = z.object({
  id: z.uuid().nullable(),
  countryCode: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z]{2}$/, "Use the two-letter country code, e.g. PT."),
  agencyType: z.string().trim().min(1).max(40).nullable(),
  name: z.string().trim().min(1, "Give the rank list a name.").max(200),
  sources: z.array(z.url({ error: "Each source must be a full web address (https://…)." }).max(2000)).max(20),
  notes: optionalText(2000),
  steps: z.array(ladderStepSchema).min(1, "Add at least one rank.").max(100),
});
export type LadderDraft = z.infer<typeof ladderDraftSchema>;
