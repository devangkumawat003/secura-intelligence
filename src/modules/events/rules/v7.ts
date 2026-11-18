/**
 * Pure rules for the V7 Events screens (V7-6, S-local-38). No I/O; unit-tested.
 * Dates are ISO strings (yyyy-mm-dd); `today` is passed in so tests are stable.
 */
import type { EditionStatus, ParticipationDecision, ParticipationKind } from "./vocab";

export type EditionLike = {
  id: string;
  status: EditionStatus;
  startDate: string | null;
  endDate: string | null;
  year: number | null;
};

/** The day an edition ends (end date, else start date), or null when no date is known. */
export const endedOn = (e: Pick<EditionLike, "startDate" | "endDate">): string | null => e.endDate ?? e.startDate;

/** Past: status Past, or its end date is before today. */
export function isPastEdition(e: EditionLike, today: string): boolean {
  if (e.status === "past") return true;
  const end = endedOn(e);
  if (end) return end < today;
  return e.year !== null && e.year < Number(today.slice(0, 4));
}

/** Upcoming: Expected or Confirmed and not past (same rule as v_event_reach's next edition). */
export function isUpcomingEdition(e: EditionLike, today: string): boolean {
  return (e.status === "expected" || e.status === "confirmed") && !isPastEdition(e, today);
}

/** Sort key: start date, else 1 Jan of its year, else far future (unknown last). */
const sortKey = (e: EditionLike) => e.startDate ?? (e.year ? `${e.year}-01-01` : "9999-12-31");

/** Soonest first, unknown dates last. */
export const bySoonest = (a: EditionLike, b: EditionLike) => sortKey(a).localeCompare(sortKey(b));
/** Newest first. */
export const byNewest = (a: EditionLike, b: EditionLike) => sortKey(b).localeCompare(sortKey(a));

/** The latest past edition of a list ("last time"), or null. */
export function latestPast<T extends EditionLike>(editions: T[], today: string): T | null {
  return [...editions].filter((e) => isPastEdition(e, today)).sort(byNewest)[0] ?? null;
}

/** The next upcoming edition of a list, or null. */
export function nextUpcoming<T extends EditionLike>(editions: T[], today: string): T | null {
  return [...editions].filter((e) => isUpcomingEdition(e, today)).sort(bySoonest)[0] ?? null;
}

/** The edition before `current` in the same series (by date), or null. */
export function previousEdition<T extends EditionLike>(editions: T[], current: EditionLike): T | null {
  const key = sortKey(current);
  return [...editions].filter((e) => e.id !== current.id && sortKey(e) < key).sort(byNewest)[0] ?? null;
}

/** "Go: Exhibit (stand)", "No-Go", "Not decided": the Go/No-Go cell. */
export function goNoGoText(
  decision: ParticipationDecision | null | undefined,
  kind: ParticipationKind | null | undefined,
  words: { decision: Record<ParticipationDecision, string>; kind: Record<ParticipationKind, string> },
): string {
  const d = decision ?? "undecided";
  if (d === "go" && kind && kind !== "not_attending") return `${words.decision.go}: ${words.kind[kind]}`;
  return words.decision[d];
}

export type OutcomeState = "undecided" | "no_go" | "before" | "measured";

/**
 * Event ROI is shown after the event and only when we took part (board
 * V7_EditionOutcome): Go with a way of taking part other than Not attending.
 */
export function outcomeState(input: { decision: ParticipationDecision | null; kind: ParticipationKind | null; eventOver: boolean }): OutcomeState {
  const d = input.decision ?? "undecided";
  // Maybe is not a decision to take part yet: nothing to measure (S-local-60).
  if (d === "undecided" || d === "maybe") return "undecided";
  if (d === "no_go" || input.kind === "not_attending") return "no_go";
  return input.eventOver ? "measured" : "before";
}

/** Contacts who appear at two or more editions (board V7_Series "Contacts who come back"). */
export function returningContacts<T extends { personId: string; editionId: string }>(appearances: T[]): Array<{ personId: string; editions: number }> {
  const seen = new Map<string, Set<string>>();
  for (const a of appearances) seen.set(a.personId, (seen.get(a.personId) ?? new Set()).add(a.editionId));
  return [...seen.entries()]
    .filter(([, eds]) => eds.size >= 2)
    .map(([personId, eds]) => ({ personId, editions: eds.size }))
    .sort((a, b) => b.editions - a.editions || a.personId.localeCompare(b.personId));
}

/** A budget as "12,000 EUR"; null when no budget. */
export function money(amount: number | null, currency: string | null): string | null {
  if (amount === null) return null;
  return `${amount.toLocaleString("en-GB", { maximumFractionDigits: 2 })}${currency ? ` ${currency}` : ""}`;
}
