import { describe, expect, it } from "vitest";
import { groupStatus, nextSyncAt, sourceStatus, type SourceStatusInput } from "./source-status";

const now = new Date("2026-11-05T12:00:00Z");
const base: SourceStatusInput = { termsReviewed: true, enabled: true, lastRunStatus: "succeeded", lastRunAt: "2026-11-05T06:00:00Z", cadenceDays: 1 };

describe("sourceStatus", () => {
  it.each<[string, Partial<SourceStatusInput>, string]>([
    ["terms not reviewed wins over everything", { termsReviewed: false, enabled: false, lastRunStatus: "failed" }, "needs_review"],
    ["switched off", { enabled: false }, "paused"],
    ["last sync failed", { lastRunStatus: "failed" }, "failing"],
    ["never synced", { lastRunAt: null, lastRunStatus: null }, "not_synced"],
    ["synced today, daily", {}, "active"],
    ["due yesterday, within the one-day grace", { lastRunAt: "2026-11-03T13:00:00Z" }, "active"],
    ["more than a day past due", { lastRunAt: "2026-11-03T11:00:00Z" }, "overdue"],
    ["weekly source synced 6 days ago", { lastRunAt: "2026-10-30T12:00:00Z", cadenceDays: 7 }, "active"],
  ])("%s", (_name, patch, want) => {
    expect(sourceStatus({ ...base, ...patch }, now)).toBe(want);
  });
});

describe("nextSyncAt", () => {
  it("is last sync + frequency", () => {
    expect(nextSyncAt({ ...base, cadenceDays: 2 })?.toISOString()).toBe("2026-11-07T06:00:00.000Z");
  });
  it.each<[string, Partial<SourceStatusInput>]>([
    ["off", { enabled: false }],
    ["not reviewed", { termsReviewed: false }],
    ["never synced", { lastRunAt: null }],
  ])("is null when %s", (_n, patch) => {
    expect(nextSyncAt({ ...base, ...patch })).toBeNull();
  });
});

describe("groupStatus", () => {
  it.each<[string[], string]>([
    [["active", "failing", "paused"], "failing"],
    [["active", "overdue"], "overdue"],
    [["active", "needs_review"], "needs_review"],
    [["active", "paused"], "active"],
    [["paused", "paused"], "paused"],
    [[], "paused"],
  ])("%j → %s", (list, want) => {
    expect(groupStatus(list as never)).toBe(want);
  });
});
