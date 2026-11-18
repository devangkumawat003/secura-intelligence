// Database errors from the champion RPCs in plain words (never a raw DB error).
type DbError = { code?: string | null; message?: string | null; hint?: string | null };

const sentence = (s: string) => (s ? s.charAt(0).toUpperCase() + s.slice(1).replace(/\.?$/, ".") : s);

export const CHAMPION_ERRORS = {
  notProven:
    "This fact is not proven yet. A job title alone is not enough. Prove their role in the drone program with a quote first.",
  duplicate: "There is already a champion record for this person at this agency.",
  approverOnly: "Only an approver or admin can do this.",
  noPermission: "You don't have permission to do this.",
  notFound: "That record no longer exists. Reload the page and try again.",
  badValue: "One of the values is not allowed. Check the form and try again.",
  personBlocked: "This person is blocked. Unblock them on their page (or on the Blocked page) first.",
  noVerifiedProof: "Champion needs a Verified fact about their drone work at this account. Add or check that fact first.",
  answerMismatch: "That AI suggestion is not about this contact.",
} as const;

export function plainChampionError(error: DbError, opts: { approverOnly?: boolean } = {}): string {
  if (error.hint === "not_confirmed") return CHAMPION_ERRORS.notProven;
  if (error.hint === "person_blocked") return CHAMPION_ERRORS.personBlocked;
  if (error.hint === "no_verified_proof") return CHAMPION_ERRORS.noVerifiedProof;
  if (error.hint === "answer_mismatch") return CHAMPION_ERRORS.answerMismatch;
  switch (error.code) {
    case "42501":
      return opts.approverOnly ? CHAMPION_ERRORS.approverOnly : CHAMPION_ERRORS.noPermission;
    case "23505":
      return CHAMPION_ERRORS.duplicate;
    case "P0002":
    case "23503":
      return CHAMPION_ERRORS.notFound;
    case "23514":
    case "22P02":
    case "22023":
      return CHAMPION_ERRORS.badValue;
    default:
      return error.message ? sentence(error.message) : "Something went wrong.";
  }
}
