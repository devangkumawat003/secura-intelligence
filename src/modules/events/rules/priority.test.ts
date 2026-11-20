import { describe, expect, it } from "vitest";
import { DEFAULT_EVENT_PRIORITY_PARAMS as P, eventPriority, priorityAccounts, type EventPriorityInput } from "./priority";

const base: EventPriorityInput = { segments: ["dfr"], priorityPartners: 0, otherPartners: 0, accounts: 0 };

describe("event priority (S-local-91)", () => {
  it.each<[string, Partial<EventPriorityInput>, string, string]>([
    ["priority partner → High", { priorityPartners: 1 }, "high", "priority_partner"],
    ["4 accounts → High", { accounts: 4 }, "high", "accounts_high"],
    ["9 accounts and a partner → High", { accounts: 9, otherPartners: 1 }, "high", "accounts_high"],
    ["other partner → Medium", { otherPartners: 1 }, "medium", "partner"],
    ["3 accounts → Medium", { accounts: 3 }, "medium", "accounts_medium"],
    ["1 account → Medium", { accounts: 1 }, "medium", "accounts_medium"],
    ["nothing found → Low", {}, "low", "nothing_found"],
    ["segment not set → Low even with a priority partner", { segments: [], priorityPartners: 1, accounts: 9 }, "low", "no_segment"],
  ])("%s", (_, patch, priority, reason) => {
    expect(eventPriority({ ...base, ...patch }, P)).toEqual({ priority, reason });
  });

  it("requireSegment off: the segment no longer matters", () => {
    expect(eventPriority({ ...base, segments: [], priorityPartners: 1 }, { ...P, requireSegment: false })).toEqual({ priority: "high", reason: "priority_partner" });
  });

  it("cut-offs come from the params", () => {
    expect(eventPriority({ ...base, accounts: 4 }, { ...P, highAccounts: 5 }).priority).toBe("medium");
    expect(eventPriority({ ...base, accounts: 1 }, { ...P, mediumAccounts: 2 }).priority).toBe("low");
  });
});

describe("event priority v3: scale (owner, 19 Nov 2026)", () => {
  const p3 = { highAccounts: 4, mediumAccounts: 1, requireSegment: false, highAttendees: 10000, mediumAttendees: 1000, countPendingFigures: true };
  const base = { segments: [] as string[], priorityPartners: 0, otherPartners: 0, accounts: 0 };
  it.each([
    [29000, "high", "scale_high"],
    [10000, "high", "scale_high"],
    [9999, "medium", "scale_medium"],
    [1000, "medium", "scale_medium"],
    [999, "low", "nothing_found"],
    [null, "low", "nothing_found"],
  ] as const)("%s attendees → %s (%s)", (attendees, priority, reason) => {
    expect(eventPriority({ ...base, attendees }, p3)).toEqual({ priority, reason });
  });
  it("partners and accounts are named first", () => {
    expect(eventPriority({ ...base, priorityPartners: 1, attendees: 29000 }, p3).reason).toBe("priority_partner");
    expect(eventPriority({ ...base, otherPartners: 1, attendees: 2000 }, p3).reason).toBe("partner");
  });
  it("v1 / v2 params (no attendee thresholds) ignore scale", () => {
    expect(eventPriority({ ...base, attendees: 50000 }, { highAccounts: 4, mediumAccounts: 1, requireSegment: false }).priority).toBe("low");
  });
});

describe("event priority v4: only Tier 1–2 accounts count (owner, 19 Nov 2026)", () => {
  const v4 = { highAccounts: 4, mediumAccounts: 1, requireSegment: false, accountTiers: [1, 2] };
  it.each([
    [[1, 2, 2, 1], 4],
    [[1, 3, 3, null], 1],
    [[3, 3, null], 0],
    [[], 0],
  ] as const)("tiers %j → %d counted", (tiers, n) => {
    expect(priorityAccounts(tiers, v4)).toBe(n);
  });
  it("without accountTiers every account counts (v1–v3)", () => {
    expect(priorityAccounts([3, null, 1], { highAccounts: 4, mediumAccounts: 1, requireSegment: false })).toBe(3);
  });
});

describe("event priority v5: priority partners count only where we hold target accounts (owner, 20 Nov 2026)", () => {
  const v5 = { highAccounts: 4, mediumAccounts: 1, requireSegment: false, accountTiers: [1, 2], priorityPartnerTargetCountriesOnly: true };
  const base = { segments: [] as string[], priorityPartners: 1, otherPartners: 0, accounts: 0 };
  it.each([
    ["priority partner in a target country → High", { inTargetCountry: true }, "high", "priority_partner"],
    ["priority partner outside → Medium (as any partner)", { inTargetCountry: false }, "medium", "partner"],
    ["priority partner, country unknown → Medium", {}, "medium", "partner"],
    ["outside, but 4 target accounts → High", { inTargetCountry: false, accounts: 4 }, "high", "accounts_high"],
    ["outside, 10,000 attendees → High", { inTargetCountry: false, attendees: 10000 }, "high", "scale_high"],
  ] as const)("%s", (_, patch, priority, reason) => {
    expect(eventPriority({ ...base, ...patch }, { ...v5, highAttendees: 10000, mediumAttendees: 1000 })).toEqual({ priority, reason });
  });
  it("without the v5 switch a priority partner gives High everywhere (v1–v4)", () => {
    expect(eventPriority({ ...base, inTargetCountry: false }, { highAccounts: 4, mediumAccounts: 1, requireSegment: false })).toEqual({ priority: "high", reason: "priority_partner" });
  });
});
