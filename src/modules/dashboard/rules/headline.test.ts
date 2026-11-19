import { describe, expect, it } from "vitest";
import { dashboardHeadline, oneStepNote, spell } from "./headline";

describe("V7-9 dashboard headline", () => {
  it.each([
    [{ mql: 0, oneStep: 4, parts: { approachable_champion: 4 }, prioritySignals: 2 }, "No MQL yet. Four accounts miss only a champion, and there are two Priority signals."],
    [{ mql: 0, oneStep: 0, parts: {}, prioritySignals: 0 }, "No MQL yet."],
    [{ mql: 1, oneStep: 1, parts: { tier: 1 }, prioritySignals: 0 }, "One MQL ready to hand to sales. One account misses only Tier 1 or 2."],
    [{ mql: 2, oneStep: 3, parts: { approachable_champion: 2, confirmed_dji_dock: 1 }, prioritySignals: 1 }, "Two MQLs ready to hand to sales. Three accounts have 1 criterion missing, and there is one Priority signal."],
    [{ mql: 0, oneStep: 0, parts: {}, prioritySignals: 12 }, "No MQL yet. There are 12 Priority signals."],
  ])("%j", (input, expected) => expect(dashboardHeadline(input)).toBe(expected));

  it("one-step note", () => {
    expect(oneStepNote({ approachable_champion: 4 }, 4)).toBe("All four miss only a champion");
    expect(oneStepNote({ approachable_champion: 1 }, 1)).toBe("It misses only a champion");
    expect(oneStepNote({ approachable_champion: 2, tier: 1 }, 3)).toBe("2 only a champion, 1 only Tier 1 or 2");
    expect(oneStepNote({}, 0)).toBe("No account has 1 criterion missing yet.");
  });

  it("spell", () => {
    expect(spell(10)).toBe("ten");
    expect(spell(1151)).toBe("1,151");
  });
});
