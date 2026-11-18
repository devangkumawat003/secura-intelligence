import { describe, expect, it } from "vitest";
import { validateText, withRefs } from "../rules/ai-text";
import { scoreTextCase, summariseText } from "./text-score";

const NOW = new Date("2026-11-10T00:00:00Z");
const inputs = withRefs([
  { id: "c1", text: "Has 3 DJI Dock 3.", knownDate: "2026-06-01", kind: "fact" },
  { id: "c2", text: "Pilot in 2023.", knownDate: "2023-01-01", kind: "fact" },
]);

describe("AI text eval scorer (V7-10 gate)", () => {
  it("a clean answer passes: citations valid, nothing uncited, limits kept", () => {
    const raw = { text: [{ text: "Docks are in use.", cites: ["F1"] }] };
    const v = validateText("signal_summary", raw, inputs, NOW);
    const s = summariseText("signal_summary", [scoreTextCase("signal_summary", "a", raw, v, inputs, NOW)]);
    expect(s).toMatchObject({ citationsValid: 1, uncited: 0, overLimit: 0, notRecent: 0, rawInvented: 0, writtenCases: 1, gatePassed: true });
  });

  it("an invented ref fails the gate even though the validator dropped it", () => {
    const raw = { text: [{ text: "Docks are in use.", cites: ["F7"] }] };
    const v = validateText("signal_summary", raw, inputs, NOW);
    const s = summariseText("signal_summary", [scoreTextCase("signal_summary", "a", raw, v, inputs, NOW)]);
    expect(s.rawInvented).toBe(1);
    expect(s.gatePassed).toBe(false);
  });

  it("only old facts: nothing kept, written cases below half fails", () => {
    const raw = { text: [{ text: "They piloted.", cites: ["F2"] }] };
    const v = validateText("signal_summary", raw, inputs, NOW);
    const c = scoreTextCase("signal_summary", "a", raw, v, inputs, NOW);
    expect(c.kept).toBe(0);
    expect(summariseText("signal_summary", [c]).why.join()).toMatch(/cases with facts/);
  });
});
