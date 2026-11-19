import { describe, expect, it } from "vitest";
import { capPriority, DEFAULT_SIGNAL_PRIORITY_PARAMS as P, signalPriority, type SignalPriorityInput } from "./signal-priority";

const now = new Date("2026-11-10T12:00:00Z");
const daysAgo = (n: number) => new Date(now.getTime() - n * 86_400_000).toISOString();
const dayAgo = (n: number) => daysAgo(n).slice(0, 10);

// Rule 9.15, one row per case.
const cases: Array<[string, SignalPriorityInput, ReturnType<typeof signalPriority>]> = [
  ["new Verified DJI dock, happened 3 days ago", { type: "new_dock", reviewed: true, claimType: "dock_deployment", confidence: "verified", vendorDji: true, gainedAt: dayAgo(3) }, "new_verified_dji_dock"],
  ["DJI dock only Likely", { type: "new_dock", reviewed: true, claimType: "dock_deployment", confidence: "likely", vendorDji: true, gainedAt: daysAgo(3) }, null],
  ["S-local-77: Verified DJI dock that happened 60 days ago (accepted today) → not new", { type: "new_dock", reviewed: true, claimType: "dock_deployment", confidence: "verified", vendorDji: true, gainedAt: dayAgo(60) }, null],
  ["S-local-77: Verified DJI dock with no date → not new", { type: "new_dock", reviewed: true, claimType: "dock_deployment", confidence: "verified", vendorDji: true, gainedAt: null }, null],
  ["S-local-77: Verified DJI dock dated next week → not recent", { type: "new_dock", reviewed: true, claimType: "dock_deployment", confidence: "verified", vendorDji: true, gainedAt: dayAgo(-7) }, null],
  ["Verified DJI dock exactly 30 days ago → still in the window", { type: "new_dock", reviewed: true, claimType: "dock_deployment", confidence: "verified", vendorDji: true, gainedAt: dayAgo(30) }, "new_verified_dji_dock"],
  ["Unknown-vendor dock", { type: "new_dock", reviewed: true, claimType: "dock_deployment", confidence: "verified", vendorDji: false, gainedAt: daysAgo(3) }, null],
  ["competitor dock", { type: "competitor", reviewed: true, claimType: "dock_deployment", confidence: "verified", vendorDji: false, gainedAt: daysAgo(1) }, null],
  ["S-local-77: dock tender published tomorrow → not opened yet", { type: "money", reviewed: true, lifecycle: "open", mentionsDrones: true, openedOn: dayAgo(-1), deadlineAt: null }, null],
  ["S-local-77: dock tender with no publish date → not just opened", { type: "money", reviewed: true, lifecycle: "open", mentionsDrones: true, openedOn: null, deadlineAt: null }, null],
  ["dock tender opened 5 days ago", { type: "money", reviewed: true, lifecycle: "open", mentionsDrones: true, openedOn: dayAgo(5), deadlineAt: null }, "dock_tender_open"],
  ["dock tender open for months, deadline in 10 days", { type: "money", reviewed: true, lifecycle: "open", mentionsDrones: true, openedOn: dayAgo(200), deadlineAt: daysAgo(-10) }, "dock_tender_closing"],
  ["dock tender deadline in 45 days", { type: "money", reviewed: true, lifecycle: "open", mentionsDrones: true, openedOn: dayAgo(200), deadlineAt: daysAgo(-45) }, null],
  ["deadline passed", { type: "money", reviewed: true, lifecycle: "open", mentionsDrones: true, openedOn: dayAgo(200), deadlineAt: daysAgo(2) }, null],
  ["tender without drone words", { type: "money", reviewed: true, lifecycle: "open", mentionsDrones: false, openedOn: dayAgo(1), deadlineAt: daysAgo(-5) }, null],
  ["awarded tender", { type: "money", reviewed: true, lifecycle: "awarded", mentionsDrones: true, openedOn: dayAgo(1), deadlineAt: daysAgo(-5) }, null],
  ["tender not matched (Pending review)", { type: "money", reviewed: false, lifecycle: "open", mentionsDrones: true, openedOn: dayAgo(1) }, null],
  ["money fact (not a record)", { type: "money", reviewed: true, claimType: "tender" }, null],
  ["stage moved Intent → Pilot", { type: "stage_moved", reviewed: true, stageFrom: "intent", stageTo: "pilot", changedAt: daysAgo(2) }, "stage_moved_up"],
  ["stage moved none → Deployed", { type: "stage_moved", reviewed: true, stageFrom: null, stageTo: "deployed", changedAt: daysAgo(2) }, "stage_moved_up"],
  ["stage moved down Deployed → Pilot", { type: "stage_moved", reviewed: true, stageFrom: "deployed", stageTo: "pilot", changedAt: daysAgo(2) }, null],
  ["expansion at a DJI dock account", { type: "expansion", reviewed: true, djiDockVerified: true, gainedAt: dayAgo(3) }, "expansion_at_dji_dock"],
  ["expansion without a Verified DJI dock", { type: "expansion", reviewed: true, djiDockVerified: false, gainedAt: dayAgo(3) }, null],
  ["old expansion fact", { type: "expansion", reviewed: true, djiDockVerified: true, gainedAt: dayAgo(60) }, null],
  ["stage moved up to Expanded", { type: "stage_moved", reviewed: true, stageFrom: "deployed", stageTo: "expanded", changedAt: daysAgo(2) }, null],
  ["Champion joined 10 days ago", { type: "people", reviewed: true, movement: "joined", movedOn: dayAgo(10) }, "contact_joined"],
  ["Decision maker left 1 day ago", { type: "people", reviewed: true, movement: "left", movedOn: dayAgo(1) }, "contact_left"],
  ["contact joined 2 years ago", { type: "people", reviewed: true, movement: "joined", movedOn: dayAgo(700) }, null],
  ["S-local-77: waiver dated next month → not issued yet", { type: "waiver", reviewed: true, issuedOn: dayAgo(-30) }, null],
  ["waiver issued 20 days ago", { type: "waiver", reviewed: true, issuedOn: dayAgo(20) }, "waiver_issued"],
  ["waiver expiring in 60 days", { type: "waiver", reviewed: true, issuedOn: dayAgo(400), expiresOn: dayAgo(-60) }, "waiver_expiring"],
  ["waiver expiring in 120 days", { type: "waiver", reviewed: true, issuedOn: dayAgo(400), expiresOn: dayAgo(-120) }, null],
  ["waiver not matched", { type: "waiver", reviewed: false, issuedOn: dayAgo(2) }, null],
  ["waiver fact", { type: "waiver", reviewed: true, claimType: "waiver", issuedOn: dayAgo(2) }, null],
  ["event", { type: "event", reviewed: true }, null],
  ["check needed", { type: "check_needed", reviewed: true }, null],
];

describe("rule 9.15 signal priority", () => {
  it.each(cases)("%s", (_name, input, want) => {
    expect(signalPriority(input, P, now)).toBe(want);
  });

  it("caps Priority rows and rolls the rest up by type and country", () => {
    const rows = Array.from({ length: 13 }, (_, i) => ({ priority: i !== 0, type: i % 2 ? ("money" as const) : ("new_dock" as const), countryCode: i < 8 ? "BE" : "NO" }));
    const { shown, rest } = capPriority(rows, 10);
    expect(shown).toHaveLength(10);
    expect(rest.reduce((n, r) => n + r.count, 0)).toBe(2);
    expect(rest.every((r) => r.countryCode === "NO")).toBe(true);
  });
});
