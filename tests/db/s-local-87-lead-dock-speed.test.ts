import { describe, expect, it } from "vitest";
import { loose, runDbTests, serviceClient } from "./helpers";

/**
 * S-local-87 (remediation plan Phase 6): has_future_intent_words with one combined pattern gives the same answer as
 * the per-phrase form it replaced, on every supporting quote of every live dock and stage fact, and on edge cases.
 */
describe.skipIf(!runDbTests)("future-intent words: one pattern = per phrase (S-local-87)", () => {
  it("same answer on every live dock / stage proof", async () => {
    const db = loose(serviceClient());
    const rows: { evidence_id: string; old_answer: boolean; new_answer: boolean }[] = [];
    for (let offset = 0; ; offset += 200) {
      const { data, error } = await db.rpc("future_intent_parity", { p_offset: offset, p_limit: 200 });
      expect(error).toBeNull();
      const page = (data ?? []) as typeof rows;
      rows.push(...page);
      if (page.length < 200) break;
    }
    expect(rows.length).toBeGreaterThan(0);
    expect(rows.filter((r) => r.old_answer !== r.new_answer).map((r) => r.evidence_id)).toEqual([]);
  }, 300_000);

  it.each([
    ["The police will install a DJI Dock next year.", ["will install"], true],
    ["The police installed a DJI Dock.", ["will install"], false],
    ["Wir planen die Beschaffung (a.k.a. plan).", ["planen", "a.k.a"], true],
    ["Évaluera le dock", ["évaluera"], true],
    ["Nothing here", [], false],
    ["Nothing here", ["", "  "], false],
    ["willinstall", ["will install"], false],
  ])("%s", async (text, phrases, want) => {
    const db = loose(serviceClient());
    const [a, b] = await Promise.all([db.rpc("has_future_intent_words", { p_text: text, p_phrases: phrases }), db.rpc("has_future_intent_words_v1", { p_text: text, p_phrases: phrases })]);
    expect(a.error).toBeNull();
    expect(b.error).toBeNull();
    expect(a.data).toBe(want);
    expect(b.data).toBe(want);
  });
});
