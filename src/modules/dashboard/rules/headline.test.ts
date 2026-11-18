import { describe, expect, it } from "vitest";
import { dashboardHeadline, oneStepNote, spell, waitingLine } from "./headline";

describe("V7-9 dashboard headline", () => {
  it.each([
    [{ mql: 0, oneStep: 4, parts: { approachable_champion: 4 }, prioritySignals: 2 }, "No MQL yet. Four accounts miss only a champion, and two signals need action this week."],
    [{ mql: 0, oneStep: 0, parts: {}, prioritySignals: 0 }, "No MQL yet."],
    [{ mql: 1, oneStep: 1, parts: { scuba_tier: 1 }, prioritySignals: 0 }, "One MQL ready to hand to sales. One account misses only Tier 1 or 2."],
    [{ mql: 2, oneStep: 3, parts: { approachable_champion: 2, confirmed_dji_dock: 1 }, prioritySignals: 1 }, "Two MQLs ready to hand to sales. Three accounts are one step from qualified, and one signal needs action this week."],
    [{ mql: 0, oneStep: 0, parts: {}, prioritySignals: 12 }, "No MQL yet. 12 signals need action this week."],
  ])("%j", (input, expected) => expect(dashboardHeadline(input)).toBe(expected));

  it("one-step note", () => {
    expect(oneStepNote({ approachable_champion: 4 }, 4)).toBe("All four miss only a champion");
    expect(oneStepNote({ approachable_champion: 1 }, 1)).toBe("It misses only a champion");
    expect(oneStepNote({ approachable_champion: 2, scuba_tier: 1 }, 3)).toBe("2 only a champion, 1 only Tier 1 or 2");
    expect(oneStepNote({}, 0)).toBe("No account is one step away yet.");
  });

  it("waiting line lists non-zero parts", () => {
    expect(waitingLine({ suggestions: 4336, names: 1151, errors: 0, cameBack: 0 })).toBe("4,336 AI suggestions and 1,151 names to match.");
    expect(waitingLine({ suggestions: 1, names: 0, errors: 2, cameBack: 3 })).toBe("1 AI suggestion, 2 processing errors and 3 blocked items came back.");
    expect(waitingLine({ suggestions: 0, names: 0, errors: 0, cameBack: 0 })).toBe("Nothing to review.");
  });

  it("spell", () => {
    expect(spell(10)).toBe("ten");
    expect(spell(1151)).toBe("1,151");
  });
});
