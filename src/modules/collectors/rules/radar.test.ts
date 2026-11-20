import { describe, expect, it } from "vitest";
import { DEFAULT_RADAR_PARAMS, dueOrder, inTrialFollowUp, newsWatchRuns, isDue, parseRadarParams, radarBand, scheduledJobDue, trialFollowUpWindow, upkeepMayEnable, watchCadenceDays, watchQueryLimit, type WatchSwitchInput, type AccountStanding, type DockStageInput, type RadarBand } from "./radar";

describe("radar band (owner decision 20)", () => {
  const rows: [string, AccountStanding, RadarBand, number, number | null][] = [
    ["Tier 1", { tier: 1, djiDockVerified: false, lead: false }, "priority", 1, null],
    ["Tier 2", { tier: 2, djiDockVerified: false, lead: false }, "priority", 1, null],
    ["Tier 3 with a Verified DJI dock", { tier: 3, djiDockVerified: true, lead: false }, "priority", 1, null],
    ["not scored, a lead", { tier: null, djiDockVerified: false, lead: true }, "priority", 1, null],
    ["Tier 3", { tier: 3, djiDockVerified: false, lead: false }, "tier3", 7, 6],
    ["not scored", { tier: null, djiDockVerified: false, lead: false }, "other", 14, 3],
  ];
  it.each(rows)("%s", (_n, a, band, days, limit) => {
    expect(radarBand(a)).toBe(band);
    expect(watchCadenceDays(band)).toBe(days);
    expect(watchQueryLimit(band)).toBe(limit);
  });
});

describe("newsWatchRuns (owner decision 25: every account is searched by name)", () => {
  it.each([
    ["priority", true],
    ["tier3", true],
    ["other", true],
  ] as const)("%s → %s", (band, runs) => expect(newsWatchRuns(band)).toBe(runs));
  it("a row that names fewer bands", () => expect(newsWatchRuns("other", { ...DEFAULT_RADAR_PARAMS, newsWatchBands: ["priority"] })).toBe(false));
});

describe("isDue", () => {
  const now = new Date("2026-11-12T12:00:00Z");
  const rows: [string, { lastRunAt: string | null; cadenceDays: number; cooldownUntil: string | null }, boolean][] = [
    ["never run", { lastRunAt: null, cadenceDays: 14, cooldownUntil: null }, true],
    ["ran 1 day ago, cadence 1", { lastRunAt: "2026-11-11T12:00:00Z", cadenceDays: 1, cooldownUntil: null }, true],
    ["ran 6 days ago, cadence 7", { lastRunAt: "2026-11-06T12:00:00Z", cadenceDays: 7, cooldownUntil: null }, false],
    ["never run but cooling down", { lastRunAt: null, cadenceDays: 1, cooldownUntil: "2026-11-13T00:00:00Z" }, false],
    ["cooldown over", { lastRunAt: "2026-11-01T00:00:00Z", cadenceDays: 1, cooldownUntil: "2026-11-12T00:00:00Z" }, true],
  ];
  it.each(rows)("%s", (_n, input, due) => expect(isDue(input, now)).toBe(due));
});

describe("dueOrder", () => {
  it("priority first, then never run, then oldest", () => {
    const out = dueOrder([
      { id: "a", band: "other" as const, lastRunAt: null },
      { id: "b", band: "priority" as const, lastRunAt: "2026-11-10" },
      { id: "c", band: "priority" as const, lastRunAt: null },
      { id: "d", band: "tier3" as const, lastRunAt: "2026-11-01" },
      { id: "e", band: "other" as const, lastRunAt: "2026-10-01" },
    ]);
    expect(out.map((x) => x.id)).toEqual(["c", "b", "d", "a", "e"]);
  });
});

describe("parseRadarParams", () => {
  it("falls back to the defaults on a bad row", () => expect(parseRadarParams({ cadenceDays: 3 })).toEqual(DEFAULT_RADAR_PARAMS));
  it("reads a good row", () => expect(parseRadarParams({ ...DEFAULT_RADAR_PARAMS, googleGapMs: 2000 }).googleGapMs).toBe(2000));
});

describe("trial follow-up (Dock stage Pilot, Dock Radar trial recheck port)", () => {
  it("defaults: 3 months after the newest Pilot fact, for 30 days, daily", () => expect(DEFAULT_RADAR_PARAMS.trialFollowUp).toEqual({ afterMonths: 3, windowDays: 30, cadenceDays: 1 }));

  const windows: [string, DockStageInput, { from: string; until: string } | null][] = [
    ["a Pilot dated 10 May 2026", { dockStage: "pilot", stageDate: "2026-05-10" }, { from: "2026-08-10", until: "2026-09-09" }],
    ["month end is clamped (30 Nov + 3 months)", { dockStage: "pilot", stageDate: "2025-11-30" }, { from: "2026-02-28", until: "2026-03-30" }],
    ["a timestamp date", { dockStage: "pilot", stageDate: "2026-05-10T08:00:00Z" }, { from: "2026-08-10", until: "2026-09-09" }],
    ["Dock stage Deployed: no window", { dockStage: "deployed", stageDate: "2026-05-10" }, null],
    ["Dock stage Procurement: no window", { dockStage: "procurement", stageDate: "2026-05-10" }, null],
    ["no Dock stage", { dockStage: null, stageDate: null }, null],
    ["Pilot with no date", { dockStage: "pilot", stageDate: null }, null],
    ["Pilot with a bad date", { dockStage: "pilot", stageDate: "not a date" }, null],
  ];
  it.each(windows)("%s", (_n, a, w) => expect(trialFollowUpWindow(a)).toEqual(w));

  const pilot: DockStageInput = { dockStage: "pilot", stageDate: "2026-05-10" };
  const days: [string, string, boolean][] = [
    ["before the window", "2026-08-09T23:00:00Z", false],
    ["first day", "2026-08-10T00:00:00Z", true],
    ["inside", "2026-08-25T12:00:00Z", true],
    ["last day", "2026-09-08T23:59:00Z", true],
    ["after the window", "2026-09-09T00:00:00Z", false],
  ];
  it.each(days)("%s", (_n, now, inside) => expect(inTrialFollowUp(pilot, new Date(now))).toBe(inside));

  it("reads the window from the rule's params", () => {
    const p = { ...DEFAULT_RADAR_PARAMS, trialFollowUp: { afterMonths: 6, windowDays: 14, cadenceDays: 1 } };
    expect(trialFollowUpWindow(pilot, p)).toEqual({ from: "2026-11-10", until: "2026-11-24" });
  });

  it("a radar row without trialFollowUp gets the defaults", () => {
    const older: Record<string, unknown> = { ...DEFAULT_RADAR_PARAMS };
    delete older.trialFollowUp;
    expect(parseRadarParams(older).trialFollowUp).toEqual(DEFAULT_RADAR_PARAMS.trialFollowUp);
  });
});

describe("scheduledJobDue (remediation plan Phase 2)", () => {
  const H = 3_600_000;
  const now = 1_000 * H;
  const rows: [string, number, number, number, boolean][] = [
    ["never ran → due", 0, 24, 0, true],
    ["ran 23 h ago, daily → not due", now - 23 * H, 24, 0, false],
    ["ran 24 h ago, daily → due", now - 24 * H, 24, 0, true],
    ["ran 2 h ago, but scoring finished after it → due", now - 2 * H, 24, now - 1 * H, true],
    ["scoring finished before its last run → not due", now - 2 * H, 24, now - 3 * H, false],
    ["monthly drift, ran 29 days ago → not due", now - 29 * 24 * H, 720, 0, false],
  ];
  it.each(rows)("%s", (_n, last, hours, after, due) => expect(scheduledJobDue(last, hours, now, after)).toBe(due));
  it("defaults: detect_changes daily, ai_text every 6 h, ai_quality daily, ai_drift every 30 days", () =>
    expect(parseRadarParams({ ...DEFAULT_RADAR_PARAMS, jobCadenceHours: undefined }).jobCadenceHours).toEqual({ detectChanges: 24, aiText: 6, aiQuality: 24, aiDrift: 720, eventsRadar: 168 }));
});

describe("upkeepMayEnable (Phase 4 item 2: switch on the research agent's watches; a person's switch-off is final)", () => {
  const base: WatchSwitchInput = { kind: "account_watch", accountId: "a", enabled: false, schedule: "inherit", createdOffByPerson: false, personChanges: [] };
  const rows: [string, Partial<WatchSwitchInput>, boolean][] = [
    ["created off by the research agent (a job), never touched by a person", {}, true],
    ["a web watch, same", { kind: "site" }, true],
    ["already on", { enabled: true }, false],
    ["a person switched it off", { personChanges: [{ enabled: false, at: "2026-11-10T00:00:00Z" }] }, false],
    ["a person switched it off, then on again (latest wins)", { personChanges: [{ enabled: true, at: "2026-11-12T00:00:00Z" }, { enabled: false, at: "2026-11-10T00:00:00Z" }] }, true],
    ["a person switched it on, then off", { personChanges: [{ enabled: false, at: "2026-11-12T00:00:00Z" }, { enabled: true, at: "2026-11-10T00:00:00Z" }] }, false],
    ["a person created it switched off", { createdOffByPerson: true }, false],
    ["By hand (manual schedule)", { schedule: "manual" }, false],
    ["no account (a country or topic feed)", { accountId: null }, false],
    ["a register", { kind: "register" }, false],
  ];
  it.each(rows)("%s", (_n, patch, want) => {
    expect(upkeepMayEnable({ ...base, ...patch })).toBe(want);
  });
});
