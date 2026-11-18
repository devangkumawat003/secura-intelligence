import { z } from "zod";

// The CRM alias key (S-local-61, owner decision 8): a CRM company name matches an agency
// alias when both give the same key. Twin of SQL public.crm_name_key; the parity test in
// tests/db/s-local-61-job-checks.test.ts checks they agree. Parameters live in
// rule_version 'crm_match'.

export const crmMatchParamsSchema = z.object({
  abbreviations: z.record(z.string(), z.string()).default({}),
  stopWords: z.array(z.string()).default([]),
});
export type CrmMatchParams = z.infer<typeof crmMatchParamsSchema>;

/** The live v1 values (also seeded by the migration). */
export const DEFAULT_CRM_MATCH_PARAMS: CrmMatchParams = {
  abbreviations: { pz: "politiezone", hvz: "hulpverleningszone", bwz: "brandweerzone", moi: "ministry of interior" },
  stopWords: ["of", "the", "de", "van", "du", "la", "le", "des", "het", "der", "den", "and"],
};

const unaccent = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "");
const words = (s: string) => s.split(/\s+/).filter((w) => w !== "");

/**
 * Accents and case ignored, numbers in brackets ("(5461)") and punctuation dropped,
 * abbreviations expanded, stop words dropped, words sorted. Null when nothing is left.
 */
export function crmNameKey(name: string | null | undefined, params: CrmMatchParams = DEFAULT_CRM_MATCH_PARAMS): string | null {
  const base = unaccent((name ?? "").toLowerCase())
    .replace(/\(\s*\d+\s*\)/g, " ")
    .replace(/[^\p{L}\p{N}]+/gu, " ");
  const stop = new Set(params.stopWords);
  const out = words(base)
    .flatMap((w) => words(params.abbreviations[w] ?? w))
    .filter((w) => !stop.has(w))
    .sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
  return out.length ? out.join(" ") : null;
}
