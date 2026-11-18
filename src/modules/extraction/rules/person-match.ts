import { foldForMatch } from "./grounding";

/**
 * Which person a name the AI read on a page belongs to (remediation plan Phase 3 item 5, 19 Nov 2026).
 *
 * The AI never links a person by spelling across the whole database: a namesake at another agency would get the
 * facts. A name links only to
 *   1. exactly one person with that exact name (folded: case, accents) who works or worked at THIS account, else
 *   2. exactly one person with that exact name in the same country with a job at an account linked to this one
 *      (its parent body or one of its units).
 * Anything else (no one, two namesakes, a namesake elsewhere) becomes a person mention: the name waits in Match
 * review and its suggestions wait with it (S-local-71). Never similarity, never creation (FR-SIG-9).
 */
export type PersonCandidate = {
  personId: string;
  fullName: string;
  nativeName?: string | null;
  /** The person's own country, when known. */
  personCountry?: string | null;
  /** Where the job is: this account (current or past job) or an account linked to it (parent body or unit). */
  link: "this_account" | "linked_account";
  /** The country of the account the job is at. */
  jobCountry?: string | null;
};

export type PersonMatch =
  | { kind: "link"; personId: string; via: "this_account" | "linked_account" }
  | { kind: "mention"; why: "no_name" | "none" | "ambiguous" };

function sameName(want: string, c: PersonCandidate): boolean {
  return foldForMatch(c.fullName) === want || (!!c.nativeName && foldForMatch(c.nativeName) === want);
}

/** A two-letter country; "ZZ" (unknown) and anything else count as no country. */
function knownCountry(code: string | null | undefined): string | null {
  return code && /^[A-Z]{2}$/.test(code) && code !== "ZZ" ? code : null;
}

export function matchPerson(name: string, candidates: readonly PersonCandidate[], ctx: { country: string | null }): PersonMatch {
  const want = foldForMatch(name);
  if (!want) return { kind: "mention", why: "no_name" };

  const here = new Set(candidates.filter((c) => c.link === "this_account" && sameName(want, c)).map((c) => c.personId));
  if (here.size === 1) return { kind: "link", personId: [...here][0] as string, via: "this_account" };
  if (here.size > 1) return { kind: "mention", why: "ambiguous" };

  const country = knownCountry(ctx.country);
  if (!country) return { kind: "mention", why: "none" };
  const linked = new Set(
    candidates
      .filter((c) => c.link === "linked_account" && sameName(want, c))
      .filter((c) => (knownCountry(c.personCountry) ?? knownCountry(c.jobCountry)) === country)
      .map((c) => c.personId),
  );
  if (linked.size === 1) return { kind: "link", personId: [...linked][0] as string, via: "linked_account" };
  return { kind: "mention", why: linked.size > 1 ? "ambiguous" : "none" };
}

/** Escapes a value for a PostgREST `ilike` so it matches only itself: `%` and `_` are wildcards, `\` the escape. */
export function escapeLike(value: string): string {
  return value.replace(/[\\%_]/g, (c) => `\\${c}`);
}
