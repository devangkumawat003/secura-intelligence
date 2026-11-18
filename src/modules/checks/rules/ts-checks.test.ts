import { describe, expect, it } from "vitest";
import { dockFactsWithUnknownMaker, dockFactsWithoutDockWord, factsProvenOnlyByFutureWords, overdueWatches, type FactRow, type WatchRow } from "./ts-checks";
import { hitHref, parseSample, takeSample, DATA_CHECKS, isDataCheckKey } from "./catalog";

const fact = (over: Partial<FactRow>): FactRow => ({ id: "f1", claimType: "dock_deployment", stage: null, vendor: "DJI", accountId: "a1", accountName: "PZ Test", quotes: [], ...over });

describe("Dock facts with no dock word in any proof", () => {
  it.each([
    ["a plain drone is flagged", ["The police bought a DJI Matrice 300 drone."], true],
    ["a dock word in one quote is enough", ["They bought drones.", "The drone-in-a-box is on the roof."], false],
    ["a dock product counts", ["Two DJI Dock 2 units were installed."], false],
    ["a fact with no quotes is not judged", [], false],
  ])("%s", (_name, quotes, flagged) => {
    expect(dockFactsWithoutDockWord([fact({ quotes })]).length).toBe(flagged ? 1 : 0);
  });
  it("only dock facts", () => {
    expect(dockFactsWithoutDockWord([fact({ claimType: "stage", quotes: ["They bought drones."] })])).toEqual([]);
  });
});

describe("Dock maker not on the maker list", () => {
  it.each([
    ["DJI", false],
    ["DJI Dock 2", false],
    ["Skydio", false],
    ["Azur Drones", false],
    ["Unknown", false],
    ["Citymesh", true],
    ["Skyflow", true],
    ["Nadace ORLEN Unipetrol a Veolia Energie ČR, a. s.", true],
    ["Mapture.ai", true],
    [null, true],
  ])("%s → flagged %s", (vendor, flagged) => {
    expect(dockFactsWithUnknownMaker([fact({ vendor })]).length).toBe(flagged ? 1 : 0);
  });
});

describe("Dock / Deployed / Expanded facts proven only by future-tense words", () => {
  it.each([
    ["a dock fact that will happen", fact({ quotes: ["The fire brigade will install a dock."] }), true],
    ["one present-tense quote clears it", fact({ quotes: ["The dock will be extended.", "The dock is in use."] }), false],
    ["a Deployed stage fact", fact({ claimType: "stage", stage: "deployed", quotes: ["Police plans to deploy drones."] }), true],
    ["a Pilot stage fact is not checked", fact({ claimType: "stage", stage: "pilot", quotes: ["Police will test drones."] }), false],
  ])("%s", (_n, f, flagged) => {
    expect(factsProvenOnlyByFutureWords([f]).length).toBe(flagged ? 1 : 0);
  });
});

describe("Account watches overdue", () => {
  const now = new Date("2026-11-18T12:00:00Z");
  const w = (over: Partial<WatchRow>): WatchRow => ({ id: "w1", name: "Watch: X", accountId: "a1", lastRunAt: null, createdAt: "2026-11-01T00:00:00Z", cadenceDays: 14, ...over });
  const p = { overdueFactor: 2, neverRunDays: 2 };
  it.each([
    ["ran 20 days ago on a 14-day cadence: not yet", w({ lastRunAt: "2026-10-29T12:00:00Z" }), false],
    ["ran 29 days ago on a 14-day cadence", w({ lastRunAt: "2026-10-20T12:00:00Z" }), true],
    ["daily watch, 3 days late", w({ cadenceDays: 1, lastRunAt: "2026-11-15T11:00:00Z" }), true],
    ["never run, made yesterday", w({ createdAt: "2026-11-17T12:00:00Z" }), false],
    ["never run, made 3 days ago", w({ createdAt: "2026-11-15T11:00:00Z" }), true],
    ["no account (country feed)", w({ accountId: null }), false],
  ])("%s", (_n, row, flagged) => {
    expect(overdueWatches([row], now, p).length).toBe(flagged ? 1 : 0);
  });
});

describe("catalog", () => {
  it("has the 20 checks, unique keys", () => {
    expect(DATA_CHECKS).toHaveLength(20);
    expect(new Set(DATA_CHECKS.map((c) => c.key)).size).toBe(20);
    expect(isDataCheckKey("test_data")).toBe(true);
    expect(isDataCheckKey("nope")).toBe(false);
  });
  it("links each hit to its screen", () => {
    expect(hitHref({ kind: "fact", id: "c", account_id: "a", label: null, detail: null })).toBe("/claims/c");
    expect(hitHref({ kind: "suggestion", id: "s", account_id: "a", label: null, detail: null })).toBe("/accounts/a/review");
    expect(hitHref({ kind: "crm", id: "x", account_id: null, label: null, detail: null })).toBeNull();
  });
  it("parses samples leniently and samples by name, at most 50", () => {
    expect(parseSample([{ kind: "page", id: "p", account_id: null, label: "A", detail: null }, { bad: 1 }, "x"])).toHaveLength(1);
    expect(parseSample(null)).toEqual([]);
    const hits = Array.from({ length: 60 }, (_, i) => ({ kind: "fact" as const, id: String(i).padStart(2, "0"), account_id: null, label: i % 2 ? "B" : "A", detail: null }));
    const s = takeSample(hits);
    expect(s).toHaveLength(50);
    expect(s[0]?.label).toBe("A");
  });
});
