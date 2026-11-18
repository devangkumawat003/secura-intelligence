import { describe, expect, it } from "vitest";
import { CHAMPION_ERRORS, plainChampionError } from "./errors";

describe("plainChampionError", () => {
  it.each([
    [{ code: "P0001", hint: "not_confirmed", message: "only a proven fact…" }, {}, CHAMPION_ERRORS.notProven],
    [{ code: "P0001", hint: "person_blocked", message: "this person is blocked…" }, {}, CHAMPION_ERRORS.personBlocked],
    [{ code: "23505", message: "duplicate key" }, {}, CHAMPION_ERRORS.duplicate],
    [{ code: "42501", message: "permission denied" }, { approverOnly: true }, CHAMPION_ERRORS.approverOnly],
    [{ code: "42501", message: "permission denied" }, {}, CHAMPION_ERRORS.noPermission],
    [{ code: "P0002", message: "champion not found" }, {}, CHAMPION_ERRORS.notFound],
    [{ code: "23514", message: "check" }, {}, CHAMPION_ERRORS.badValue],
    [{ code: "P0001", message: "the proof must be a fact about this person's role or appearance" }, {}, "The proof must be a fact about this person's role or appearance."],
    [{}, {}, "Something went wrong. Try again."],
    [{ code: "57014", message: "canceling statement due to statement timeout" }, {}, "This took too long. Try again."],
    [{ code: "XX000", message: "relation \"x\" does not exist" }, {}, "Something went wrong. Try again."],
  ])("%o → plain words", (error, opts, expected) => {
    expect(plainChampionError(error, opts)).toBe(expected);
  });
});
