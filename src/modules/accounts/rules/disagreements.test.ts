import { describe, expect, it } from "vitest";
import { findDisagreements, type DisagreementFact, type DisagreementProof } from "./disagreements";

const proof = (sourceId: string, over: Partial<DisagreementProof> = {}): DisagreementProof => ({
  sourceId,
  stance: "supports",
  quote: `quote from ${sourceId}`,
  tier: "strong",
  pageTitle: `Page ${sourceId}`,
  publisher: null,
  date: "1 May 2026",
  ...over,
});

const fact = (id: string, over: Partial<DisagreementFact> = {}): DisagreementFact => ({
  id,
  claimType: "dock_deployment",
  sentence: `Fact ${id}.`,
  confidence: "likely",
  disputed: false,
  stage: null,
  eventDateIso: "2026-05-01",
  eventDate: "May 2026",
  dock: { vendor: "DJI", model: "Dock 2", count: 3, site: null },
  proof: [proof(`s-${id}`)],
  ...over,
});

const dock = (vendor: string | null, model: string | null, count: number | null, site: string | null = null) => ({
  vendor,
  model,
  count,
  site,
});

describe("findDisagreements: docks", () => {
  const cases: { name: string; facts: DisagreementFact[]; whats: string[] }[] = [
    { name: "same count, same model → nothing", facts: [fact("a"), fact("b")], whats: [] },
    {
      name: "different counts from different sources",
      facts: [fact("a"), fact("b", { dock: dock("DJI", "Dock 2", 5) })],
      whats: ["Sources give different numbers of docks"],
    },
    {
      name: "different counts at different sites → nothing",
      facts: [fact("a", { dock: dock("DJI", "Dock 2", 3, "North") }), fact("b", { dock: dock("DJI", "Dock 2", 5, "South") })],
      whats: [],
    },
    {
      name: "different counts in different months (growth) → nothing",
      facts: [fact("a"), fact("b", { dock: dock("DJI", "Dock 2", 5), eventDateIso: "2026-09-01" })],
      whats: [],
    },
    {
      name: "different models from different sources",
      facts: [fact("a"), fact("b", { dock: dock("DJI", "Dock 3", 3) })],
      whats: ["Sources name different docks"],
    },
    {
      name: "one source listing two models is not a conflict",
      facts: [fact("a", { proof: [proof("same")] }), fact("b", { dock: dock("Skydio", "X10", 2), proof: [proof("same")] })],
      whats: [],
    },
    {
      name: "unknown model matches any model",
      facts: [fact("a", { dock: dock("DJI", null, 3) }), fact("b")],
      whats: [],
    },
    {
      name: "a single dock fact never disagrees with itself",
      facts: [fact("a")],
      whats: [],
    },
  ];
  it.each(cases)("$name", ({ facts, whats }) => {
    expect(findDisagreements({ facts }).map((d) => d.what)).toEqual(whats);
  });

  it("sides name the source and date, never a table", () => {
    const [d] = findDisagreements({ facts: [fact("a"), fact("b", { dock: dock("DJI", "Dock 2", 5) })] });
    expect(d?.sides).toEqual([
      { text: "3 × DJI Dock 2", from: "Page s-a", when: "1 May 2026", factId: "a" },
      { text: "5 × DJI Dock 2", from: "Page s-b", when: "1 May 2026", factId: "b" },
    ]);
  });

  it("falls back to the publisher when the page has no title", () => {
    const [d] = findDisagreements({
      facts: [fact("a", { proof: [proof("x", { pageTitle: null, publisher: "Diário de Notícias" })] }), fact("b", { dock: dock("DJI", "Dock 2", 5) })],
    });
    expect(d?.sides[0]?.from).toBe("Diário de Notícias");
  });
});

describe("findDisagreements: stage", () => {
  const stage = (id: string, s: DisagreementFact["stage"], confidence: DisagreementFact["confidence"], iso: string) =>
    fact(id, { claimType: "stage", dock: null, stage: s, confidence, eventDateIso: iso, eventDate: iso.slice(0, 7) });

  const cases: { name: string; facts: DisagreementFact[]; count: number }[] = [
    { name: "newer probably-true different stage", facts: [stage("p", "pilot", "verified", "2026-01-01"), stage("d", "deployed", "likely", "2026-06-01")], count: 1 },
    { name: "newer probably-true same stage → nothing", facts: [stage("p", "pilot", "verified", "2026-01-01"), stage("q", "pilot", "likely", "2026-06-01")], count: 0 },
    { name: "older probably-true stage → nothing", facts: [stage("p", "pilot", "verified", "2026-06-01"), stage("i", "intent", "likely", "2026-01-01")], count: 0 },
    { name: "no proven stage → nothing", facts: [stage("d", "deployed", "likely", "2026-06-01")], count: 0 },
    { name: "weak 'not proven yet' stage is ignored", facts: [stage("p", "pilot", "verified", "2026-01-01"), stage("d", "deployed", "single_weak_source", "2026-06-01")], count: 0 },
  ];
  it.each(cases)("$name", ({ facts, count }) => {
    expect(findDisagreements({ facts })).toHaveLength(count);
  });

  it("uses plain stage words and links the newer fact", () => {
    const [d] = findDisagreements({ facts: [stage("p", "pilot", "verified", "2026-01-01"), stage("d", "deployed", "likely", "2026-06-01")] });
    expect(d?.what).toBe("Stage: proven “Testing (pilot)”, but a newer source says “Using it”");
    expect(d?.factId).toBe("d");
    expect(d?.sides.map((s) => s.text)).toEqual(["Proven: Testing (pilot) (2026-01)", "Probably true: Using it (2026-06)"]);
  });
});

describe("findDisagreements: a source disagrees", () => {
  const other = (id: string, over: Partial<DisagreementFact>) => fact(id, { claimType: "tender", dock: null, ...over });
  const cases: { name: string; f: DisagreementFact; count: number }[] = [
    { name: "no disagreeing proof → nothing", f: other("t", {}), count: 0 },
    {
      name: "disputed fact with a weaker disagreeing source",
      f: other("t", { disputed: true, proof: [proof("a", { tier: "primary" }), proof("b", { stance: "contradicts", tier: "weak" })] }),
      count: 1,
    },
    {
      name: "contradicted fact with only a disagreeing source",
      f: other("t", { confidence: "sources_disagree", proof: [proof("b", { stance: "contradicts" })] }),
      count: 1,
    },
    {
      name: "disputed flag but no disagreeing quote → nothing to show",
      f: other("t", { disputed: true }),
      count: 0,
    },
  ];
  it.each(cases)("$name", ({ f, count }) => {
    expect(findDisagreements({ facts: [f] })).toHaveLength(count);
  });

  it("shows both quotes with their sources", () => {
    const [d] = findDisagreements({
      facts: [other("t", { disputed: true, proof: [proof("a"), proof("b", { stance: "contradicts", quote: "No tender was published." })] })],
    });
    expect(d?.what).toBe("Fact t.");
    expect(d?.sides.map((s) => `${s.text} — from ${s.from}`)).toEqual([
      "Agrees: “quote from a” — from Page a",
      "Disagrees: “No tender was published.” — from Page b",
    ]);
  });
});
