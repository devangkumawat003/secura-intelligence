import { describe, expect, it } from "vitest";
import { groupAnswers, type ReviewAnswer } from "./answers";
import { clusterFacts, clusterSummary, dockModelKey, dockVendorKey, type KnownFact } from "./fact-clusters";

const NOW = new Date("2026-11-18T09:00:00Z");
let n = 0;
const id = () => `00000000-0000-4000-8000-${String(++n).padStart(12, "0")}`;
type Tier = "primary" | "strong" | "weak";

function page(item: string, tier: Tier = "strong", seen = "2026-11-10") {
  return { sourceItemId: item, page: { title: "Page", url: `https://example.org/${item}`, tier, seenDate: seen, seenFromPublishDate: true } };
}
function row(item: string, over: Partial<ReviewAnswer> & Pick<ReviewAnswer, "question" | "field" | "value">, tier: Tier = "strong", seen?: string): ReviewAnswer {
  return { id: id(), words: "The police zone now runs 3 DJI Dock 3 units at the Noord station.", personId: null, groupKey: null, origin: "ai", verdict: "ok", verifierNote: null, createdAt: "2026-11-10T10:00:00Z", ...page(item, tier, seen), ...over };
}
function dock(item: string, v: { vendor?: string; model?: string; count?: number; site?: string }, tier: Tier = "strong", seen?: string): ReviewAnswer[] {
  const key = `g-${item}-${n}`;
  return Object.entries(v).map(([field, value]) => row(item, { question: "dock", field, value, groupKey: key }, tier, seen));
}
function stage(item: string, value: string, tier: Tier = "strong", seen?: string, words = "The zone has deployed its drone dock."): ReviewAnswer[] {
  return [row(item, { question: "stage", field: "stage", value, words }, tier, seen)];
}
const ctx = (originOf: Record<string, string | null> = {}, dockStage: KnownFact["stage"] = null) => ({ originOf: new Map(Object.entries(originOf)), dockStage, now: NOW });
const knownDock = (claimId: string, d: KnownFact["dock"]): KnownFact => ({ claimId, claimType: "dock_deployment", stage: null, dock: d, value: {}, eventDateIso: null, datePrecision: null });

describe("value keys", () => {
  it.each([
    ["Dock 3", "dock 3"],
    ["DJI Dock 3", "dock 3"],
    ["Dock3", "dock 3"],
    ["dji dock3", "dock 3"],
    ["Matrice 4TD", "matrice 4td"],
  ])("model %s → %s", (m, want) => expect(dockModelKey(m)).toBe(want));
  it.each([
    ["DJI", "Dock 3", "dji"],
    ["", "Dock 3", "dji"],
    [undefined, "M4TD", "dji"],
    ["Unknown", "Dock 3", "unknown"],
    ["", "X10 station", ""],
    ["Skydio", "Dock", "skydio"],
  ])("vendor %s + model %s → %s", (v, m, want) => expect(dockVendorKey(v, m)).toBe(want));
});

describe("clusterFacts (plan Part A)", () => {
  it("normal day: three outlets, same dock → one fact, three pages, two origins (a syndicated copy counts once)", () => {
    const groups = groupAnswers([
      ...dock("p1", { vendor: "DJI", model: "Dock 3", count: 3, site: "Noord" }, "strong", "2026-11-01"),
      ...dock("p2", { vendor: "DJI", model: "DJI Dock 3", count: 3, site: "noord" }, "strong", "2026-11-03"),
      ...dock("p3", { model: "Dock3", count: 3, site: "Noord" }, "strong", "2026-11-04"),
    ]);
    const [c, ...rest] = clusterFacts(groups, [], new Set(), ctx({ p3: "p2" }));
    expect(rest).toHaveLength(0);
    expect(c).toMatchObject({ question: "dock", status: "new", pageCount: 3, originCount: 2, wouldBe: "verified", bestTier: "strong", newestSeen: "2026-11-04" });
    expect(c?.answerIds).toHaveLength(11);
    expect(c?.priority).toBe("new_verified_dji_dock");
  });

  it.each([
    ["DJI M30 is a drone, not a dock", { vendor: "DJI", model: "M30" }, "The zone flies a DJI M30 from the station."],
    ["old news: seen 2024", { vendor: "DJI", model: "Dock 3" }, "The zone runs a DJI Dock 3."],
  ])("never priority: %s", (name, v, words) => {
    const rows = dock("pz", v, "primary", name.startsWith("old") ? "2024-03-01" : "2026-11-10").map((r) => ({ ...r, words }));
    const [c] = clusterFacts(groupAnswers(rows), [], new Set(), ctx());
    expect(c?.priority).toBeNull();
  });

  // Decision 28 (23 Nov 2026, rule 9.1 v6): one Strong origin makes a fact Verified (was Likely), so a new DJI dock
  // from one strong page is a priority.
  it("one strong page only → Verified, priority new DJI dock (decision 28)", () => {
    const [c] = clusterFacts(groupAnswers(dock("p1", { vendor: "DJI", model: "Dock 3", count: 3 })), [], new Set(), ctx());
    expect(c).toMatchObject({ wouldBe: "verified", priority: "new_verified_dji_dock" });
  });

  it("already known: the same dock is accepted → known, linked to the fact, never priority", () => {
    const [c] = clusterFacts(groupAnswers(dock("p4", { vendor: "DJI", model: "Dock 3", count: 3, site: "Noord" }, "primary")), [knownDock("c1", { vendor: "DJI", model: "Dock 3", count: 3, site: "Noord" })], new Set(), ctx());
    expect(c).toMatchObject({ status: "known", matchedClaimId: "c1", priority: null });
  });

  it("count changes 3 → 6 on the same dock → changes, linked to the fact", () => {
    const [c] = clusterFacts(groupAnswers(dock("p5", { vendor: "DJI", model: "Dock 3", count: 6, site: "Noord" })), [knownDock("c1", { vendor: "DJI", model: "Dock 3", count: 3, site: "Noord" })], new Set(), ctx());
    expect(c).toMatchObject({ status: "changes", matchedClaimId: "c1" });
  });

  it.each<[string, Parameters<typeof dock>[1], Parameters<typeof dock>[1]]>([
    ["a count and no count", { vendor: "DJI", model: "Dock 3", count: 3 }, { vendor: "DJI", model: "Dock 3" }],
    ["Unknown vendor and DJI", { vendor: "Unknown", model: "drone-in-a-box" }, { vendor: "DJI", model: "drone-in-a-box" }],
    ["two sites", { vendor: "DJI", model: "Dock 3", site: "Noord" }, { vendor: "DJI", model: "Dock 3", site: "Zuid" }],
    ["two counts", { vendor: "DJI", model: "Dock 3", count: 3 }, { vendor: "DJI", model: "Dock 3", count: 4 }],
  ])("never merged: %s", (_n, a, b) => {
    const out = clusterFacts(groupAnswers([...dock("pa", a), ...dock("pb", b)]), [], new Set(), ctx());
    expect(out).toHaveLength(2);
  });

  it("a contradicted page makes the whole fact 'contradicts'", () => {
    const groups = groupAnswers([...dock("p1", { vendor: "DJI", model: "Dock 3" }), ...dock("p2", { vendor: "DJI", model: "Dock 3" })]);
    const [c] = clusterFacts(groups, [], new Set([groups[1]!.key]), ctx());
    expect(c?.status).toBe("contradicts");
  });

  it("stage: same stage from two outlets joins; a stated month keeps them apart; moving up is priority", () => {
    const joined = clusterFacts(groupAnswers([...stage("s1", "deployed"), ...stage("s2", "Deployed")]), [], new Set(), ctx({}, "pilot"));
    expect(joined).toHaveLength(1);
    expect(joined[0]).toMatchObject({ pageCount: 2, priority: "stage_moved_up" });
    const dated = groupAnswers([
      ...stage("s3", "deployed"),
      row("s3", { question: "date", field: "date", value: "2026-03" }),
      ...stage("s4", "deployed"),
      row("s4", { question: "date", field: "date", value: "2026-09" }),
    ]);
    expect(clusterFacts(dated, [], new Set(), ctx()).filter((c) => c.question === "stage")).toHaveLength(2);
  });

  it("stage already accepted → known; a lower stage is not priority", () => {
    const known: KnownFact = { claimId: "c9", claimType: "stage", stage: "pilot", dock: null, value: {}, eventDateIso: null, datePrecision: null };
    const [c] = clusterFacts(groupAnswers(stage("s1", "pilot")), [known], new Set(), ctx({}, "deployed"));
    expect(c).toMatchObject({ status: "known", matchedClaimId: "c9", priority: null });
  });

  it("people join only on the same person; another role is 'changes'; no person stays per page", () => {
    const P = "00000000-0000-4000-8000-0000000000aa";
    const ppl = (item: string, role: string, personId: string | null) => [row(item, { question: "people", field: "role", value: role, personId, words: `${role} Jan Peeters said.` })];
    const out = clusterFacts(
      groupAnswers([...ppl("a", "Chief of police", P), ...ppl("b", "chief of Police", P), ...ppl("c", "Drone lead", null), ...ppl("d", "Drone lead", null)]),
      [{ claimId: "r1", claimType: "person_role", stage: null, dock: null, value: { roleTitle: "Commissioner" }, personId: P, eventDateIso: null, datePrecision: null }],
      new Set(),
      ctx(),
    );
    const person = out.find((c) => c.lead.personId === P);
    expect(person).toMatchObject({ status: "changes", matchedClaimId: "r1", pageCount: 2 });
    expect(out.filter((c) => !c.lead.personId)).toHaveLength(2);
  });

  it("money: same tender reference joins across pages; a tender seen this month with a deadline ahead is priority", () => {
    const t = (item: string) => [
      row(item, { question: "money", field: "tender.title", value: "Drone docks", groupKey: `t-${item}`, words: "Tender 2026/123 Drone docks, deadline 2026-12-01" }),
      row(item, { question: "money", field: "tender.reference", value: "2026/123", groupKey: `t-${item}`, words: "Tender 2026/123 Drone docks, deadline 2026-12-01" }),
      row(item, { question: "money", field: "tender.deadline", value: "2026-12-01", groupKey: `t-${item}`, words: "Tender 2026/123 Drone docks, deadline 2026-12-01" }),
    ];
    const [c, ...rest] = clusterFacts(groupAnswers([...t("m1"), ...t("m2")]), [], new Set(), ctx());
    expect(rest).toHaveLength(0);
    expect(c).toMatchObject({ pageCount: 2, priority: "dock_tender_open" });
  });

  it("order: priority, then new, changes, contradicts, known", () => {
    const groups = groupAnswers([
      ...dock("k", { vendor: "DJI", model: "Dock 2", count: 1, site: "A" }),
      ...dock("c", { vendor: "DJI", model: "Dock 2", count: 5, site: "B" }),
      ...dock("n", { vendor: "Skydio", model: "Dock" }),
      ...dock("p1", { vendor: "DJI", model: "Dock 3", count: 2 }, "primary"),
    ]);
    const out = clusterFacts(groups, [knownDock("x", { vendor: "DJI", model: "Dock 2", count: 1, site: "A" }), knownDock("y", { vendor: "DJI", model: "Dock 2", count: 4, site: "B" })], new Set(), ctx());
    // Decision 28: the strong page about the changed count (B: 4 → 5) is now Verified too, so it ranks as a priority.
    expect(out.map((c) => c.priority ?? c.status)).toEqual(["new_verified_dji_dock", "new_verified_dji_dock", "new", "known"]);
    expect(clusterSummary(out)).toMatchObject({ facts: 4, suggestions: 4, known: 1, changes: 1, new: 2, priority: 2 });
  });
});
