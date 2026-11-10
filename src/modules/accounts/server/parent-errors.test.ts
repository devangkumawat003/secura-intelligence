import { describe, expect, it } from "vitest";
import { plainParentError } from "./parent-errors";

// FR-ACCT-2: each refusal of set_account_parent shows plain words, never the raw database text.
describe("plainParentError", () => {
  it.each([
    [{ code: "42501", message: "Not allowed: record.merge" }, "Only an approver or admin can change the parent account."],
    [{ code: "22023", message: "the parent must be in the same country", hint: "other_country" }, "The parent account must be in the same country."],
    [{ code: "P0001", message: "parent hierarchy would form a cycle" }, "That would make a loop: the chosen account is already one of this account's units."],
    [{ code: "22023", message: "an account cannot be its own parent" }, "An account cannot be its own parent."],
    [{ code: "P0002", message: "parent account not found" }, "The chosen parent account no longer exists (it may have been merged). Pick another."],
    [{ code: "P0002", message: "account not found" }, "This account no longer exists (it may have been merged). Reload the page."],
    [{ code: "XX000", message: "connection reset" }, "Could not change the parent account. Try again."],
  ])("%j → %s", (error, words) => {
    expect(plainParentError(error)).toBe(words);
  });
});
