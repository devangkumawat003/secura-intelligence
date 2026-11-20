/**
 * DFR / SSP (S-local-107, owner, 20 Nov 2026): every tracked account is DFR (a public-safety agency) or SSP (a private
 * security company, decision 27). Pages show All | DFR | SSP tabs (`?seg=`); no value = All (owner: "have All on all
 * pages also").
 *
 * The rule (SQL twin: `private.account_segment_for`, kept on `account.segment` by triggers; a person's choice set with
 * `set_account_segment` wins):
 *   enterprise → ssp; agency → dfr; parent_body → ssp when it has a company (enterprise) child, else dfr;
 *   the partner kinds (vendor, si, dsp, other) → none.
 */
export const SEGMENTS = ["dfr", "ssp"] as const;
export type Segment = (typeof SEGMENTS)[number];

/** Screen words, as on Events (S-local-60). */
export const SEGMENT_LABELS: Record<Segment, string> = { dfr: "DFR", ssp: "SSP" };

/** `?seg=` → a segment, else null (All). */
export function parseSegment(v: string | null | undefined): Segment | null {
  return (SEGMENTS as readonly string[]).includes(v ?? "") ? (v as Segment) : null;
}

export type SegmentInput = { kind: string; hasCompanyChild?: boolean };

/** The account's segment by rule, or null for a partner kind. */
export function accountSegment(a: SegmentInput): Segment | null {
  if (a.kind === "enterprise") return "ssp";
  if (a.kind === "agency") return "dfr";
  if (a.kind === "parent_body") return a.hasCompanyChild ? "ssp" : "dfr";
  return null;
}
