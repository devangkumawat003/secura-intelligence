// Plain words for what add_program_member / end_program_member can refuse (S-local-44). Pure, so it is tested.

export type DbErrorLike = { message?: string | null; code?: string | null; hint?: string | null };

export function plainProgramError(error: DbErrorLike): string {
  const msg = (error.message ?? "").toLowerCase();
  if (error.code === "42501" || msg.startsWith("not allowed")) return "Only an approver or admin can change program links.";
  if (error.hint === "other_country") return "The account that runs the program must be in the same country.";
  if (error.hint === "wrong_proof") return "The proof must be an Initiative fact on this account.";
  if (error.hint === "no_proof") return "That fact has no page as proof. Add a quote to it first.";
  if (error.hint === "reason") return "Say why (at least 5 characters).";
  if (msg.includes("its own program")) return "An account cannot be a member of its own program.";
  if (msg.includes("already ended")) return "This program link has already ended.";
  if (msg.includes("before the start date")) return "The end date is before the start date.";
  if (msg.includes("program account not found")) return "The account that runs the program no longer exists (it may have been merged).";
  if (msg.includes("account not found") || msg.includes("link not found")) return "This record no longer exists. Reload the page.";
  return "Could not save the program link. Try again.";
}
