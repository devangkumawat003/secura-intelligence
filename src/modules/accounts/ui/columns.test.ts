import { describe, expect, it } from "vitest";
import { clampWidth, DEFAULT_PREFS, gridTemplate, parsePrefs, resetWidth, setShown, setWidth, visibleColumns } from "./columns";

describe("Accounts table columns (S-local-18)", () => {
  it("defaults hide Warm introduction and CRM, keep Account first", () => {
    const keys = visibleColumns(DEFAULT_PREFS).map((c) => c.key);
    expect(keys[0]).toBe("account");
    expect(keys).not.toContain("wayIn");
    expect(keys).not.toContain("crm");
  });
  it.each([
    ["account", 50, 200],
    ["account", 5000, 720],
    ["facts", 10, 70],
    ["added", 160.6, 161],
  ] as const)("clamp %s %s → %s", (key, px, want) => {
    expect(clampWidth(key, px)).toBe(want);
  });
  it("widths flow into the grid template; reset removes one", () => {
    const p = setWidth(DEFAULT_PREFS, "account", 360);
    expect(gridTemplate(p).startsWith("360px ")).toBe(true);
    expect(gridTemplate(resetWidth(p, "account")).startsWith("280px ")).toBe(true);
  });
  it("the picker can never hide Account", () => {
    const p = setShown(DEFAULT_PREFS, ["type"]);
    expect(visibleColumns(p).map((c) => c.key)).toEqual(["account", "type"]);
  });
  it("stored prefs: unknown keys and bad numbers are dropped", () => {
    expect(parsePrefs({ widths: { account: 300, nope: 5, facts: "x" }, hidden: ["crm", "account", "zzz"] })).toEqual({ widths: { account: 300 }, hidden: ["crm"] });
    expect(parsePrefs(null)).toEqual(DEFAULT_PREFS);
  });
});
