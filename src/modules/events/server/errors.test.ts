import { describe, expect, it } from "vitest";
import { plainEventsError } from "./errors";

describe("plainEventsError", () => {
  it.each([
    [{ code: "23505", message: 'duplicate key value violates unique constraint "community_name_unique"' }, /already exists/],
    [{ code: "23505", message: 'duplicate key value violates unique constraint "community_membership_open"' }, /already a member/],
    [
      { code: "23505", message: 'duplicate key value violates unique constraint "event_appearance_edition_id_person_id_role_key"' },
      /already listed/,
    ],
    [{ code: "P0001", message: "the proof must be a fact about this person" }, /^The proof must be a fact about this person\.$/],
    [{ code: "42501", message: "permission denied" }, /permission/],
  ])("%o → plain words", (error, expected) => {
    expect(plainEventsError(error)).toMatch(expected);
  });

  it("never returns the raw database message for unknown errors", () => {
    expect(plainEventsError({ code: "XX000", message: "relation public.foo does not exist" })).not.toMatch(/relation/);
  });
});
