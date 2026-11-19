import { describe, expect, it } from "vitest";
import { toJSONSchema } from "zod/v4/core";
import { z } from "zod";
import { looseInt, searchKindsInput } from "./tool-inputs";

describe("looseInt (19 Nov 2026: k sent as \"10\" failed search_database)", () => {
  const k = looseInt(1, 25).default(10);
  it.each([
    [10, 10],
    ["10", 10],
    [" 7 ", 7],
    [3.9, 3],
    [50, 25],
    ["0", 1],
    [-4, 1],
    [undefined, 10],
  ])("%j → %j", (input, expected) => {
    expect(k.parse(input)).toBe(expected);
  });

  it.each([["ten"], [Number.NaN], [{}]])("%j is not a number → the call fails", (input) => {
    expect(k.safeParse(input).success).toBe(false);
  });

  it("the model still sees a number in the tool's JSON schema", () => {
    const schema = toJSONSchema(z.object({ k }), { target: "draft-7", io: "input" });
    const prop = schema.properties?.k;
    expect(typeof prop === "object" ? prop.type : null).toMatch(/^(number|integer)$/);
  });
});

describe("searchKindsInput", () => {
  it.each([[["person", "account", "page"]], [["people", "contact", "fact"]], [["anything"]], [[]]])("accepts %j", (kinds) => {
    expect(searchKindsInput.safeParse(kinds).success).toBe(true);
  });

  it("names the exact kinds in its description", () => {
    expect(searchKindsInput.description).toContain("person, event, tender, country_fact, kundli, suggestion");
  });
});
