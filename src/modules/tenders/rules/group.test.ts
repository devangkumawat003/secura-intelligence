import { describe, expect, it } from "vitest";
import { compactMoney, defaultMobileLane } from "./format";
import { groupKey, groupNotices } from "./group";

const n = (id: string, over: Partial<{ country: string | null; buyerName: string; title: string; publishedOn: string | null; awardedOn: string | null; firstSeenAt: string }> = {}) => ({
  id,
  country: "EE",
  buyerName: "Riigi Kaitseinvesteeringute Keskus",
  title: "MÕS lõhkepeade ostmine",
  publishedOn: "2026-09-01",
  awardedOn: null,
  firstSeenAt: "2026-10-01T00:00:00Z",
  ...over,
});

describe("one procedure, one card (TED notice + its update or award)", () => {
  it.each([
    ["same buyer and title, different case and accents", n("a"), n("b", { buyerName: "RIIGI KAITSEINVESTEERINGUTE KESKUS", title: "MOS lohkepeade ostmine." }), true],
    ["different title", n("a"), n("b", { title: "Something else" }), false],
    ["same title, other buyer", n("a"), n("b", { buyerName: "Politsei" }), false],
    ["same title and buyer, other country", n("a"), n("b", { country: "LV" }), false],
  ] as const)("%s", (_name, a, b, same) => {
    expect(groupKey(a) === groupKey(b)).toBe(same);
  });
  it("the newest notice leads the group (award before contract notice)", () => {
    const groups = groupNotices([n("cn", { publishedOn: "2026-03-01" }), n("can", { publishedOn: "2026-06-01", awardedOn: "2026-05-20" }), n("other", { title: "Other" })]);
    expect(groups.map((g) => [g.lead.id, g.notices.map((x) => x.id)])).toEqual([
      ["can", ["can", "cn"]],
      ["other", ["other"]],
    ]);
  });
});

describe("compact money on cards", () => {
  it.each([
    [300000000, "NOK", "NOK 300M"],
    [450000, "EUR", "€450K"],
    [4375, "EUR", "€4.4K"],
    [12500000, null, "12.5M"],
    [null, "EUR", null],
  ] as const)("%s %s → %s", (amount, currency, out) => {
    expect(compactMoney(amount, currency)?.replace(/ /g, " ") ?? null).toBe(out);
  });
});

describe("the column a phone shows first", () => {
  const zero = { early: 0, closing_soon: 0, open: 0, closed: 0, awarded: 0, cancelled: 0 };
  it.each([
    ["Act now when it has notices", { ...zero, closing_soon: 2, open: 5 }, "closing_soon"],
    ["else Open", { ...zero, open: 5, early: 1 }, "open"],
    ["else Planning", { ...zero, early: 1, awarded: 4 }, "early"],
    ["else the first column with notices", { ...zero, awarded: 4 }, "awarded"],
    ["nothing at all: Act now", zero, "closing_soon"],
  ] as const)("%s", (_n, counts, lane) => {
    expect(defaultMobileLane(counts)).toBe(lane);
  });
});
