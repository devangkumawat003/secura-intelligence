import { describe, expect, it } from "vitest";
import type { LeadMissingPart } from "@/modules/leads";
import { nextBestAction, type NextActionInput } from "./next-action";
import { DEFAULT_PRIORITY_PARAMS, latestSignalOn, priorityFor, signalHappenedOn, type RecencyRow } from "./priority";

const NOW = new Date("2026-11-02T12:00:00Z");
const ago = (d: number) => new Date(NOW.getTime() - d * 86_400_000).toISOString();

describe("Priority (owner decision 14)", () => {
  it.each([
    ["Tier 1, all criteria, signal 5 days ago → high", { tier: 1, missing: [], latestSignalAt: ago(5) }, "high"],
    ["Tier 2, one missing, signal 30 days ago → high", { tier: 2, missing: ["approachable_champion"], latestSignalAt: ago(30) }, "high"],
    ["Tier 1, two missing, recent → medium", { tier: 1, missing: ["confirmed_dji_dock", "approachable_champion"], latestSignalAt: ago(2) }, "medium"],
    ["Tier 1, no signal at all → medium", { tier: 1, missing: [], latestSignalAt: null }, "medium"],
    ["Tier 2, signal 31 days ago → medium", { tier: 2, missing: [], latestSignalAt: ago(31) }, "medium"],
    ["Tier 3, signal 60 days ago → medium", { tier: 3, missing: ["tier"], latestSignalAt: ago(60) }, "medium"],
    ["unscored, signal 90 days ago → medium", { tier: null, missing: ["tier"], latestSignalAt: ago(90) }, "medium"],
    ["Tier 3, signal 91 days ago → low", { tier: 3, missing: ["tier"], latestSignalAt: ago(91) }, "low"],
    ["unscored, nothing → low", { tier: null, missing: ["tier"], latestSignalAt: null }, "low"],
    ["S-local-77: Tier 1, all criteria, signal dated tomorrow → medium (a future date is not recent)", { tier: 1, missing: [], latestSignalAt: ago(-1) }, "medium"],
    ["S-local-77: Tier 3, signal dated next month → low", { tier: 3, missing: ["tier"], latestSignalAt: ago(-30) }, "low"],
  ] as const)("%s", (_n, input, want) => {
    expect(priorityFor({ ...input, missing: [...input.missing] as LeadMissingPart[] }, DEFAULT_PRIORITY_PARAMS, NOW)).toBe(want);
  });
});

const day = (d: number) => ago(d).slice(0, 10);

describe("S-local-77 when a buying signal happened", () => {
  it.each([
    ["dock fact dated by its event date or first proof page", { kind: "dock_deployment", origin: "fact", happenedOn: day(3) }, day(3)],
    ["undated fact (no stated date, no page publish date) → does not count", { kind: "dock_deployment", origin: "fact", happenedOn: null }, null],
    ["tender notice → its publish date", { kind: "tender_notice", origin: "integration", publishedOn: day(10) }, day(10)],
    ["waiver → its issue date", { kind: "waiver_record", origin: "integration", issuedOn: day(20) }, day(20)],
    ["AI suggestion pending review → never counts", { kind: "ai_suggestion", origin: "ai_suggestion", happenedOn: day(1) }, null],
    ["event → does not count", { kind: "event_series", origin: "event", happenedOn: day(1) }, null],
    ["stale record → does not count", { kind: "stale_stage", origin: "stale" }, null],
  ] as const)("%s", (_n, row, want) => {
    expect(signalHappenedOn(row as RecencyRow)).toBe(want);
  });

  it("the newest signal on or before today; future dates are skipped", () => {
    const rows: RecencyRow[] = [
      { kind: "dock_deployment", origin: "fact", happenedOn: day(-5) },
      { kind: "stage", origin: "fact", happenedOn: day(40) },
      { kind: "tender_notice", origin: "integration", publishedOn: day(12) },
      { kind: "ai_suggestion", origin: "ai_suggestion", happenedOn: day(0) },
    ];
    expect(latestSignalOn(rows, NOW)).toBe(day(12));
    expect(latestSignalOn([{ kind: "dock_deployment", origin: "fact", happenedOn: day(-1) }], NOW)).toBeNull();
  });
});

const base: NextActionInput = { accountId: "a1", tier: 1, missing: [], openLeadId: null, openLeadHasBrief: false, undecidedTenders: 0, pendingSuggestions: 0, staleContactPersonId: null };
const act = (patch: Partial<NextActionInput>) => nextBestAction({ ...base, ...patch });

describe("Next best action (owner decision 14)", () => {
  it.each([
    ["open lead without a brief → write the brief", { openLeadId: "l1" }, { kind: "write_brief", href: "/briefs?create=l1" }],
    ["open lead with a brief, nothing else → none", { openLeadId: "l1", openLeadHasBrief: true }, null],
    ["meets every criterion → qualify", {}, { kind: "qualify", href: "/leads" }],
    ["undecided tender before suggestions", { missing: ["approachable_champion"], undecidedTenders: 1, pendingSuggestions: 3 }, { kind: "bid_decision", href: "/tenders" }],
    ["pending suggestions → review", { missing: ["confirmed_dji_dock"], pendingSuggestions: 2 }, { kind: "review", href: "/accounts/a1/review" }],
    ["stale contact → re-verify", { missing: ["approachable_champion"], staleContactPersonId: "p1" }, { kind: "reverify", href: "/people/p1" }],
    ["no DJI dock → find dock evidence", { missing: ["confirmed_dji_dock", "approachable_champion"] }, { kind: "find_dock", href: "/accounts/a1" }],
    ["a dock of unknown vendor → verify dock vendor", { missing: ["confirmed_dji_dock", "approachable_champion"], unknownVendorDock: true }, { kind: "verify_vendor", href: "/accounts/a1" }],
    ["unknown vendor but DJI already proven → not asked", { missing: ["approachable_champion"], unknownVendorDock: true }, { kind: "find_champion", href: "/accounts/a1" }],
    ["S-local-64: DJI dock only planned → find dock evidence", { missing: ["dji_dock_not_live"] }, { kind: "find_dock", href: "/accounts/a1" }],
    ["S-local-64: DJI dock proof older than 24 months → find dock evidence", { missing: ["dji_dock_too_old", "approachable_champion"] }, { kind: "find_dock", href: "/accounts/a1" }],
    ["no champion → find who leads", { missing: ["approachable_champion"] }, { kind: "find_champion", href: "/accounts/a1" }],
    ["unscored → score", { tier: null, missing: ["tier"] }, { kind: "score", href: "/accounts/a1" }],
    ["Tier 3 and nothing to do → none", { tier: 3, missing: ["tier"] }, null],
  ] as const)("%s", (_n, patch, want) => {
    expect(act({ ...patch, missing: [...((patch as { missing?: readonly LeadMissingPart[] }).missing ?? [])] })).toEqual(want);
  });
});
