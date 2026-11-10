// Plain words for what set_account_parent can refuse (FR-ACCT-2). Pure, so it is tested.

export type DbErrorLike = { message?: string | null; code?: string | null; hint?: string | null };

export function plainParentError(error: DbErrorLike): string {
  const msg = (error.message ?? "").toLowerCase();
  if (error.code === "42501" || msg.startsWith("not allowed")) return "Only an approver or admin can change the parent account.";
  if (error.hint === "other_country" || msg.includes("same country")) return "The parent account must be in the same country.";
  if (msg.includes("cycle")) return "That would make a loop: the chosen account is already one of this account's units.";
  if (msg.includes("its own parent")) return "An account cannot be its own parent.";
  if (msg.includes("parent account not found")) return "The chosen parent account no longer exists (it may have been merged). Pick another.";
  if (msg.includes("account not found")) return "This account no longer exists (it may have been merged). Reload the page.";
  return "Could not change the parent account. Try again.";
}
