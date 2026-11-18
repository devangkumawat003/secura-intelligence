import { describe, expect, it } from "vitest";
import { checkQuote } from "@/modules/extraction";
import { wordsAroundName } from "./proof";

const at = (text: string, name: string) => {
  const i = text.indexOf(name);
  return wordsAroundName(text, i, i + name.length);
};

describe("wordsAroundName (S-local-63)", () => {
  it.each([
    ["line with name and role", "Programme\nPanel: drones in policing. Moderator: Jan Jansen, Politie\nLunch", "Jan Jansen", "Panel: drones in policing. Moderator: Jan Jansen, Politie"],
    ["name alone, role on the next line", "Speakers\nJan Jansen\nDrone lead, Politie Antwerpen\nPiet Peeters", "Jan Jansen", "Jan Jansen Drone lead, Politie Antwerpen"],
    ["long line is cut at word edges", `${"word ".repeat(60)}Jan Jansen spoke ${"more ".repeat(60)}`, "Jan Jansen", null],
    ["bad offsets", "abc", "zzz", ""],
  ])("%s", (_, text, name, expected) => {
    const w = at(text, name);
    if (expected !== null) expect(w).toBe(expected);
    if (w) {
      expect(w).toContain(name);
      expect(checkQuote({ pageText: text, quote: w }).found).toBe(true);
      expect(w.length).toBeLessThanOrEqual(160 + 200 + name.length);
      expect(w.startsWith("word") || w.startsWith("Jan") || w.startsWith("Panel") || w.startsWith("Programme")).toBe(true);
    }
  });
});
