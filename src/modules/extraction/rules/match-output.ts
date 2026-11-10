import { z } from "zod";

/**
 * The match step (S-local-29, owner 4 Nov 2026): for each agency name the reader found that did not link to an
 * account, code searches our accounts (fuzzy, country-scoped, zone towns) and the model picks one candidate or none,
 * with a kind and a reason. The model sees labels (A1…A5), never ids; code keeps only labels it handed out. The
 * result is an AI suggestion on the name; a person approves it in Match review. Pure.
 */

export const MATCH_KINDS = ["match", "new_agency", "too_vague", "not_an_agency"] as const;
export type MatchKind = (typeof MATCH_KINDS)[number];

export const MAX_MATCH_NAMES = 10;
export const MAX_MATCH_CANDIDATES = 5;

export type MatchCandidate = {
  accountId: string;
  name: string;
  nativeName: string | null;
  agencyType: string | null;
  /** The words that matched: an alias, or a town the zone covers. */
  matched: string;
  via: "alias" | "town";
  score: number;
};

export type MatchName = { name: string; nameWords: string; country: string; candidates: MatchCandidate[] };

export const matchOutputSchema = z.object({
  matches: z
    .array(
      z.object({
        name: z.string().max(200),
        choice: z.string().max(4).nullable(),
        kind: z.enum(MATCH_KINDS),
        reason: z.string().max(300),
      }),
    )
    .max(MAX_MATCH_NAMES),
});
export type MatchOutput = z.infer<typeof matchOutputSchema>;

export const MATCH_JSON_SCHEMA: Record<string, unknown> = {
  type: "object",
  additionalProperties: false,
  required: ["matches"],
  properties: {
    matches: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["name", "choice", "kind", "reason"],
        properties: {
          name: { type: "string", maxLength: 200 },
          choice: { anyOf: [{ type: "string", maxLength: 4 }, { type: "null" }] },
          kind: { type: "string", enum: [...MATCH_KINDS] },
          reason: { type: "string", maxLength: 300 },
        },
      },
    },
  },
};

const label = (i: number) => `A${i + 1}`;

/** The match call's user message: the page's title and address, then each name with its sentence and labelled candidates. */
export function matchUserMessage(page: { url: string; title: string | null }, names: MatchName[]): string {
  const blocks = names.slice(0, MAX_MATCH_NAMES).map((n, k) => {
    const cands = n.candidates.slice(0, MAX_MATCH_CANDIDATES).map((c, i) => {
      const extra = [c.nativeName && c.nativeName !== c.name ? `also: ${c.nativeName}` : null, c.agencyType ? `type: ${c.agencyType}` : null, `matched ${c.via === "town" ? "town" : "name"}: ${c.matched}`].filter(Boolean).join("; ");
      return `  ${label(i)}. ${c.name} (${extra})`;
    });
    return [`NAME ${k + 1}: ${n.name} (country ${n.country})`, `  sentence: ${n.nameWords}`, ...(cands.length ? cands : ["  (no candidates found)"])].join("\n");
  });
  return [`PAGE URL: ${page.url}`, `PAGE TITLE: ${page.title ?? ""}`, "", ...blocks].join("\n");
}

export type KeptMatch = { name: string; accountId: string | null; kind: MatchKind; reason: string };
export type DroppedMatch = { name: string; reason: string };

/**
 * Keeps the model's answers that fit what it was given: a known name, and a label it was handed for that name.
 * A `match` without a valid label, or a label with another kind, is dropped (never guessed). One answer per name.
 */
export function keepCandidateChoice(names: MatchName[], output: MatchOutput): { kept: KeptMatch[]; dropped: DroppedMatch[] } {
  const byName = new Map(names.slice(0, MAX_MATCH_NAMES).map((n) => [n.name.trim().toLowerCase(), n]));
  const kept: KeptMatch[] = [];
  const dropped: DroppedMatch[] = [];
  const seen = new Set<string>();
  for (const m of output.matches) {
    const key = m.name.trim().toLowerCase();
    const n = byName.get(key);
    if (!n) { dropped.push({ name: m.name, reason: "a name that was not asked about" }); continue; }
    if (seen.has(key)) { dropped.push({ name: m.name, reason: "a second answer for the same name" }); continue; }
    seen.add(key);
    const reason = m.reason.trim();
    if (!reason) { dropped.push({ name: m.name, reason: "no reason given" }); continue; }
    if (m.kind === "match") {
      const i = m.choice ? /^A([1-9])$/.exec(m.choice.trim().toUpperCase())?.[1] : undefined;
      const cand = i ? n.candidates.slice(0, MAX_MATCH_CANDIDATES)[Number(i) - 1] : undefined;
      if (!cand) { dropped.push({ name: m.name, reason: "a match that is not one of the candidates given" }); continue; }
      kept.push({ name: n.name, accountId: cand.accountId, kind: "match", reason });
    } else {
      if (m.choice) { dropped.push({ name: m.name, reason: "a candidate chosen with a kind that is not a match" }); continue; }
      kept.push({ name: n.name, accountId: null, kind: m.kind, reason });
    }
  }
  return { kept, dropped };
}
