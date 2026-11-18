import { describe, expect, it } from "vitest";
import { jobCheckCounts, jobCheckDate } from "./job-check";

const now = new Date("2026-11-18T10:00:00Z");

// S-local-61: job checks dated by their proof.
describe("jobCheckDate (S-local-61)", () => {
  const rows: Array<[string, Parameters<typeof jobCheckDate>[0], string | null]> = [
    ["from a fact: the page date", { pageDate: "2026-07-24", current: null, now }, "2026-07-24T00:00:00.000Z"],
    ["no page date: the event date", { pageDate: null, eventDate: "2026-03-01", current: null, now }, "2026-03-01T00:00:00.000Z"],
    ["no date at all: refused", { pageDate: null, eventDate: null, current: null, now }, null],
    ["checked today", { checkedToday: true, current: null, now }, now.toISOString()],
    ["never backwards", { pageDate: "2025-01-01", current: "2026-02-01T00:00:00.000Z", now }, "2026-02-01T00:00:00.000Z"],
    ["a newer page moves it forward", { pageDate: "2026-09-01", current: "2026-02-01T00:00:00.000Z", now }, "2026-09-01T00:00:00.000Z"],
    ["a future page date is capped at now", { pageDate: "2027-01-01", current: null, now }, now.toISOString()],
  ];
  it.each(rows)("%s", (_name, input, expected) => {
    expect(jobCheckDate(input)).toBe(expected);
  });
});

describe("jobCheckCounts (rule 9.12, 12 months)", () => {
  const rows: Array<[string | null, boolean]> = [
    ["2026-07-24T00:00:00Z", true],
    ["2025-11-19T00:00:00Z", true],
    ["2025-11-17T00:00:00Z", false],
    [null, false],
  ];
  it.each(rows)("%s → %s", (at, expected) => {
    expect(jobCheckCounts(at, now)).toBe(expected);
  });
});
