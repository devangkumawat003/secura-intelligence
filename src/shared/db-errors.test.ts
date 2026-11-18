import { describe, expect, it } from "vitest";
import { ERROR_WORDS, plainCaught, plainError, plainErrorText } from "./db-errors";

describe("plainError", () => {
  it.each([
    [{ code: "57014", message: "canceling statement due to statement timeout" }, ERROR_WORDS.timeout],
    [{ message: "canceling statement due to statement timeout" }, ERROR_WORDS.timeout],
    [{ code: "42501", message: "permission denied for table claim" }, ERROR_WORDS.permission],
    [{ code: "23505", message: 'duplicate key value violates unique constraint "x"' }, ERROR_WORDS.duplicate],
    [{ code: "23514", message: 'new row violates check constraint "c"' }, ERROR_WORDS.badValue],
    [{ code: "PGRST116", message: "JSON object requested, multiple (or no) rows returned" }, ERROR_WORDS.notFound],
    [{ code: "42883", message: "function public.foo(uuid) does not exist" }, ERROR_WORDS.generic],
    [{ code: "P0001", message: 'relation "x" does not exist' }, ERROR_WORDS.generic],
    [{ message: "TypeError: fetch failed" }, ERROR_WORDS.offline],
  ])("%o → plain words", (error, expected) => {
    expect(plainError(error)).toBe(expected);
  });

  it("shows our own RPC sentences as written", () => {
    expect(plainError({ code: "P0001", message: "this suggestion was already decided" })).toBe("This suggestion was already decided.");
  });

  it("uses the fallback for unknown codes and empty errors", () => {
    expect(plainError({ code: "XX000", message: "internal" }, "Could not save.")).toBe("Could not save.");
    expect(plainError(null, "Could not save.")).toBe("Could not save.");
  });

  it("plainErrorText and plainCaught", () => {
    expect(plainErrorText("canceling statement due to statement timeout")).toBe(ERROR_WORDS.timeout);
    expect(plainErrorText(null, "Nope.")).toBe("Nope.");
    expect(plainCaught(new Error("The page is too short to read"))).toBe("The page is too short to read.");
    expect(plainCaught(42, "Nope.")).toBe("Nope.");
  });
});
