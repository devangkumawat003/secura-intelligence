import type { DatePrecision } from "./vocab";
import { plainDate } from "./fact-words";

/**
 * When a fact happened, in the only words the app may use (owner rule, 30 Oct
 * 2026, S-local-12): "since …" / "on …" only for a date a page states in its
 * own words; otherwise when it was SEEN (the earliest supporting page's
 * publish date, else the day we saved it). Pure and client-safe.
 */
export type FactWhenInput = {
  /** Stated event date (only set together with its words). */
  eventDate: string | null;
  datePrecision: DatePrecision | null;
  /** Earliest supporting page: its publish date, else the day we saved it. */
  seenDate: string | null;
  seenFromPublishDate: boolean;
  /** "since" reads naturally for stage facts (the default); other facts say "on" / "in". */
  kind?: "stage" | "other";
};

const day = (iso: string) => iso.slice(0, 10);

/**
 * - stated stage: "since 18 Jun 2026" · "since Jun 2026" · "since 2026"
 * - stated other fact: "on 18 Jun 2026" · "in Jun 2026" · "in 2026"
 * - seen: "seen in an article from 9 Feb 2026" · "seen on a page saved 30 Oct 2026"
 * - nothing: "date not given"
 */
export function factWhen(input: FactWhenInput): string {
  if (input.eventDate) {
    const precision = input.datePrecision ?? "day";
    const when = plainDate(day(input.eventDate), precision);
    if ((input.kind ?? "stage") === "stage") return `since ${when}`;
    return precision === "day" ? `on ${when}` : `in ${when}`;
  }
  if (input.seenDate) {
    const when = plainDate(day(input.seenDate), "day");
    return input.seenFromPublishDate ? `seen in an article from ${when}` : `seen on a page saved ${when}`;
  }
  return "date not given";
}
