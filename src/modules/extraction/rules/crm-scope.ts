/**
 * What the page reader may keep from a FlytForce call or note (owner decision 19 Nov 2026, S-local-82). Pure, no I/O.
 *
 * Scope: agency facts and job roles only. Kept: dock, stage, money (tenders, grants) and their dates; people rows
 * for the role (job title), the proof type and the champion role (the words must still show it: `checkAnswerSet`).
 * Dropped, and logged in `ai_run.dropped`: a contact status (decided on the Contact record from public proof, never
 * from a private call), any other people field, and anything about the caller's own side (FlytBase / Secura staff
 * or our partners' sales roles named as the agency's people).
 */
export const CRM_CAPTURE_KINDS = ["crm_call", "crm_note"] as const;
export type CrmCaptureKind = (typeof CRM_CAPTURE_KINDS)[number];

export const isCrmCaptureKind = (kind: string | null | undefined): kind is CrmCaptureKind => (CRM_CAPTURE_KINDS as readonly string[]).includes(kind ?? "");

const AGENCY_QUESTIONS = new Set(["dock", "stage", "money", "date"]);
const PEOPLE_FIELDS = new Set(["role", "proofType", "championRole"]);
/** Our own side of the call: the caller is never a fact about the agency. */
const CALLER_SIDE = /\b(?:flytbase|flyt\s?base|secura|nestgen)\b/i;

export type CrmScopeRow = { question: string; field: string; value: string | number; quote: string; person?: string | null };

export type CrmScopeReason = "contact_status" | "people_field" | "question" | "caller_side";

export const CRM_SCOPE_WORDS: Record<CrmScopeReason, string> = {
  contact_status: "a contact status is not taken from a CRM call or note",
  people_field: "only a person's role is taken from a CRM call or note",
  question: "only agency facts are taken from a CRM call or note",
  caller_side: "about our own side of the call, not the agency",
};

/** Keep or drop one row read from a CRM call or note. */
export function crmScopeDecision(row: CrmScopeRow): { keep: true } | { keep: false; reason: CrmScopeReason } {
  if (row.question === "people") {
    if (row.field === "contact_status") return { keep: false, reason: "contact_status" };
    if (!PEOPLE_FIELDS.has(row.field)) return { keep: false, reason: "people_field" };
    if (CALLER_SIDE.test(String(row.value)) || CALLER_SIDE.test(row.quote) || CALLER_SIDE.test(row.person ?? "")) return { keep: false, reason: "caller_side" };
    return { keep: true };
  }
  if (!AGENCY_QUESTIONS.has(row.question)) return { keep: false, reason: "question" };
  return { keep: true };
}

/** Split rows into kept and dropped (with the reason words), for an item of a CRM capture kind; other items pass. */
export function limitCrmAnswers<T extends CrmScopeRow>(rows: T[], captureKind: string | null | undefined): { ok: T[]; dropped: { row: T; reason: string }[] } {
  if (!isCrmCaptureKind(captureKind)) return { ok: rows, dropped: [] };
  const ok: T[] = [];
  const dropped: { row: T; reason: string }[] = [];
  for (const row of rows) {
    const d = crmScopeDecision(row);
    if (d.keep) ok.push(row);
    else dropped.push({ row, reason: CRM_SCOPE_WORDS[d.reason] });
  }
  return { ok, dropped };
}
