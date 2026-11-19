/**
 * Contact status from accepted data (rule 9.6, owner 19 Nov 2026 "Yes, build it"; owner decision 23, S-local-96), pure.
 * No reader prompt proposes a contact status yet, so the Auto-accept contact lane set nobody. This rule suggests one
 * from facts already on the account; the Auto-accept job sets it through `add_contact` / `set_contact_status` (origin
 * `rule`, with the fact it rests on), inside the account's batch, so Keep / Undo covers it. No clock: callers pass `now`.
 *
 * - **Champion**: a live, Verified (`coalesce(confidence_override, confidence)`) fact about this person at THIS account
 *   that proves drone work: a person_role whose value says `championRole: running` and whose words show drone work
 *   (a supporting quote, the fact's title, the job title or another fact of the person there names drones, BVLOS or
 *   DFR; spot-check 19 Nov 2026: a "running" fact whose only quote was about the fire zone in general), or an appearance where the person
 *   spoke (speaker / panellist / keynote) at a drone event within 24 months (owner, 18 Nov 2026: speaking is thought
 *   leadership). The DB guard (`contact_has_proof`: a Verified person_role / appearance fact) passes by construction.
 * - **Decision maker**: a person_role fact (Verified or Likely, live) whose own title (`roleTitle`, the words on a saved
 *   page) names the head or deputy head of the agency (`@/shared/agency-head-titles`). A title from the job record
 *   alone (no fact) never counts: we never set a status from a title with no page behind it.
 * - Both need a current job at the account (no end date, or an end date still ahead).
 * - Never: over a status a person set (origin manual), over one a person kept or undid on this account, for a blocked
 *   person, over Not relevant, a lower status than the current one, or Not relevant / Drone advocate.
 */

import { foldName } from "@/shared/name-fold";
import { DEPUTY_WORDS, HEAD_TITLES, NOT_HEAD_WORDS, type HeadTitleEntry } from "@/shared/agency-head-titles";
import { namesDrone } from "./stage-guard";

export type RuleStatus = "champion" | "decision_maker";
export type AnyContactStatus = "champion" | "decision_maker" | "drone_advocate" | "not_relevant";
type Confidence = "verified" | "likely" | "single_weak_source" | "sources_disagree" | string;

/** One person_role or appearance fact about this person at this account. */
export type StatusFact = {
  claimId: string;
  type: "person_role" | "appearance";
  /** `coalesce(confidence_override, confidence)`. */
  confidence: Confidence;
  /** Not archived. */
  live: boolean;
  roleTitle?: string | null;
  championRole?: string | null;
  /** Appearance facts: the summary ("Speaker at DroneExpo 2026 …"). */
  summary?: string | null;
  /** The day the fact is about: its stated event date, else its newest supporting page's publish date (YYYY-MM-DD). */
  date: string | null;
  /** The day a job check from this fact would get (S-local-61 `job_check_date`: newest supporting page's publish date, else the event date). */
  checkDate: string | null;
  /** The fact's supporting quotes. */
  quotes?: readonly string[];
};

export type StatusJob = { employmentId: string; endDate: string | null; lastVerifiedAt: string | null; title?: string | null };
export type StatusAccount = { agencyType: string | null; name: string; countryCode: string | null };
export type CurrentContact = {
  status: AnyContactStatus | null;
  origin: "manual" | "ai" | "rule" | null;
  /** A person kept or undid an automatic contact status of this person at this account. */
  reviewedByPerson: boolean;
};

export type StatusSuggestion =
  | { status: RuleStatus; basisClaimId: string; why: "running" | "speaker" | "head_title"; matched: string; deputy: boolean }
  | { status: null; why: StatusSkip };

export type StatusSkip =
  | "no_current_job"
  | "no_basis"
  | "blocked"
  | "set_by_person"
  | "decided_by_person"
  | "not_relevant"
  | "already_set";

const STATUS_RANK: Record<AnyContactStatus, number> = { not_relevant: 0, drone_advocate: 1, decision_maker: 2, champion: 3 };
export const contactStatusRank = (s: AnyContactStatus | null): number => (s ? STATUS_RANK[s] : -1);

export const SPEAKER_MONTHS = 24;
const SPOKE = /(^|[^\p{L}])(speaker|speakers|panel+ist|panel+ists|keynote|presenter)([^\p{L}]|$)/iu;

const pad = (s: string | null | undefined) => ` ${foldName(s ?? "").replace(/\s+/g, " ").trim()} `;
const DEPUTY = DEPUTY_WORDS.map((w) => pad(w).trim()).filter(Boolean);
const NOT_HEAD = NOT_HEAD_WORDS.map(pad).filter((w) => w.trim());
const LEADING_ARTICLES = ["the", "le", "la", "de", "der", "die", "het", "el", "il"];
const ENTRIES = [...HEAD_TITLES].map((e) => ({ ...e, padded: pad(e.phrase) })).sort((a, b) => b.padded.length - a.padded.length);

function monthsBefore(now: Date, months: number): number {
  const d = new Date(now);
  d.setUTCMonth(d.getUTCMonth() - months);
  return d.getTime();
}

const dayMs = (iso: string | null | undefined): number | null => {
  if (!iso) return null;
  const t = Date.parse(iso.length === 10 ? `${iso}T00:00:00Z` : iso);
  return Number.isFinite(t) ? t : null;
};

function inScope(entry: HeadTitleEntry, account: StatusAccount): boolean {
  if (entry.agencyTypes && !(account.agencyType && entry.agencyTypes.includes(account.agencyType))) return false;
  if (entry.countries && !(account.countryCode && entry.countries.includes(account.countryCode.toUpperCase()))) return false;
  if (entry.accountNameHas) {
    const name = pad(account.name);
    if (!entry.accountNameHas.some((w) => name.includes(pad(w)))) return false;
  }
  return true;
}

/** The title without leading deputy / acting words and articles (for `exact` entries). */
function core(title: string): { text: string; deputy: boolean } {
  let words = title.trim().split(" ").filter(Boolean);
  let deputy = false;
  for (let changed = true; changed && words.length > 1; ) {
    changed = false;
    const first = words[0] ?? "";
    if (DEPUTY.includes(first)) {
      deputy = true;
      words = words.slice(1);
      changed = true;
    } else if (LEADING_ARTICLES.includes(first)) {
      words = words.slice(1);
      changed = true;
    }
  }
  return { text: ` ${words.join(" ")} `, deputy };
}

/**
 * The head-title entry a job title names at this account, or null. Longest phrase first; whole phrases only;
 * `NOT_HEAD_WORDS` anywhere refuse the title.
 */
export function matchHeadTitle(title: string | null | undefined, account: StatusAccount): { phrase: string; lang: string; deputy: boolean } | null {
  const t = pad(title);
  if (!t.trim()) return null;
  if (NOT_HEAD.some((w) => t.includes(w))) return null;
  const c = core(t);
  for (const entry of ENTRIES) {
    if (!inScope(entry, account)) continue;
    if (entry.exact) {
      if (c.text === entry.padded) return { phrase: entry.phrase, lang: entry.lang, deputy: entry.deputy === true || c.deputy };
      continue;
    }
    if (!t.includes(entry.padded)) continue;
    const phrase = entry.padded.trim();
    const deputy = entry.deputy === true || DEPUTY.some((d) => t.includes(` ${d} ${phrase} `));
    return { phrase: entry.phrase, lang: entry.lang, deputy };
  }
  return null;
}

/** A published programme may name a talk up to this many months ahead (S-local-97). */
export const SPEAKER_MONTHS_AHEAD = 12;

/**
 * An appearance fact that shows the person speaking at a drone event within `SPEAKER_MONTHS` (or on a published
 * programme up to `SPEAKER_MONTHS_AHEAD` ahead): the summary says they spoke, and the summary or the proof words name
 * drones, a dock, BVLOS or DFR.
 */
export function spokeAtDroneEvent(f: Pick<StatusFact, "type" | "summary" | "date" | "quotes">, now: Date): boolean {
  if (f.type !== "appearance") return false;
  const s = f.summary ?? "";
  if (!SPOKE.test(s) || !(namesDrone(s) || (f.quotes ?? []).some(namesDroneWork))) return false;
  const at = dayMs(f.date);
  return at !== null && at >= monthsBefore(now, SPEAKER_MONTHS) && at <= monthsBefore(now, -SPEAKER_MONTHS_AHEAD);
}

const DRONE_WORK = /(^|[^\p{L}])(bvlos|dfr|drone as first responder)([^\p{L}]|$)/iu;
/** Words that name drones, a dock, BVLOS or DFR (shared with the event-talk rule). */
export const namesDroneWork = (w: string | null | undefined): boolean => !!w && (namesDrone(w) || DRONE_WORK.test(w));

/** A "running" fact shows drone work: its quotes or title, the job title, or another live fact of the person here. */
export function showsDroneWork(f: StatusFact, all: readonly StatusFact[], jobTitle: string | null | undefined): boolean {
  if ((f.quotes ?? []).some(namesDroneWork) || namesDroneWork(f.roleTitle) || namesDroneWork(jobTitle)) return true;
  return all.some((o) => o.live && o.claimId !== f.claimId && (namesDroneWork(o.roleTitle) || namesDroneWork(o.summary)));
}

export function jobIsCurrent(job: StatusJob | null, now: Date): job is StatusJob {
  if (!job) return false;
  const end = dayMs(job.endDate);
  return end === null || end > now.getTime();
}

/**
 * The suggested status for one person at one account, or why none. Champion before Decision maker; among facts of a
 * kind, the newest first (then the claim id, for a stable answer).
 */
export function suggestContactStatus(input: {
  facts: readonly StatusFact[];
  job: StatusJob | null;
  account: StatusAccount;
  current: CurrentContact | null;
  personBlocked: boolean;
  now: Date;
}): StatusSuggestion {
  const { facts, account, current, now } = input;
  if (!jobIsCurrent(input.job, now)) return { status: null, why: "no_current_job" };
  const live = facts
    .filter((f) => f.live)
    .sort((a, b) => (dayMs(b.date) ?? -Infinity) - (dayMs(a.date) ?? -Infinity) || (a.claimId < b.claimId ? -1 : a.claimId > b.claimId ? 1 : 0));

  let pick: Extract<StatusSuggestion, { status: RuleStatus }> | null = null;
  for (const f of live) {
    if (f.confidence !== "verified") continue;
    if (f.type === "person_role" && f.championRole === "running" && showsDroneWork(f, live, input.job?.title)) {
      pick = { status: "champion", basisClaimId: f.claimId, why: "running", matched: f.roleTitle ?? "running", deputy: false };
      break;
    }
    if (spokeAtDroneEvent(f, now)) {
      pick = { status: "champion", basisClaimId: f.claimId, why: "speaker", matched: f.summary ?? "", deputy: false };
      break;
    }
  }
  if (!pick) {
    for (const f of live) {
      if (f.type !== "person_role" || (f.confidence !== "verified" && f.confidence !== "likely")) continue;
      const m = matchHeadTitle(f.roleTitle, account);
      if (m) {
        pick = { status: "decision_maker", basisClaimId: f.claimId, why: "head_title", matched: m.phrase, deputy: m.deputy };
        break;
      }
    }
  }
  if (!pick) return { status: null, why: "no_basis" };
  if (input.personBlocked) return { status: null, why: "blocked" };
  if (current?.origin === "manual") return { status: null, why: "set_by_person" };
  if (current?.reviewedByPerson) return { status: null, why: "decided_by_person" };
  if (current?.status === "not_relevant") return { status: null, why: "not_relevant" };
  if (contactStatusRank(current?.status ?? null) >= contactStatusRank(pick.status)) return { status: null, why: "already_set" };
  return pick;
}

/** The job needs a check: never checked, or last checked more than `maxMonths` ago. */
export function jobNeedsCheck(lastVerifiedAt: string | null, now: Date, maxMonths = 12): boolean {
  const at = dayMs(lastVerifiedAt);
  return at === null || at < monthsBefore(now, maxMonths);
}

/**
 * The fact a job check comes from (S-local-61): the live fact (not Sources disagree) with the newest dated page, when
 * that day is within `maxMonths` and not in the future. Null when no fact is dated recently enough: the job is left
 * alone and the MQL does not pass, which is right.
 */
export function jobCheckFact(facts: readonly StatusFact[], now: Date, maxMonths = 12): { claimId: string; day: string } | null {
  const from = monthsBefore(now, maxMonths);
  let best: { claimId: string; day: string; at: number } | null = null;
  for (const f of facts) {
    if (!f.live || f.confidence === "sources_disagree") continue;
    const at = dayMs(f.checkDate);
    if (at === null || at < from || at > now.getTime() + 86_400_000) continue;
    if (!best || at > best.at || (at === best.at && f.claimId < best.claimId)) best = { claimId: f.claimId, day: f.checkDate ?? "", at };
  }
  return best ? { claimId: best.claimId, day: best.day } : null;
}

/** The audit reason the job writes with the status (plain words; the History tab shows it). */
export function ruleReason(s: Extract<StatusSuggestion, { status: RuleStatus }>): string {
  if (s.why === "running") return "Set automatically: a Verified fact says this person runs the drone programme here";
  if (s.why === "speaker") return "Set automatically: a Verified fact says this person spoke at a drone event in the last 24 months";
  return `Set automatically: the job title on the proof page names the ${s.deputy ? "deputy head" : "head"} of the agency ("${s.matched}")`;
}
