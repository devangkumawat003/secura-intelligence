import { describe, expect, it } from "vitest";
import { canonicalDockRow, canonicalDockRows } from "./dock-canonical";

const row = (field: string, value: string | number) => ({ question: "dock" as const, field, value, words: "w", person: null });

describe("canonicalDockRow", () => {
  it.each([
    ["model", "Dock 3", "DJI Dock 3"],
    ["model", "DOCK3", "DJI Dock 3"],
    ["model", "DJI Dock 3", "DJI Dock 3"],
    ["model", "M4TD", "DJI Dock 3"],
    ["model", "Matrice 3TD", "DJI Dock 2"],
    ["model", "drone-in-a-box-systemen", "drone-in-a-box-systemen"],
    ["vendor", "DJIs", "DJI"],
    ["vendor", "DJI Enterprise", "DJI"],
    ["vendor", "Mapture.ai", "Mapture.ai"],
    ["count", "10", 10],
    ["count", "3 sites", "3 sites"],
    ["site", "Leeds", "Leeds"],
  ])("%s %s → %s", (field, value, want) => {
    expect(canonicalDockRow(row(field, value)).value).toBe(want);
  });

  it("leaves other questions alone", () => {
    const r = { question: "stage" as const, field: "stage", value: "Dock 3", words: "w", person: null };
    expect(canonicalDockRow(r)).toBe(r);
  });

  it("counts two spellings of one dock once", () => {
    expect(canonicalDockRows([row("model", "Dock 3"), row("model", "DJI Dock 3"), row("vendor", "DJI")])).toHaveLength(2);
  });
});
