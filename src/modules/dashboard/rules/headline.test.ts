import { describe, expect, it } from "vitest";
import { oneStepNote, spell } from "./headline";

describe("V7-9 dashboard headline", () => {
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
