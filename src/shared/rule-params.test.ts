import { describe, expect, it } from "vitest";
import { z } from "zod";
import { deepMerge, loadRuleParams, parseRuleParams, RuleParamsError } from "./rule-params";

const schema = z.object({ a: z.number(), nested: z.object({ x: z.number(), y: z.number() }), list: z.array(z.string()) });
const defaults = { a: 1, nested: { x: 1, y: 2 }, list: ["d"] };

/** A fake supabase client: `.from().select()…maybeSingle()` resolves to `result`. */
function fakeDb(result: { data: unknown; error: { message: string } | null }) {
  const chain: Record<string, unknown> = {};
  for (const m of ["select", "eq", "lte", "or", "order", "limit"]) chain[m] = () => chain;
  chain.maybeSingle = () => Promise.resolve(result);
  return { from: () => chain } as never;
}

describe("rule params (remediation plan Phase 6)", () => {
  it("deep-merges objects and replaces arrays", () => {
    expect(deepMerge(defaults, { nested: { y: 5 }, list: ["a", "b"] })).toEqual({ a: 1, nested: { x: 1, y: 5 }, list: ["a", "b"] });
    expect(deepMerge(defaults, undefined)).toEqual(defaults);
  });

  it("a partial row keeps the defaults of what it leaves out (no NaN from a shallow merge)", () => {
    expect(parseRuleParams("scoring", schema, { nested: { x: 9 } }, defaults)).toEqual({ a: 1, nested: { x: 9, y: 2 }, list: ["d"] });
  });

  it("a bad row throws, naming the rule, version and field — never falls back", () => {
    expect(() => parseRuleParams("radar", schema, { nested: { x: "nine" } }, defaults, 4)).toThrow(RuleParamsError);
    expect(() => parseRuleParams("radar", schema, { nested: { x: "nine" } }, defaults, 4)).toThrow(/rule_version 'radar' v4 has bad params \(nested\.x/);
    expect(() => parseRuleParams("radar", schema, [1, 2], defaults)).toThrow(/must be an object/);
  });

  it("loads the live row, and the defaults / null / an error when there is none", async () => {
    const live = await loadRuleParams(fakeDb({ data: { id: "r1", version: 3, params: { a: 7 } }, error: null }), "x", schema, { defaults });
    expect(live).toEqual({ params: { ...defaults, a: 7 }, ruleVersionId: "r1", version: 3 });
    expect((await loadRuleParams(fakeDb({ data: null, error: null }), "x", schema, { defaults })).params).toEqual(defaults);
    expect(await loadRuleParams(fakeDb({ data: null, error: null }), "x", schema, { defaults, missing: "null" })).toBeNull();
    await expect(loadRuleParams(fakeDb({ data: null, error: null }), "x", schema, { defaults, missing: "throw" })).rejects.toThrow("No live rule_version 'x'");
    await expect(loadRuleParams(fakeDb({ data: null, error: { message: "boom" } }), "x", schema, { defaults })).rejects.toThrow("could not be read: boom");
    await expect(loadRuleParams(fakeDb({ data: { id: "r", version: 2, params: { a: "x" } }, error: null }), "x", schema, { defaults })).rejects.toThrow(RuleParamsError);
  });
});
