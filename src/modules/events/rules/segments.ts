/**
 * Event segments from the accounts present (S-local-106, owner, 20 Nov 2026).
 *
 * An event series is tagged DFR when a public-safety account is present at any of its editions, and SSP when a
 * private security company is (S-local-102). No such account → no tag. A tag set by hand wins (S-local-60's
 * `event_series.segments`, now null = follow the accounts) until a person resets it.
 *
 * "Present" = the rows of `v_event_accounts`: a speaker's or attendee's current employer plus exhibitors; partners
 * and undone rows are left out, pending rows count. SQL twin: the CASE in `v_event_series_segments`.
 */
import { isPrivateSecurityType } from "@/modules/accounts";
import { accountSegment as segmentOfAccount } from "@/shared/segment";
import { EVENT_SEGMENTS, type EventSegment } from "./vocab";

export type SegmentAccount = { kind: string; agencyType: string | null; hasCompanyChild?: boolean };

/**
 * The segment one account brings to an event, or null (si, dsp, vendor, association, other). Since S-local-107 the
 * SQL twin reads `account.segment`; this follows the shared rule (`@/shared/segment`), so a security group with
 * company children is SSP.
 */
export function accountSegment(a: SegmentAccount): EventSegment | null {
  if (isPrivateSecurityType(a.agencyType)) return "ssp";
  return segmentOfAccount(a);
}

/** The series' segments from the accounts at any of its editions (sorted, no repeats). */
export function seriesSegments(accounts: readonly SegmentAccount[]): EventSegment[] {
  const found = new Set(accounts.map(accountSegment));
  return EVENT_SEGMENTS.filter((s) => found.has(s));
}

/** A hand-set value wins, an empty one ("no tag") included; null follows the accounts. */
export function effectiveSegments(hand: readonly EventSegment[] | null, fromAccounts: readonly EventSegment[]): EventSegment[] {
  return [...(hand ?? fromAccounts)];
}
