import { describe, expect, it } from "vitest";
import { keywordsFor } from "./keywords";
import { accountWatchQueries, siteWatchQueries } from "./queries";
import { orderFeedQueries, runQueries } from "./query-order";
import { DEFAULT_RADAR_PARAMS, RADAR_BANDS } from "./radar";

const row = (id: string, position: number | null, created_at: string) => ({ id, position, created_at });

describe("orderFeedQueries (Phase 4 item 2: template order, not creation time)", () => {
  it("a re-inserted template row keeps its template place", () => {
    // The 18 Nov plural change: the dock search (template position 0) was retired and inserted again, last.
    const rows = [row("b", 1, "2026-11-12T00:00:01Z"), row("c", 2, "2026-11-12T00:00:02Z"), row("a", 0, "2026-11-18T00:00:00Z")];
    expect(orderFeedQueries(rows).map((r) => r.id)).toEqual(["a", "b", "c"]);
  });
  it("rows without a position come after, in creation order", () => {
    const rows = [row("old2", null, "2026-11-02T00:00:00Z"), row("old1", null, "2026-11-01T00:00:00Z"), row("new", 0, "2026-11-19T00:00:00Z")];
    expect(orderFeedQueries(rows).map((r) => r.id)).toEqual(["new", "old1", "old2"]);
  });
  it("ties on position fall back to creation time, then id", () => {
    const rows = [row("y", 1, "2026-11-02T00:00:00Z"), row("x", 1, "2026-11-02T00:00:00Z"), row("w", 1, "2026-11-01T00:00:00Z")];
    expect(orderFeedQueries(rows).map((r) => r.id)).toEqual(["w", "x", "y"]);
  });
  it("runQueries takes the first `max`", () => {
    const rows = [row("c", 2, "1"), row("a", 0, "3"), row("b", 1, "2")];
    expect(runQueries(rows, 2).map((r) => r.id)).toEqual(["a", "b"]);
    expect(runQueries(rows, null).map((r) => r.id)).toEqual(["a", "b", "c"]);
  });
});

describe("the dock search is inside every band's query limit", () => {
  const cases: [string, string, string | null][] = [
    ["BE nl", "BE", "nl"],
    ["NO", "NO", "no"],
    ["GB", "GB", "en"],
    ["DE", "DE", "de"],
  ];
  for (const band of RADAR_BANDS) {
    const limit = DEFAULT_RADAR_PARAMS.queryLimit[band];
    it.each(cases)(`news watch, ${band} band (limit ${limit ?? "all"}): %s`, (_n, country, language) => {
      const qs = accountWatchQueries({ names: ["Politiezone Westkust", "PZ Westkust"], country, language, domain: "politie.be" });
      const dock = keywordsFor(language ?? "en").dock.slice(0, 3).map((w) => w.toLowerCase());
      const run = limit ? qs.slice(0, limit) : qs;
      expect(run.some((q) => dock.some((w) => q.query.toLowerCase().includes(w)))).toBe(true);
    });
    it(`web watch, ${band} band: the dock search runs`, () => {
      const qs = siteWatchQueries({ names: ["Politiezone Westkust"], country: "BE", language: "nl", domain: "politie.be" });
      const dock = keywordsFor("nl").dock[0]?.toLowerCase() ?? "";
      const run = limit ? qs.slice(0, limit) : qs;
      expect(run.some((q) => q.query.toLowerCase().includes(dock))).toBe(true);
    });
  }
});
