import type { LeadMissingPart } from "./qualification";
import type { LeadStatus } from "./vocab";

/**
 * The Leads board (S-local-34, rule 9.12, V7-4). Pure twin of the view
 * `v_lead_board`; the DB parity test (tests/db/s-local-34-lead-board.test.ts)
 * checks they agree.
 *
 * Lead state (the Leads list quick views):
 *  - mql            an open lead (`lead.status` not disqualified; 'qualified' reads MQL)
 *  - disqualified   the latest lead was disqualified
 *  - candidate      no lead, nothing missing (Tier 1/2, Verified DJI dock of its own, approachable champion)
 *  - one_step_away  no lead, exactly one 9.12 part missing, any tier (S-local-77: a Tier 3 or unscored
 *                   account with a live Verified DJI dock and an approachable contact misses only `tier`)
 *  - null           not on the Leads page (two or more parts missing)
 *
 * SQL: `v_lead_standing` (every account with any 9.12 part) and `v_lead_board` (its rows with a state).
 * An account not in `v_lead_standing` misses every part (`NOT_LISTED_MISSING`).
 *
 * Board column, first that applies:
 *  handed_to_sales (open FlytForce/Argus deal, read-only) > in_outreach (MQL with a
 *  contact in a Ready/Running campaign) > ready_to_contact (MQL) > not_now
 *  (disqualified) > researching (candidate, one step away).
 * `replied` and `meeting_booked` stay empty until lemlist reports replies and
 * meetings are logged (outreach sending is not built).
 */

export const LEAD_STATES = ["mql", "one_step_away", "candidate", "disqualified"] as const;
export type LeadState = (typeof LEAD_STATES)[number];

/** The 9.12 parts an account outside `v_lead_standing` misses (no Tier 1/2, no Verified DJI dock, no Champion / Decision maker). */
export const NOT_LISTED_MISSING: readonly LeadMissingPart[] = ["confirmed_dji_dock", "approachable_champion", "tier"];

export const BOARD_COLUMNS = ["researching", "ready_to_contact", "in_outreach", "replied", "meeting_booked", "handed_to_sales", "not_now"] as const;
export type BoardColumnKey = (typeof BOARD_COLUMNS)[number];

export type BoardInput = {
  /** Status of the account's latest lead (an open one first); null = never qualified. */
  leadStatus: LeadStatus | null;
  /** Effective tier (Fit + Intent); null = not scored. */
  tier: number | null;
  /** 9.12 parts still missing (leadCandidate().missing). */
  missing: readonly LeadMissingPart[];
  /** A contact of this account is in a Ready or Running campaign. */
  inActiveCampaign: boolean;
  /** An open deal in FlytForce or Argus (crm_link). */
  hasOpenCrmDeal: boolean;
};

export function leadState(i: Pick<BoardInput, "leadStatus" | "tier" | "missing">): LeadState | null {
  if (i.leadStatus !== null && i.leadStatus !== "disqualified") return "mql";
  if (i.leadStatus === "disqualified") return "disqualified";
  if (i.missing.length === 0) return "candidate";
  if (i.missing.length === 1) return "one_step_away";
  return null;
}

/** The one board column for an account, or null when it is not on the board. */
export function boardColumn(i: BoardInput): BoardColumnKey | null {
  const state = leadState(i);
  if (state === null) return null;
  if (i.hasOpenCrmDeal) return "handed_to_sales";
  if (state === "mql") return i.inActiveCampaign ? "in_outreach" : "ready_to_contact";
  if (state === "disqualified") return "not_now";
  return "researching";
}

/** How many one-step-away accounts miss each part (Dashboard note), counted over every row given. */
export type OneStepParts = Partial<Record<LeadMissingPart, number>>;
export function countOneStepParts(rows: ReadonlyArray<{ state: LeadState | null; missing: readonly LeadMissingPart[] }>): OneStepParts {
  const parts: OneStepParts = {};
  for (const r of rows) {
    const p = r.missing[0];
    if (r.state === "one_step_away" && p && r.missing.length === 1) parts[p] = (parts[p] ?? 0) + 1;
  }
  return parts;
}
