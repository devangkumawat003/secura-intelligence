import { describe, expect, it } from "vitest";
import { plainPersonError } from "./errors";

describe("plainPersonError", () => {
  it.each([
    [{ code: "P0002", message: "current job not found" }, /already ended/],
    [{ code: "23505", message: 'duplicate key value violates unique constraint "person_email_unique"' }, /email is already saved/],
    [{ code: "23P01", message: 'conflicting key value violates exclusion constraint "employment_no_overlap"' }, /already have this job/],
    [{ code: "42501", message: "permission denied" }, /permission/],
    [{ code: "XX000", message: "internal stuff" }, /Something went wrong/],
  ])("%o → plain words", (error, expected) => {
    expect(plainPersonError(error)).toMatch(expected);
  });

  it("never returns the raw database message for unknown errors", () => {
    expect(plainPersonError({ code: "XX000", message: "relation public.foo does not exist" })).not.toMatch(/relation/);
  });
});
