import { describe, expect, it } from "vitest";
import { plainProgramError } from "./program-errors";

describe("S-local-44 plainProgramError", () => {
  it.each([
    [{ code: "42501", message: "Not allowed: record.merge" }, "Only an approver or admin can change program links."],
    [{ code: "22023", hint: "other_country", message: "the program account must be in the same country" }, "The account that runs the program must be in the same country."],
    [{ code: "22023", hint: "wrong_proof", message: "x" }, "The proof must be an Initiative fact on this account."],
    [{ code: "P0002", hint: "no_proof", message: "proof fact not found" }, "That fact has no page as proof. Add a quote to it first."],
    [{ code: "22023", hint: "reason", message: "say why" }, "Say why (at least 5 characters)."],
    [{ code: "22023", message: "an account cannot be a member of its own program" }, "An account cannot be a member of its own program."],
    [{ code: "22023", message: "the program link has already ended" }, "This program link has already ended."],
    [{ code: "P0002", message: "program account not found" }, "The account that runs the program no longer exists (it may have been merged)."],
    [{ code: "XX000", message: "boom" }, "Could not save the program link. Try again."],
  ])("%j → %s", (err, words) => {
    expect(plainProgramError(err)).toBe(words);
  });
});
