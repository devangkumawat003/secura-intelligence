import { describe, expect, it } from "vitest";
import type { RssItem } from "./google-news";
import { lookbackDays, nextReadFrom, planNewsItems, queryCoverage, readFromFor, webRecency, type QueryCoverage } from "./cursor";

const item = (day: string | null, n = 0): RssItem => ({ title: `story ${day ?? "undated"} ${n}`, link: `https://news.google.com/rss/articles/${day ?? "x"}-${n}`, publishedAt: day ? `${day}T10:00:00.000Z` : null, sourceName: null, sourceUrl: null });
const now = new Date("2026-11-19T12:00:00Z");
const D = (s: string) => new Date(`${s}T00:00:00Z`);

describe("readFromFor (Phase 4 item 1: where a run reads from)", () => {
  const rows: [string, { readFrom: string | null; lastRunAt: string | null }, string][] = [
    ["the cursor wins over the last run", { readFrom: "2026-11-01T00:00:00.000Z", lastRunAt: "2026-11-18T00:00:00.000Z" }, "2026-11-01T00:00:00.000Z"],
    ["no cursor yet: last run less two days (as before)", { readFrom: null, lastRunAt: "2026-11-18T00:00:00.000Z" }, "2026-11-16T00:00:00.000Z"],
    ["never run: firstRunDays back", { readFrom: null, lastRunAt: null }, "2025-11-19T12:00:00.000Z"],
  ];
  it.each(rows)("%s", (_n, feed, want) => {
    expect(readFromFor(feed, now, { firstRunDays: 365, overlapDays: 2 }).toISOString()).toBe(want);
  });
  it("lookbackDays rounds up, at least 1", () => {
    expect(lookbackDays(D("2026-11-05"), now)).toBe(15);
    expect(lookbackDays(now, now)).toBe(1);
  });
});

describe("planNewsItems (oldest first, so a capped search resumes)", () => {
  const items = [item("2026-11-18"), item("2026-11-10"), item("2026-11-02"), item("2026-10-01"), item(null)];
  it("under the cap: the whole window, undated kept, complete", () => {
    const p = planNewsItems(items, { since: D("2026-11-01"), max: 10 });
    expect(p.open.map((i) => i.publishedAt?.slice(0, 10) ?? "undated")).toEqual(["2026-11-02", "2026-11-10", "2026-11-18", "undated"]);
    expect(p).toMatchObject({ complete: true, resumeFrom: null });
  });
  it("undated items stay in a repeat run's window (were dropped after the first run)", () => {
    expect(planNewsItems([item(null)], { since: D("2026-11-18"), max: 10 }).open).toHaveLength(1);
  });
  it("over the cap: the oldest `max`, resume from the newest opened", () => {
    const p = planNewsItems(items, { since: D("2026-11-01"), max: 2 });
    expect(p.open.map((i) => i.publishedAt?.slice(0, 10))).toEqual(["2026-11-02", "2026-11-10"]);
    expect(p).toMatchObject({ complete: false, resumeFrom: "2026-11-10T10:00:00.000Z" });
  });
  it("max null opens everything in the window", () => {
    expect(planNewsItems(items, { since: D("2026-11-01"), max: null }).complete).toBe(true);
  });
  it("more than `max` items at the very second of `since` still moves on", () => {
    const same = [item("2026-11-10", 1), item("2026-11-10", 2), item("2026-11-10", 3)];
    const p = planNewsItems(same, { since: new Date("2026-11-10T10:00:00Z"), max: 2 });
    expect(p.resumeFrom).toBe("2026-11-10T10:00:01.000Z");
  });
});

describe("queryCoverage", () => {
  const capped = planNewsItems([item("2026-11-02"), item("2026-11-10"), item("2026-11-18")], { since: D("2026-11-01"), max: 2 });
  const whole = planNewsItems([item("2026-11-02"), item("2026-11-10")], { since: D("2026-11-01"), max: 5 });
  const rows: [string, ReturnType<typeof planNewsItems>, number, QueryCoverage][] = [
    ["all opened, whole window", whole, 2, { kind: "complete" }],
    ["all opened, capped search", capped, 2, { kind: "resume", from: "2026-11-10T10:00:00.000Z" }],
    ["run stopped after the first item", whole, 1, { kind: "resume", from: "2026-11-02T10:00:00.000Z" }],
    ["run stopped before any item", whole, 0, { kind: "not_run" }],
  ];
  it.each(rows)("%s", (_n, plan, done, want) => {
    expect(queryCoverage(plan, done)).toEqual(want);
  });
});

describe("nextReadFrom (a failed or capped run never moves the cursor past what it saw)", () => {
  const since = D("2026-11-05");
  const runStart = now;
  const full = "2026-11-17T12:00:00.000Z";
  const rows: [string, Parameters<typeof nextReadFrom>[0], string][] = [
    ["failed run (Google 400, timeout): unchanged", { failed: true, capped: false, since, runStart, overlapDays: 2 }, "2026-11-05T00:00:00.000Z"],
    ["failed news run with searches done: still unchanged", { failed: true, capped: false, since, runStart, overlapDays: 2, queries: [{ kind: "complete" }] }, "2026-11-05T00:00:00.000Z"],
    ["clean register run: run start less one day", { failed: false, capped: false, since, runStart, overlapDays: 1 }, "2026-11-18T12:00:00.000Z"],
    ["capped register / newsroom / web run: unchanged", { failed: false, capped: true, since, runStart, overlapDays: 1 }, "2026-11-05T00:00:00.000Z"],
    ["news, every search complete: run start less two days", { failed: false, capped: false, since, runStart, overlapDays: 2, queries: [{ kind: "complete" }, { kind: "complete" }] }, full],
    ["news, one search capped: resumes there", { failed: false, capped: false, since, runStart, overlapDays: 2, queries: [{ kind: "complete" }, { kind: "resume", from: "2026-11-09T08:00:00.000Z" }] }, "2026-11-09T08:00:00.000Z"],
    ["news, page cap stopped the run before a search: unchanged", { failed: false, capped: true, since, runStart, overlapDays: 2, queries: [{ kind: "complete" }, { kind: "not_run" }] }, "2026-11-05T00:00:00.000Z"],
    ["news, no searches ran: as a clean run", { failed: false, capped: false, since, runStart, overlapDays: 2, queries: [] }, full],
    ["a resume point past the run start is clamped", { failed: false, capped: false, since, runStart, overlapDays: 2, queries: [{ kind: "resume", from: "2026-11-19T11:00:00.000Z" }] }, full],
  ];
  it.each(rows)("%s", (_n, input, want) => {
    expect(nextReadFrom(input).toISOString()).toBe(want);
  });
});

describe("webRecency", () => {
  const rows: [string, { readFrom: string | null; lastRunAt: string | null }, "month" | true | undefined][] = [
    ["first run: no limit", { readFrom: null, lastRunAt: null }, undefined],
    ["cursor within a month", { readFrom: "2026-11-01T00:00:00.000Z", lastRunAt: "2026-11-18T00:00:00.000Z" }, "month"],
    ["cursor pinned 40 days back by failed runs: the past year", { readFrom: "2026-10-10T00:00:00.000Z", lastRunAt: "2026-11-18T00:00:00.000Z" }, true],
  ];
  it.each(rows)("%s", (_n, feed, want) => {
    expect(webRecency(feed, now)).toBe(want);
  });
});
