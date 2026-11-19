/**
 * Facts from kept event talks (owner, 19 Nov 2026: "turn kept event talks into facts" and "event pages count as title
 * proof for Decision maker"; owner decision 23; S-local-97), pure. No clock: callers pass `now`.
 *
 * For one kept event appearance (speaker / panellist) with its saved page and words:
 * - **Talk fact** (`appearance`): the person's single current job is at an account, the edition is within 24 months
 *   (or up to 12 months ahead: a published programme), the words are on the saved page (`checkQuote`) and name the
 *   person, and the words, the topic or the event's name name drones, a dock, BVLOS or DFR. Summary "Speaker at
 *   <event> (<city>, <date>): "<topic>"". The owner's 18 Nov thought-leadership rule makes it Verified (the job sets
 *   an audited override with that reason; see the server).
 * - **Title fact** (`person_role`, proof type speaking): the words right around the person's name carry an
 *   agency-head title of THIS account (`matchHeadTitle`, same list and limits as the contact-status rule).
 * Either or both; nothing when the checks fail. The Auto-accept job proposes each as a `research_answer` and accepts it
 * through the review screen's path, so every fact sits under Added automatically with Keep / Undo.
 */

import { foldName } from "@/shared/name-fold";
import { matchHeadTitle, namesDroneWork, type StatusAccount } from "./contact-status-rule";
import { checkQuote } from "./quote-check";
import { valueInWords, parseStatedDate, type StatedDatePrecision } from "./grounding";
import { COUNTER, DELIVERY, LIGHT_SHOW } from "./stage-guard";
import { dockWordsIn } from "@/modules/claims";

export const TALK_MONTHS_BACK = 24;
export const TALK_MONTHS_AHEAD = 12;
const TALK_ROLES = ["speaker", "panellist"] as const;
const ROLE_WORD: Record<(typeof TALK_ROLES)[number], string> = { speaker: "Speaker", panellist: "Panellist" };

export type EventAppearanceInput = {
  id: string;
  role: string;
  reviewStatus: string;
  topic: string | null;
  words: string | null;
  sourceItemId: string | null;
  evidenceClaimId: string | null;
};
export type EventEditionInput = { startDate: string | null; year: number | null; label: string | null; city: string | null; seriesName: string | null };
export type EventPersonInput = { fullName: string; nativeName: string | null };
export type EventJobInput = { accountId: string; startDate: string | null; endDate: string | null };

export type EventFactSkip =
  | "not_kept"
  | "not_a_talk"
  | "no_page"
  | "already_proved"
  | "no_date"
  | "too_old"
  | "too_far_ahead"
  | "no_current_job"
  | "several_jobs"
  | "not_an_agency"
  | "page_text_missing"
  | "words_not_on_page"
  | "name_not_in_words"
  | "nothing_to_prove";

export type EventFactPlan =
  | {
      ok: true;
      accountId: string;
      editionDay: string;
      /** The talk fact, when the talk is about drones / docks / DFR. */
      talk: { summary: string } | null;
      /** The title fact, when the words carry an agency-head title of the account. */
      title: { roleTitle: string; phrase: string; deputy: boolean } | null;
      /** A date the words themselves state (with its year), for the talk fact. */
      date: { eventDate: string; precision: StatedDatePrecision; words: string } | null;
    }
  | { ok: false; why: EventFactSkip };

const dayMs = (iso: string): number => Date.parse(iso.length === 10 ? `${iso}T00:00:00Z` : iso);
function addMonths(now: Date, months: number): number {
  const d = new Date(now);
  d.setUTCMonth(d.getUTCMonth() + months);
  return d.getTime();
}

/** The edition's day: its start date, else 1 January of its year (conservative for the 24-month window). */
export function editionDay(e: Pick<EventEditionInput, "startDate" | "year">): string | null {
  if (e.startDate) return e.startDate.slice(0, 10);
  return e.year ? `${e.year}-01-01` : null;
}

const SEPARATORS = /[;|\n]|\s(?:and|oraz|et|en|und|og|och|y|e|i|ja|és)\s/iu;

/**
 * The words that sit with the person's name: up to 60 characters before it (back to a comma, semicolon, bracket or new
 * line) and up to 120 after it (to a semicolon, a new line, "and"/"oraz"/… or the second comma). Titles stand right
 * before a name ("korpschef Jurgen Gouwy") or right after it ("Cathal O'Donnell, Clinical Director, National
 * Ambulance Service"); a list of several people ("… insp. Jacek Juwa oraz insp. Piotr Stępka") never lends one
 * person's title to the next.
 */
export function titleNearName(words: string, name: string): string | null {
  const parts = titlePartsNearName(words, name);
  if (!parts) return null;
  const out = `${parts.before} ${parts.after}`.trim();
  return out ? out.slice(0, 200) : null;
}

/** Markdown marks, quote marks and leading dashes / colons a programme table leaves around a title. */
const cleanTitle = (s: string) =>
  s
    .replace(/[*_#|`\u200b]/g, " ")
    .replace(/^[\s,:;–—-]+|[\s,:;–—-]+$/g, "")
    .replace(/\s+/g, " ")
    .trim();

/** The words before and after the person's name (see `titleNearName`), cleaned; null when the name is not there. */
export function titlePartsNearName(words: string, name: string): { before: string; after: string } | null {
  const text = words.replace(/\s+/g, " ");
  const at = findName(text, name);
  if (!at) return null;
  let before = text.slice(Math.max(0, at.start - 60), at.start);
  const cut = Math.max(before.lastIndexOf(","), before.lastIndexOf(";"), before.lastIndexOf("("), before.lastIndexOf(")"), before.lastIndexOf(" - "));
  if (cut >= 0) before = before.slice(cut + 1);
  const sepBefore = before.split(SEPARATORS);
  before = sepBefore[sepBefore.length - 1] ?? "";
  let after = text.slice(at.end, at.end + 120);
  const sep = after.search(SEPARATORS);
  if (sep >= 0) after = after.slice(0, sep);
  // A sentence ends the title ("… burgemeester van gemeente Haarlemmermeer. Een gemeente met …").
  const stop = after.search(/[.!?]\s+\p{Lu}/u);
  if (stop >= 0) after = after.slice(0, stop);
  const commas = [...after.matchAll(/,/g)].map((m) => m.index ?? 0);
  if (commas.length >= 2) after = after.slice(0, commas[1]);
  return { before: cleanTitle(before), after: cleanTitle(after) };
}

/** The person's name in the text (folded comparison, whole words); offsets in `text`. */
function findName(text: string, name: string): { start: number; end: number } | null {
  const parts = foldName(name).split(" ").filter(Boolean);
  if (!parts.length) return null;
  // A written word may fold to several ("O’Donnell" → "o donnell"): each part is a token with the word's offsets.
  const tokens = [...text.matchAll(/[\p{L}\p{N}’'.-]+/gu)].flatMap((m) =>
    foldName(m[0])
      .split(" ")
      .filter(Boolean)
      .map((word) => ({ word, start: m.index ?? 0, end: (m.index ?? 0) + m[0].length })),
  );
  for (let i = 0; i + parts.length <= tokens.length; i++) {
    if (parts.every((p, k) => tokens[i + k]?.word === p)) {
      const first = tokens[i];
      const last = tokens[i + parts.length - 1];
      if (first && last) return { start: first.start, end: last.end };
    }
  }
  return null;
}

/**
 * A talk about drones for public safety: the words, topic or event name name drones, a dock, BVLOS or DFR, and not
 * only as a threat or another use (spot-check 19 Nov 2026): counter-drone or drone detection, light shows, delivery
 * and underwater drones (ROVs) are not drone advocacy, unless a dock, DFR / BVLOS or the agency's own drone team is
 * named too.
 */
const UNDERWATER = /underwater|under water|onderwater|unterwasser|sous-marin|subacque|submarin|undervann|undervatten|\bROVs?\b/iu;
const OWN_DRONE_TEAM = /drone ?team|droneteam|drönargrupp|drone unit|drone programme|drone program|droneprogram|unidad de drones|cellule drone|drohnenstaffel|drohnengruppe|grupa dronowa|dronegruppe|dronetjeneste|dronetenesta/iu;
export function droneTalk(texts: readonly (string | null | undefined)[]): boolean {
  const t = texts.filter(Boolean).join(" \n ");
  if (!namesDroneWork(t)) return false;
  const other = COUNTER.test(t) || LIGHT_SHOW.test(t) || DELIVERY.test(t) || UNDERWATER.test(t);
  if (!other) return true;
  return dockWordsIn(t).length > 0 || /(^|[^\p{L}])(dfr|bvlos|drone as first responder)([^\p{L}]|$)/iu.test(t) || OWN_DRONE_TEAM.test(t);
}

function talkSummary(role: (typeof TALK_ROLES)[number], edition: EventEditionInput, day: string, topic: string | null): string {
  const event = [edition.seriesName, edition.label && !(edition.seriesName ?? "").includes(edition.label) ? edition.label : null].filter(Boolean).join(" ") || "an event";
  const where = [edition.city, edition.startDate ? day : edition.year ? String(edition.year) : null].filter(Boolean).join(", ");
  const t = topic?.replace(/\s*\(event on another page\)\s*$/i, "").trim();
  return `${ROLE_WORD[role]} at ${event}${where ? ` (${where})` : ""}${t ? `: "${t}"` : ""}`.slice(0, 300);
}

export function planEventFact(input: {
  appearance: EventAppearanceInput;
  edition: EventEditionInput;
  person: EventPersonInput;
  /** The person's current jobs (end date empty or ahead). */
  jobs: readonly EventJobInput[];
  /** The account of the single current job (for the head-title limits); null when there is none. `isAgency`: account kind agency (not a vendor, integrator or other company). */
  account: (StatusAccount & { id: string; isAgency: boolean }) | null;
  pageText: string | null;
  now: Date;
}): EventFactPlan {
  const { appearance: a, edition, person, now } = input;
  if (a.reviewStatus !== "kept") return { ok: false, why: "not_kept" };
  if (!(TALK_ROLES as readonly string[]).includes(a.role)) return { ok: false, why: "not_a_talk" };
  if (!a.sourceItemId || !a.words?.trim()) return { ok: false, why: "no_page" };
  if (a.evidenceClaimId) return { ok: false, why: "already_proved" };
  const day = editionDay(edition);
  if (!day) return { ok: false, why: "no_date" };
  const at = dayMs(day);
  if (at < addMonths(now, -TALK_MONTHS_BACK)) return { ok: false, why: "too_old" };
  if (at > addMonths(now, TALK_MONTHS_AHEAD)) return { ok: false, why: "too_far_ahead" };
  const current = input.jobs.filter((j) => !j.endDate || dayMs(j.endDate) > now.getTime());
  // The employer at the time of the talk (owner, 18 Nov 2026): a job that started after the talk is not it.
  const atTalk = current.filter((j) => !j.startDate || dayMs(j.startDate) <= at);
  const accounts = [...new Set(atTalk.map((j) => j.accountId))];
  if (accounts.length === 0) return { ok: false, why: "no_current_job" };
  if (accounts.length > 1) return { ok: false, why: "several_jobs" };
  const accountId = accounts[0] ?? "";
  if (!input.account || input.account.id !== accountId) return { ok: false, why: "no_current_job" };
  if (!input.account.isAgency) return { ok: false, why: "not_an_agency" };
  if (!input.pageText) return { ok: false, why: "page_text_missing" };
  if (!checkQuote({ pageText: input.pageText, quote: a.words }).found) return { ok: false, why: "words_not_on_page" };
  const name = valueInWords("name", person.fullName, a.words) ? person.fullName : person.nativeName && valueInWords("name", person.nativeName, a.words) ? person.nativeName : null;
  if (!name) return { ok: false, why: "name_not_in_words" };

  const role = a.role as (typeof TALK_ROLES)[number];
  const talk = droneTalk([a.words, a.topic, edition.seriesName]) ? { summary: talkSummary(role, edition, day, a.topic) } : null;
  // The title after the name first ("Thomas Kufen, Mayor of Essen"), then before it ("korpschef Jurgen Gouwy"):
  // the words before a name in a list can be the previous person's title.
  const parts = titlePartsNearName(a.words, name);
  let title: { roleTitle: string; phrase: string; deputy: boolean } | null = null;
  for (const seg of parts ? [parts.after, parts.before] : []) {
    const m = seg ? matchHeadTitle(seg, input.account) : null;
    if (m) {
      title = { roleTitle: seg.slice(0, 200), phrase: m.phrase, deputy: m.deputy };
      break;
    }
  }
  if (!talk && !title) return { ok: false, why: "nothing_to_prove" };
  const parsed = parseStatedDate(a.words);
  const date = "eventDate" in parsed && parsed.eventDate ? { eventDate: parsed.eventDate, precision: parsed.precision, words: a.words } : null;
  return { ok: true, accountId, editionDay: day, talk, title, date };
}

/** The audit reason of the Verified override on a talk fact (owner, 18 Nov 2026). */
export const TALK_VERIFIED_REASON =
  "Thought leadership (owner, 18 Nov 2026): a talk named on the organiser's programme proves the person's drone work on its own";
