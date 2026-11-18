import { describe, expect, it } from "vitest";
import {
  INITIAL_BACKOFF_STATE,
  cooldownHours,
  isRestriction,
  nextBackoffState,
  type BackoffRun,
  type BackoffState,
} from "./backoff";

const T0 = new Date("2026-11-01T00:00:00.000Z");
const at = (hours: number) => new Date(T0.getTime() + hours * 3_600_000);
const hoursBetween = (a: string | null, b: Date) => (a === null ? null : (Date.parse(a) - b.getTime()) / 3_600_000);

describe("restriction markers", () => {
  it.each([
    ["HTTP 429", true],
    ["Too Many Requests", true],
    ["RATE_LIMIT", true],
    ["rate-limit hit", true],
    ["account restricted", true],
    ["temporarily blocked", true],
    ["checkpoint challenge", true],
    ["CAPTCHA", true],
    ["LOGIN_WALL", true],
    ["AUTH_WALL", true],
    ["authwall", true],
    ["Access Denied", true],
    ["403 Forbidden", true],
    ["Google News answered HTTP 403", true],
    ["HTTP 404", false],
    ["Google News answered HTTP 503 (its unusual-traffic block)", true],
    ["BROWSER_TIMEOUT", false],
    ["selector miss", false],
    ["500 internal server error", false],
  ])("%s → %s", (reason, expected) => {
    expect(isRestriction([reason])).toBe(expected);
  });

  it("checks every reason, not only the first (fix)", () => {
    expect(isRestriction(["timeout", "parse error", "HTTP 429"])).toBe(true);
    const r = nextBackoffState(INITIAL_BACKOFF_STATE, { kind: "failed", reasons: ["timeout", "captcha"] }, T0);
    expect(r.state.strikes).toBe(1);
    expect(r.skip).toBe(true);
  });
});

describe("cooldown length", () => {
  it.each([
    [1, 24],
    [2, 48],
    [3, 96],
    [4, 168],
    [5, 168],
    [10, 168],
  ])("strike %i → %i h", (strikes, hours) => {
    expect(cooldownHours(strikes)).toBe(hours);
  });
});

describe("nextBackoffState", () => {
  it("escalates 24 / 48 / 96 h across restrictions, with cooldown-skipped runs in between (fix)", () => {
    const restricted: BackoffRun = { kind: "failed", reasons: ["429 too many requests"] };
    const skipped: BackoffRun = { kind: "skipped_cooldown" };
    let s: BackoffState = INITIAL_BACKOFF_STATE;
    let now = T0;
    const seen: (number | null)[] = [];
    for (let i = 0; i < 3; i++) {
      const r = nextBackoffState(s, restricted, now);
      s = r.state;
      seen.push(hoursBetween(s.cooldownUntil, now));
      expect(r.alert).not.toBeNull();
      expect(r.skip).toBe(true);
      // Two scheduled runs land inside the cooldown and are skipped: nothing changes.
      for (const h of [6, 12]) {
        const k = nextBackoffState(s, skipped, new Date(now.getTime() + h * 3_600_000));
        expect(k.state).toBe(s);
        expect(k.alert).toBeNull();
        expect(k.skip).toBe(true);
      }
      now = new Date(Date.parse(s.cooldownUntil ?? "") + 3_600_000);
    }
    expect(seen).toEqual([24, 48, 96]);
    expect(s.strikes).toBe(3);
  });

  it("caps the cooldown at 168 h", () => {
    const s: BackoffState = { ...INITIAL_BACKOFF_STATE, strikes: 6, failingSince: T0.toISOString() };
    const r = nextBackoffState(s, { kind: "failed", reasons: ["captcha"] }, T0);
    expect(r.state.strikes).toBe(7);
    expect(hoursBetween(r.state.cooldownUntil, T0)).toBe(168);
  });

  it("a skipped run after the cooldown expired says skip: false and still changes nothing", () => {
    const s: BackoffState = { ...INITIAL_BACKOFF_STATE, strikes: 2, cooldownUntil: at(1).toISOString(), failingSince: T0.toISOString() };
    const r = nextBackoffState(s, { kind: "skipped_cooldown" }, at(2));
    expect(r.state).toBe(s);
    expect(r.skip).toBe(false);
  });

  it("alerts on the first failure, not on the next ones within 7 days, then re-alerts after 7 days", () => {
    const fail: BackoffRun = { kind: "failed", reasons: ["selector miss"] };
    const table: { hours: number; alert: boolean; days: number }[] = [
      { hours: 0, alert: true, days: 0 },
      { hours: 6, alert: false, days: 0 },
      { hours: 24 * 3, alert: false, days: 3 },
      { hours: 24 * 7 - 1, alert: false, days: 6 },
      { hours: 24 * 7, alert: true, days: 7 },
      { hours: 24 * 10, alert: false, days: 10 },
      { hours: 24 * 14, alert: true, days: 14 },
    ];
    let s: BackoffState = INITIAL_BACKOFF_STATE;
    for (const row of table) {
      const r = nextBackoffState(s, fail, at(row.hours));
      expect(r.alert !== null, `hour ${row.hours}`).toBe(row.alert);
      if (r.alert) expect(r.alert.failingForDays).toBe(row.days);
      expect(r.skip).toBe(false);
      expect(r.state.failingSince).toBe(T0.toISOString());
      s = r.state;
    }
  });

  it("always alerts on a restriction, even inside the 7-day window", () => {
    const s: BackoffState = { ...INITIAL_BACKOFF_STATE, failingSince: T0.toISOString(), lastAlertAt: at(1).toISOString() };
    const r = nextBackoffState(s, { kind: "failed", reasons: ["login wall"] }, at(2));
    expect(r.alert?.reason).toBe("login wall");
    expect(r.alert?.guidance).toMatch(/paused until/);
  });

  it("only a clean run clears the streak, strikes and cooldown", () => {
    let s = nextBackoffState(INITIAL_BACKOFF_STATE, { kind: "failed", reasons: ["captcha"] }, T0).state;
    // A plain failure keeps the strikes and the streak.
    s = nextBackoffState(s, { kind: "failed", reasons: ["timeout"] }, at(30)).state;
    expect(s.strikes).toBe(1);
    expect(s.failingSince).toBe(T0.toISOString());
    expect(s.lastReasons).toEqual(["timeout"]);
    // So the next restriction escalates to 48 h.
    const r = nextBackoffState(s, { kind: "failed", reasons: ["429"] }, at(31));
    expect(hoursBetween(r.state.cooldownUntil, at(31))).toBe(48);
    const clean = nextBackoffState(r.state, { kind: "clean" }, at(100));
    expect(clean.state).toEqual(INITIAL_BACKOFF_STATE);
    expect(clean.alert).toBeNull();
    expect(clean.skip).toBe(false);
  });

  it("a failure with no reasons still counts and alerts", () => {
    const r = nextBackoffState(INITIAL_BACKOFF_STATE, { kind: "failed", reasons: [] }, T0);
    expect(r.alert?.reason).toBe("unknown failure");
    expect(r.state.failingSince).toBe(T0.toISOString());
    expect(r.state.strikes).toBe(0);
  });

  it("a provider quota stop (Google / Firecrawl 429 for every caller) adds no strike, no cooldown and no alert", () => {
    const state = { ...INITIAL_BACKOFF_STATE };
    const r = nextBackoffState(state, { kind: "provider_limit", reasons: ["Firecrawl answered 429 too many requests (the plan's per-minute limit)"] }, new Date("2026-11-12T06:30:00Z"));
    expect(r.state.strikes).toBe(0);
    expect(r.state.cooldownUntil).toBeNull();
    expect(r.state.failingSince).toBeNull();
    expect(r.alert).toBeNull();
    expect(r.skip).toBe(false);
    expect(r.state.lastReasons).toEqual(["Firecrawl answered 429 too many requests (the plan's per-minute limit)"]);
  });

  it("a provider quota stop keeps an existing cooldown running", () => {
    const state = { ...INITIAL_BACKOFF_STATE, strikes: 2, cooldownUntil: "2026-11-14T00:00:00Z", failingSince: "2026-11-10T00:00:00Z" };
    const r = nextBackoffState(state, { kind: "provider_limit", reasons: [] }, new Date("2026-11-12T00:00:00Z"));
    expect(r.state.strikes).toBe(2);
    expect(r.state.cooldownUntil).toBe("2026-11-14T00:00:00Z");
    expect(r.skip).toBe(true);
  });

  it("does not mutate the input state", () => {
    const s: BackoffState = { ...INITIAL_BACKOFF_STATE, lastReasons: ["x"] };
    const copy = structuredClone(s);
    nextBackoffState(s, { kind: "failed", reasons: ["captcha"] }, T0);
    expect(s).toEqual(copy);
  });
});
