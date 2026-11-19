// The second reader's verdict and reason on a review row (S-local-59, remediation plan Phase 5 item 5).
// Words: VERDICT_LABELS / V7_REVIEW_WORDS.account.verdict (the screen's existing verdict words) and the FR-SIG-8
// reject reasons in REJECT_REASON_LABELS. A hint only: the second reader never decides (FR-SIG-9).
import { REVIEW_COUNT_WORDS } from "@/shared/ui/words-review-counts";
import type { VerifierReasonCode, VerifierVerdict } from "../../rules/answers";
import { REJECT_REASON_LABELS } from "./labels";

const VERDICT_WORDS: Record<VerifierVerdict | "none", string> = {
  ok: "Agrees",
  wrong: "Wrong",
  not_supported: "Not supported",
  missed: "Found by verification", // shown alone, without the "Verification:" prefix
  none: "Not checked",
};

type Row = { verdict: VerifierVerdict | null; verifierReason: VerifierReasonCode | null; verifierNote: string | null };

const lowerFirst = (t: string) => (t ? t.charAt(0).toLowerCase() + t.slice(1) : t);

/**
 * "Second reader: Wrong — about another agency or person. The page is about Antwerp." The row whose verdict is the
 * group's (worst) verdict gives the reason and note; a verdict with no reason (v1, or ok) shows the verdict alone.
 */
export function secondReaderLine(groupVerdict: VerifierVerdict | null, rows: Row[]): { text: string; flagged: boolean } {
  const flagged = groupVerdict === "wrong" || groupVerdict === "not_supported";
  const row = groupVerdict ? (rows.find((r) => r.verdict === groupVerdict && r.verifierReason) ?? rows.find((r) => r.verdict === groupVerdict)) : undefined;
  const reason = flagged && row?.verifierReason ? lowerFirst(REJECT_REASON_LABELS[row.verifierReason]) : null;
  const note = flagged ? (row?.verifierNote?.trim() || null) : null;
  if (groupVerdict === "missed") return { text: VERDICT_WORDS.missed, flagged };
  return { text: REVIEW_COUNT_WORDS.secondReader.line(VERDICT_WORDS[groupVerdict ?? "none"], reason, note), flagged };
}
