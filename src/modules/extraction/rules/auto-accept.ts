/**
 * Auto-accept with Undo (owner decision 23, S-local-51), pure. Which AI suggestions the Auto-accept job
 * may accept without a click, which names it may link, when a job check may come from a page, and when
 * the job pauses itself because people undo too much. No clock: callers pass `now`.
 *
 * Everything accepted stays on its account under "Added automatically" with Keep and Undo; a person's
 * Keep or Undo is final, and an undone suggestion is never proposed again (SQL: propose_answer).
 */

import { dockWordsIn } from "@/modules/claims";
import { describesInstalledDrone, productOf } from "@/shared/dock-models";

export type AutoAcceptSkip =
  | "not_a_dock"
  | "generic_name"
  | "not_ai"
  | "no_account"
  | "second_reader_disagrees"
  | "conflict"
  | "not_buildable"
  | "no_page"
  | "no_person"
  | "date_only";

/** One proposed fact (a group of answers), as the job sees it. */
export type FactCandidate = {
  origin: "manual" | "import" | "ai";
  accountId: string | null;
  question: "dock" | "stage" | "money" | "people" | "date";
  /** Worst verdict of the second reader over the group's rows (null = not checked). */
  verdict: "ok" | "wrong" | "not_supported" | "missed" | null;
  /** Takes part in a disagreement with accepted facts or other new answers. */
  conflicting: boolean;
  /** draftFromGroup built a fact (the quote holds every value; stage words allowed). */
  buildable: boolean;
  hasPage: boolean;
  personId: string | null;
  /** Dock facts: the proof words of the group (every row's words, joined). */
  dockWords?: string;
  /** Dock facts: the model the reader gave, if any. */
  dockModel?: string | null;
};

/**
 * A dock fact is accepted automatically only when its own words name a dock or a drone-in-a-box (the
 * stage-scope word list; an aircraft name alone is not a dock: owner, 19 Nov 2026), and any model it gives
 * is itself a dock, or a dock-only aircraft that says which DJI dock the named dock is. Dry run, 18 Nov 2026: the reader had proposed "DJI Air 3S", "Mavic 3T" and "Matrice 300" as
 * DJI docks; those would have become Verified DJI docks and false MQLs. They wait for a person.
 */
export function looksLikeDock(words: string, model: string | null | undefined): boolean {
  // A drone installed at a fixed place is a docked drone (owner, 18 Nov 2026; `@/shared/dock-models`).
  if (dockWordsIn(words).length === 0 && !describesInstalledDrone(words)) return false;
  const m = model?.trim();
  if (m && dockWordsIn(m).length === 0 && productOf(m)?.kind !== "dji_dock_aircraft") return false;
  return true;
}

export type Eligibility = { ok: true } | { ok: false; why: AutoAcceptSkip };

/**
 * A suggestion is accepted automatically only when: the AI proposed it (it passed the quote check on the
 * saved page to exist at all), it belongs to an account, the second reader did not flag it (a "missed"
 * row found by the second reader counts as agreeing), nothing disagrees with it, it builds into a fact,
 * its page is still there, and a person fact has its person. Everything else waits in the Review queue.
 */
export function factEligibility(c: FactCandidate): Eligibility {
  if (c.origin !== "ai") return { ok: false, why: "not_ai" };
  if (!c.accountId) return { ok: false, why: "no_account" };
  if (c.question === "date") return { ok: false, why: "date_only" };
  if (c.verdict === "wrong" || c.verdict === "not_supported") return { ok: false, why: "second_reader_disagrees" };
  if (c.conflicting) return { ok: false, why: "conflict" };
  if (!c.hasPage) return { ok: false, why: "no_page" };
  if (c.question === "people" && !c.personId) return { ok: false, why: "no_person" };
  if (!c.buildable) return { ok: false, why: "not_buildable" };
  if (c.question === "dock" && !looksLikeDock(c.dockWords ?? "", c.dockModel)) return { ok: false, why: "not_a_dock" };
  return { ok: true };
}

export const CONTACT_STATUSES_AUTO = ["champion", "decision_maker", "drone_advocate"] as const;

/** A contact status suggestion: from the AI, about a known person at a known account, unflagged, a status from the list. */
export function contactStatusEligibility(c: {
  origin: "manual" | "import" | "ai";
  accountId: string | null;
  personId: string | null;
  verdict: FactCandidate["verdict"];
  status: unknown;
}): Eligibility {
  if (c.origin !== "ai") return { ok: false, why: "not_ai" };
  if (!c.accountId) return { ok: false, why: "no_account" };
  if (!c.personId) return { ok: false, why: "no_person" };
  if (c.verdict === "wrong" || c.verdict === "not_supported") return { ok: false, why: "second_reader_disagrees" };
  if (typeof c.status !== "string" || !(CONTACT_STATUSES_AUTO as readonly string[]).includes(c.status)) return { ok: false, why: "not_buildable" };
  return { ok: true };
}

const DAY_MS = 86_400_000;

/**
 * A job check (verify_employment) may come from an accepted person fact only when its page has a publish
 * date no older than `maxMonths` (rule 9.12 / FR-CHAMP-6: verified within 12 months) and not in the future.
 * A page with no publish date never verifies a job: the day we saved it says nothing about the job.
 */
export function jobCheckFromPage(publishDate: string | null, now: Date, maxMonths = 12): boolean {
  if (!publishDate) return false;
  const at = Date.parse(publishDate);
  if (!Number.isFinite(at)) return false;
  const limit = new Date(now);
  limit.setUTCMonth(limit.getUTCMonth() - maxMonths);
  return at >= limit.getTime() && at <= now.getTime() + DAY_MS;
}

export const NAME_LINK_MIN = 0.6;

export type NameCandidate = { accountId: string; score: number; country: string | null };

export type NameDecision =
  | { link: true; accountId: string }
  | { link: false; why: "no_country" | "blocked" | "decided_by_person" | "no_match" | "several_matches" | "other_country" | "generic_name" };

/**
 * Words that name a kind of agency, a country or a nationality rather than one agency. A name made only
 * of these ("brandweer", "Belgische politie", "the fire service") never links automatically, even when
 * one account scores high: it could be any fire service or police force. Dry run, 18 Nov 2026.
 */
const GENERIC_NAME_WORDS = new Set(
  (
    "the de het der die das la le les el los las il lo gli i a an of van von du des del della di da do dos för för och og and et und y e " +
    "police politie polizei policia policía polizia policja politi polisen poliisi policie polícia rendőrség gendarmerie guardia carabinieri " +
    "fire brandweer feuerwehr pompiers sapeurs-pompiers bomberos vigili fuoco straż pożarna brannvesen brandvæsen räddningstjänst pelastuslaitos hasiči bombeiros pompieri " +
    "rescue redding rettung secours rescate soccorso ratownictwo redning service services dienst department departement département brigade corps zone zones korps " +
    "ambulance ambulancia ambulanza ambulans emergency emergencies civil protection protezione civile protección protection " +
    "national nationale national federal federale fédérale federaal local locale lokale municipal gemeente stad city county regional region " +
    "belgian belgische belge belgisch belgium belgië belgique dutch nederlandse netherlands nederland german deutsche germany deutschland french française france " +
    "spanish española españa spain italian italiana italia italy polish polska poland norwegian norsk norge norway swedish svenska sverige sweden danish dansk danmark denmark " +
    "finnish suomi finland british uk united kingdom england english irish ireland portuguese portugal austrian österreich austria swiss schweiz switzerland czech česká czechia " +
    "slovak slovensko slovakia greek greece croatian hrvatska croatia european europe"
  )
    .split(/\s+/)
    .filter(Boolean),
);

export function isGenericAgencyName(raw: string): boolean {
  const words = raw
    .normalize("NFKC")
    .toLowerCase()
    .split(/[^\p{L}\p{N}-]+/u)
    .filter(Boolean);
  return words.length === 0 || words.every((w) => GENERIC_NAME_WORDS.has(w));
}

/**
 * Names (owner decision 23, precedence ladder 3–4): a name is linked automatically only when the page
 * gave its country, it is not blocked, no person ever decided it (linked, created, dismissed, or undid
 * an automatic link), and exactly one account scores ≥ 0.6, in that same country. Weaker or several
 * matches, and brand-new agencies, stay in Match review. No account is ever created.
 */
export function nameAutoLink(input: {
  rawText?: string;
  mentionCountry: string | null;
  blocked: boolean;
  decidedByPerson: boolean;
  candidates: readonly NameCandidate[];
}): NameDecision {
  const country = input.mentionCountry?.trim().toUpperCase() || null;
  if (!country) return { link: false, why: "no_country" };
  if (input.blocked) return { link: false, why: "blocked" };
  if (input.decidedByPerson) return { link: false, why: "decided_by_person" };
  if (input.rawText !== undefined && isGenericAgencyName(input.rawText)) return { link: false, why: "generic_name" };
  const best = new Map<string, NameCandidate>();
  for (const c of input.candidates) {
    if (c.score < NAME_LINK_MIN) continue;
    const prev = best.get(c.accountId);
    if (!prev || c.score > prev.score) best.set(c.accountId, c);
  }
  const strong = [...best.values()];
  if (strong.length === 0) return { link: false, why: "no_match" };
  if (strong.length > 1) return { link: false, why: "several_matches" };
  const only = strong[0];
  if (!only || only.country?.toUpperCase() !== country) return { link: false, why: "other_country" };
  return { link: true, accountId: only.accountId };
}

export type ReviewedBatch = { reviewedAt: string; state: "kept" | "undone" };
export type UndoPauseParams = { pauseAboveUndoRate: number; pauseAfterDays: number; pauseMinDecisions: number };
export type UndoPauseDecision = { pause: boolean; reviewed: number; undone: number; rate: number; why: string };

/**
 * The quality loop (decision 23, replaces the 70% acceptance pause for automatic accepts): over the last
 * `pauseAfterDays` days, when at least `pauseMinDecisions` batches were reviewed and more than
 * `pauseAboveUndoRate` of them were undone, Auto-accept pauses (switch off + alert). Already off → no pause.
 */
export function undoRatePause(batches: readonly ReviewedBatch[], params: UndoPauseParams, now: Date, alreadyOff: boolean): UndoPauseDecision {
  const since = now.getTime() - params.pauseAfterDays * DAY_MS;
  let reviewed = 0;
  let undone = 0;
  for (const b of batches) {
    const at = Date.parse(b.reviewedAt);
    if (!Number.isFinite(at) || at < since || at > now.getTime()) continue;
    reviewed += 1;
    if (b.state === "undone") undone += 1;
  }
  const rate = reviewed ? Math.round((undone / reviewed) * 1000) / 1000 : 0;
  const pct = `${Math.round(rate * 100)}%`;
  const limit = `${Math.round(params.pauseAboveUndoRate * 100)}%`;
  if (alreadyOff) return { pause: false, reviewed, undone, rate, why: "already off" };
  if (reviewed < params.pauseMinDecisions) return { pause: false, reviewed, undone, rate, why: `${reviewed} reviewed batches in ${params.pauseAfterDays} days (needs ${params.pauseMinDecisions})` };
  if (rate <= params.pauseAboveUndoRate) return { pause: false, reviewed, undone, rate, why: `undo rate ${pct} (limit ${limit})` };
  return { pause: true, reviewed, undone, rate, why: `undo rate ${pct} over the last ${params.pauseAfterDays} days (${undone} of ${reviewed} reviewed batches undone), above ${limit}` };
}
