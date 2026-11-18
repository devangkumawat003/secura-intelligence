/**
 * The second reader's input and its v2 output (owner, 18 Nov 2026: "make the second reviewer reliable").
 * Pure: shared by `server/verifier.ts` and the verifier eval, so the eval scores exactly what production sends.
 *
 * - v1 (live): the page and the page's open AI proposals. Unchanged.
 * - v2 (draft): the same, plus WHO EACH AGENCY IS: its names, country, region, agency type and the body it sits
 *   under. Identity only: never its accepted facts, scores or tier (owner, 18 Nov 2026: a second reader that sees
 *   "3 docks accepted" leans towards calling a page that says 6 Wrong; new / repeat / change stays in code, Part A).
 *   Each Wrong or Not supported carries one reason from the review screen's reject reasons (PRD FR-SIG-8).
 */
import { z } from "zod";
import { REJECTION_REASONS } from "./vocab";

/** The prompt version from which the second reader gets agency identities and returns a reason. */
export const VERIFIER_V2_FROM_VERSION = 2;

/**
 * The reasons the second reader may give: the FR-SIG-8 codes it can judge from one page. Not `duplicate` (needs the
 * account's facts: code does it) and not `outdated` (old facts are history, not errors; freshness is rule 9.5, code).
 */
export const VERIFIER_REASONS = ["wrong_entity", "not_in_text", "overstated", "irrelevant"] as const satisfies readonly (typeof REJECTION_REASONS)[number][];
export type VerifierReason = (typeof VERIFIER_REASONS)[number];

export type AgencyIdentity = {
  name: string;
  nativeName: string | null;
  aliases: string[];
  country: string | null;
  region: string | null;
  agencyType: string | null;
  /** The body the agency sits under (account.parent_account_id), by name. */
  partOf: string | null;
};

export type VerifierProposal = { id: string; agency: string; question: string; field: string; value: string; words: string; person: string | null };

/** The longest page text the second reader is sent (as in v1). */
export const VERIFIER_MAX_PAGE_CHARS = 60_000;

/** Identity lines, one agency per line, only the fields we hold. */
export function identityLines(agencies: readonly AgencyIdentity[]): string[] {
  return agencies.map((a) => {
    const names = [...new Set([a.nativeName, ...a.aliases].filter((n): n is string => !!n && n !== a.name))].slice(0, 8);
    const parts = [
      `- ${a.name}`,
      names.length ? `also called: ${names.join("; ")}` : null,
      a.agencyType ? `type: ${a.agencyType.replace(/_/g, " ")}` : null,
      a.country ? `country: ${a.country}` : null,
      a.region ? `region: ${a.region}` : null,
      a.partOf ? `part of: ${a.partOf}` : null,
    ].filter(Boolean);
    return parts.join(" · ");
  });
}

/**
 * The user message. v1 is byte-for-byte what `verifyPage` sent before 18 Nov 2026; from v2 an AGENCIES block (who each
 * proposal's agency is) sits between the URL and the proposals. Agencies with no account (parked names) are listed by
 * name only, so the model still sees which name the page used.
 */
export function verifierUserMessage(page: { url: string; text: string }, proposals: readonly VerifierProposal[], opts: { version: number; agencies?: readonly AgencyIdentity[] }): string {
  const text = page.text.slice(0, VERIFIER_MAX_PAGE_CHARS);
  const list = JSON.stringify(proposals, null, 1);
  if (opts.version < VERIFIER_V2_FROM_VERSION) return [`PAGE URL: ${page.url}`, "", "PROPOSALS:", list, "", "PAGE TEXT:", text].join("\n");
  const agencies = opts.agencies ?? [];
  const known = new Set(agencies.map((a) => a.name));
  const unnamed = [...new Set(proposals.map((p) => p.agency))].filter((n) => !known.has(n)).map((n) => `- ${n || "(no agency name)"} · not matched to an agency yet`);
  return [`PAGE URL: ${page.url}`, "", "AGENCIES (who each proposal is about; identity only):", ...identityLines(agencies), ...unnamed, "", "PROPOSALS:", list, "", "PAGE TEXT:", text].join("\n");
}

const verdictV2 = z
  .object({
    id: z.string().max(80),
    verdict: z.enum(["ok", "wrong", "not_supported"]),
    reason: z.enum(VERIFIER_REASONS).nullable(),
    note: z.string().max(200),
  })
  // An ok carries no reason. A Wrong or Not supported should carry one; when the model gives none it stays null
  // (counted as "no reason given" by the eval), never guessed.
  .transform((v) => ({ ...v, reason: v.verdict === "ok" ? null : v.reason }));

/** The v2 verdicts (the `missed` list is parsed by the v1 schema, unchanged). */
export const verifierVerdictsV2Schema = z.array(verdictV2).max(200);
export type VerifierVerdictV2 = z.output<typeof verdictV2>;
