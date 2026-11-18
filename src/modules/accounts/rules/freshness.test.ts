import { describe, expect, it } from "vitest";
import { DEFAULT_FRESHNESS_PARAMS, freshnessBand, freshnessParamsSchema, newestDate, type FreshnessBand } from "./freshness";

const NOW = new Date("2026-11-10T12:00:00Z");

describe("rule 9.5 freshness bands (Fresh < 6 mo, Ageing 6–12, Stale > 12)", () => {
  const rows: Array<[string, string | null, FreshnessBand | null]> = [
    ["no dated fact → no band", null, null],
    ["yesterday → Fresh", "2026-11-09", "fresh"],
    ["future date → Fresh", "2027-01-01", "fresh"],
    ["5 months 30 days → Fresh", "2026-05-11", "fresh"],
    ["exactly 6 months → Ageing", "2026-05-10", "ageing"],
    ["9 months → Ageing", "2026-02-10", "ageing"],
    ["exactly 12 months → Ageing", "2025-11-10", "ageing"],
    ["12 months and a day → Stale", "2025-11-09", "stale"],
    ["3 years → Stale", "2023-06-01", "stale"],
    ["timestamp input", "2026-10-01T08:00:00Z", "fresh"],
    ["unreadable date → no band", "not a date", null],
  ];
  it.each(rows)("%s", (_name, date, band) => {
    expect(freshnessBand(date, NOW)).toBe(band);
  });

  it("reads other cut-offs from the rule version", () => {
    expect(freshnessBand("2026-08-01", NOW, { freshMonths: 3, staleMonths: 6 })).toBe("ageing");
    expect(freshnessBand("2026-04-01", NOW, { freshMonths: 3, staleMonths: 6 })).toBe("stale");
  });

  it("clamps month ends (31 Aug + 6 months = 28 Feb)", () => {
    expect(freshnessBand("2026-08-31", new Date("2027-02-27T00:00:00Z"))).toBe("fresh");
    expect(freshnessBand("2026-08-31", new Date("2027-02-28T00:00:00Z"))).toBe("ageing");
  });

  it("validates the params", () => {
    expect(freshnessParamsSchema.safeParse(DEFAULT_FRESHNESS_PARAMS).success).toBe(true);
    expect(freshnessParamsSchema.safeParse({ freshMonths: 12, staleMonths: 6 }).success).toBe(false);
  });

  it("picks the newest date", () => {
    expect(newestDate([null, "2025-01-01", "2026-06-22T00:00:00Z", undefined])).toBe("2026-06-22");
    expect(newestDate([])).toBeNull();
  });
});
