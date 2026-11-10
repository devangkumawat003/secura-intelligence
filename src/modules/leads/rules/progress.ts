import {
  DISQUALIFY_REASONS,
  type DisqualifyReason,
  type LeadActivity,
  type LeadStatus,
} from "./vocab";

/**
 * FR-LOOP-5 (v0.3, S-6 pending): a qualified lead moves forward only from
 * activity: Qualified → Contacted → Interested (genuine reply) → Meeting →
 * Pipeline entry. It never moves backwards. Disqualified at any point with a
 * reason (9.12). Pipeline entry and Disqualified are terminal.
 * Skipping ahead is allowed (a meeting can be held without a logged reply).
 */

/** Forward order of the ladder; `disqualified` is a side exit, not a rung. */
const LADDER: readonly LeadStatus[] = ["qualified", "contacted", "interested", "meeting", "pipeline_entry"];
const rung = (s: LeadStatus) => LADDER.indexOf(s);

const TERMINAL: ReadonlySet<LeadStatus> = new Set<LeadStatus>(["pipeline_entry", "disqualified"]);
export const isTerminal = (status: LeadStatus) => TERMINAL.has(status);

/**
 * Open lead (FR-LOOP-4 "one open lead per account and program"; G.2 partial
 * UNIQUE; feeds `v_suppression_effective`, 9.9). ASSUMPTION: only
 * Disqualified closes a lead. A pipeline entry is still an open relationship
 * (the deal now lives in the CRM), so it keeps suppressing new leads and briefs.
 */
export const isOpenLead = (status: LeadStatus) => status !== "disqualified";

export type TransitionResult = { allowed: true } | { allowed: false; reason: string };

/** Forward-only move along the ladder. Use `disqualify()` to leave it. */
export function canAdvance(from: LeadStatus, to: LeadStatus): TransitionResult {
  if (isTerminal(from)) return { allowed: false, reason: `${from} is final` };
  if (to === "disqualified") return { allowed: false, reason: "disqualify needs a reason; use disqualify()" };
  if (rung(to) <= rung(from)) return { allowed: false, reason: `a lead never moves backwards (${from} → ${to})` };
  return { allowed: true };
}

export type DisqualifyInput = { from: LeadStatus; reason: string | null | undefined; note?: string | null };

export type DisqualifyResult =
  | { ok: true; reason: DisqualifyReason; note: string | null }
  | { ok: false; error: "terminal" | "reason_required" | "unknown_reason" | "note_required" };

const isDisqualifyReason = (r: string): r is DisqualifyReason =>
  (DISQUALIFY_REASONS as readonly string[]).includes(r);

/** Disqualify at any non-terminal point, with a reason; `other` needs a note (9.12). */
export function disqualify(input: DisqualifyInput): DisqualifyResult {
  if (isTerminal(input.from)) return { ok: false, error: "terminal" };
  const reason = input.reason?.trim() ?? "";
  if (reason.length === 0) return { ok: false, error: "reason_required" };
  if (!isDisqualifyReason(reason)) return { ok: false, error: "unknown_reason" };
  const note = input.note?.trim() ?? "";
  if (reason === "other" && note.length === 0) return { ok: false, error: "note_required" };
  return { ok: true, reason, note: note.length > 0 ? note : null };
}

/** The status each activity proves (FR-LOOP-5). */
export const ACTIVITY_STATUS: Record<LeadActivity, LeadStatus> = {
  sent: "contacted",
  genuine_reply: "interested",
  meeting_held: "meeting",
  crm_pipeline_entry: "pipeline_entry",
};

/**
 * New status after an activity: moves forward only, never backwards, and
 * never moves a disqualified lead. Returns `current` when nothing changes.
 */
export function progressFromActivity(current: LeadStatus, activity: LeadActivity): LeadStatus {
  const target = ACTIVITY_STATUS[activity];
  return canAdvance(current, target).allowed ? target : current;
}
