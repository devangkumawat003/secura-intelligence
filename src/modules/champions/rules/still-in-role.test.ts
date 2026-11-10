import { describe, expect, it } from "vitest";
import { checkStillInRole, DEFAULT_STILL_IN_ROLE_PARAMS } from "./still-in-role";

const d = (iso: string) => new Date(iso);
const now = d("2026-10-29T00:00:00Z");

describe("FR-CHAMP-6 / NFR-3: employment verified within 12 months", () => {
  it.each([
    ["verified last month, current job → ok", null, "2026-09-29T00:00:00Z", true, undefined],
    ["verified exactly 12 months ago → ok (inclusive)", null, "2025-10-29T00:00:00Z", true, undefined],
    ["verified 12 months and a day ago → verification_stale", null, "2025-10-28T00:00:00Z", false, "verification_stale"],
    ["never verified → never_verified", null, null, false, "never_verified"],
    ["employment ended → employment_ended", "2026-06-30T00:00:00Z", "2026-06-01T00:00:00Z", false, "employment_ended"],
    ["ended and never verified → employment_ended first", "2026-06-30T00:00:00Z", null, false, "employment_ended"],
    ["end date in the future → still current", "2027-03-31T00:00:00Z", "2026-10-01T00:00:00Z", true, undefined],
  ] as const)("%s", (_c, endDate, lastVerifiedAt, ok, code) => {
    const result = checkStillInRole({
      employment: { endDate: endDate ? d(endDate) : null, lastVerifiedAt: lastVerifiedAt ? d(lastVerifiedAt) : null },
      now,
    });
    expect(result.ok).toBe(ok);
    if (!result.ok) {
      expect(result.code).toBe(code);
      expect(result.message.length).toBeGreaterThan(0);
    }
  });

  it("default threshold is 12 months [OPEN]", () => {
    expect(DEFAULT_STILL_IN_ROLE_PARAMS).toEqual({ months: 12 });
  });

  it("threshold comes from rule_version params", () => {
    const employment = { endDate: null, lastVerifiedAt: d("2026-02-01T00:00:00Z") };
    expect(checkStillInRole({ employment, now, months: 6 })).toMatchObject({ ok: false, code: "verification_stale" });
    expect(checkStillInRole({ employment, now, months: 12 })).toEqual({ ok: true });
  });
});
