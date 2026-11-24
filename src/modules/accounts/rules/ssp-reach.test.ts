import { describe, expect, it } from "vitest";
import { competitorsWithDrones, reachTierOf, type ReachRow } from "./ssp-reach";

const r = (id: string, over: Partial<ReachRow> = {}): ReachRow => ({ id, parentId: null, countryCode: "NO", evidence: "none", status: "qualified", ...over });

describe("SSP reach tag (owner, 24 Nov 2026)", () => {
  it("no tag unless Qualified", () => {
    expect(reachTierOf(r("a", { status: null, evidence: "dji" }), [])).toBeNull();
    expect(reachTierOf(r("a", { status: "parked", evidence: "dji" }), [])).toBeNull();
    expect(reachTierOf(r("a", { status: "disqualified" }), [])).toBeNull();
  });
  it("L1: the company runs drones itself (dji, dock or drone evidence)", () => {
    for (const evidence of ["dji", "dock", "drone"]) expect(reachTierOf(r("a", { evidence }), [])).toBe("L1");
  });
  it("mention or none is not own drones", () => {
    expect(reachTierOf(r("a", { evidence: "mention" }), [])).toBe("L3");
    expect(reachTierOf(r("a", { evidence: "none" }), [])).toBe("L3");
  });
  it("L2: no own drones, a same-country competitor has drones", () => {
    const rows = [r("a"), r("b", { evidence: "drone" })];
    expect(reachTierOf(rows[0]!, rows)).toBe("L2");
  });
  it("L3: no own drones and no competitor with drones", () => {
    const rows = [r("a"), r("b", { evidence: "none" })];
    expect(reachTierOf(rows[0]!, rows)).toBe("L3");
  });
  it("competitors must be in the same country", () => {
    const rows = [r("a"), r("b", { evidence: "dji", countryCode: "SE" })];
    expect(reachTierOf(rows[0]!, rows)).toBe("L3");
  });
  it("a competitor in the same group does not count", () => {
    const rows = [r("parent"), r("child", { parentId: "parent" }), r("other", { evidence: "dock" })];
    expect(competitorsWithDrones(rows[1]!, rows)).toBe(1); // only "other"; the parent is its own group
    const onlySibling = [r("p"), r("c", { parentId: "p" }), r("s", { parentId: "p", evidence: "dji" })];
    expect(competitorsWithDrones(onlySibling[1]!, onlySibling)).toBe(0);
  });
  it("no country → no competitors", () => {
    const rows = [r("a", { countryCode: null }), r("b", { evidence: "dji" })];
    expect(competitorsWithDrones(rows[0]!, rows)).toBe(0);
  });
});
