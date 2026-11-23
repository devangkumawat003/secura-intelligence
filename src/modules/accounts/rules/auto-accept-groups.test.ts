import { describe, expect, it } from "vitest";
import { autoAcceptGroupKey, groupAutoAcceptItems, type GroupableItem } from "./auto-accept-groups";

describe("autoAcceptGroupKey", () => {
  const simon = "06da26aa-0000-0000-0000-000000000000";
  it("a person's role facts with different titles are one group", () => {
    const a = autoAcceptGroupKey({ kind: "fact", claimType: "person_role", personId: simon, stage: null, value: { roleTitle: "Head of Drones Programme" } }, "x");
    const b = autoAcceptGroupKey({ kind: "fact", claimType: "person_role", personId: simon, stage: null, value: { roleTitle: "head of BTP's drones programme" } }, "y");
    expect(a).toBe(b);
  });
  it("the role check and the contact status of that person join the same group", () => {
    expect(autoAcceptGroupKey({ kind: "employment", personId: simon }, "x")).toBe(autoAcceptGroupKey({ kind: "contact_status", personId: simon }, "y"));
  });
  it("docks group by maker, model and site", () => {
    const k = (v: Record<string, unknown>) => autoAcceptGroupKey({ kind: "fact", claimType: "dock_deployment", personId: null, stage: null, value: v }, "x");
    expect(k({ vendor: "Unknown", site: "Leeds" })).toBe(k({ vendor: "unknown", site: "LEEDS" }));
    expect(k({ vendor: "Unknown", site: "Leeds" })).not.toBe(k({ vendor: "Unknown", site: "Manchester" }));
  });
  it("tenders group by reference, else title", () => {
    const k = (v: Record<string, unknown>) => autoAcceptGroupKey({ kind: "fact", claimType: "tender", personId: null, stage: null, value: v }, "x");
    expect(k({ title: "Drone package" })).toBe(k({ title: "drone package", deadline: "2026-12-01" }));
    expect(k({ title: "Drone package" })).not.toBe(k({ title: "Purchase of Drones" }));
  });
  it("name matches group by the folded name", () => {
    expect(autoAcceptGroupKey({ kind: "name", raw: "British Transport Police Authority" }, "a")).toBe(autoAcceptGroupKey({ kind: "name", raw: "british transport police authority" }, "b"));
  });
  it("no person → the item's own fallback key", () => expect(autoAcceptGroupKey({ kind: "employment", personId: null }, "own")).toBe("own"));
});

describe("groupAutoAcceptItems", () => {
  const item = (groupKey: string, description: string, host: string | null, date: string | null): GroupableItem => ({
    groupKey,
    kind: "fact",
    description,
    source: host ? { host, date } : null,
  });
  it("one row per fact, shortest wording, hosts newest first", () => {
    const groups = groupAutoAcceptItems([
      item("p", "Simon Bachelor is Head of Drones Programme at British Transport Police at British Transport Police.", "ukaviation.aero", "2026-09-16"),
      item("t", "British Transport Police published a tender: Drone package.", "drone-consult.com", "2026-11-10"),
      item("p", "Simon Bachelor is BTP's head of drones programme at British Transport Police.", "express.co.uk", "2026-08-24"),
      item("p", "Simon Bachelor is Head of Drones Programme at BTP at British Transport Police.", "totaltele.com", "2026-09-21"),
    ]);
    expect(groups.map((g) => [g.key, g.items.length])).toEqual([
      ["p", 3],
      ["t", 1],
    ]);
    expect(groups[0]?.description).toBe("Simon Bachelor is BTP's head of drones programme at British Transport Police.");
    expect(groups[0]?.hosts).toEqual(["totaltele.com", "ukaviation.aero", "express.co.uk"]);
    expect(groups[0]?.newestDate).toBe("2026-09-21");
  });
});
