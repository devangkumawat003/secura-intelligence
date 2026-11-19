import { describe, expect, it } from "vitest";
import {
  agreedGroups,
  answerScalar,
  canonicalField,
  conflictingGroupKeys,
  draftFromGroup,
  groupAnswers,
  proofWords,
  readAnswerDate,
  reviewGaps,
  valueAppearsInWords,
  withAnswersAccepted,
  worstVerdictOf,
  type ReviewAnswer,
  type VerifierVerdict,
} from "./answers";
import { scoreFitIntent, type FitIntentInput } from "./fit-intent";
import { inWords } from "./value-check";

const PAGE_A = "00000000-0000-4000-8000-00000000000a";
const PAGE_B = "00000000-0000-4000-8000-00000000000b";
const PERSON = "00000000-0000-4000-8000-0000000000aa";

let n = 0;
function ans(over: Partial<ReviewAnswer> & Pick<ReviewAnswer, "question" | "field" | "value">): ReviewAnswer {
  n += 1;
  return {
    id: `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`,
    words: "The police now run 3 DJI Dock 2 units at Santarém since June 2026.",
    sourceItemId: PAGE_A,
    personId: null,
    groupKey: null,
    origin: "import",
    verdict: null,
    verifierNote: null,
    createdAt: `2026-10-30T10:00:${String(n % 60).padStart(2, "0")}Z`,
    page: { title: "Press release", url: "https://example.org/a", tier: "primary", seenDate: "2026-06-20", seenFromPublishDate: true },
    ...over,
  };
}

const dockRows = (key = "g1", page = PAGE_A, tier: "primary" | "strong" = "primary") => [
  ans({ question: "dock", field: "vendor", value: "DJI", groupKey: key, sourceItemId: page, page: { title: "P", url: "u", tier, seenDate: "2026-06-20", seenFromPublishDate: true } }),
  ans({ question: "dock", field: "model", value: { model: "Dock 2" }, groupKey: key, sourceItemId: page, page: { title: "P", url: "u", tier, seenDate: "2026-06-20", seenFromPublishDate: true } }),
  ans({ question: "dock", field: "count", value: 3, groupKey: key, sourceItemId: page, page: { title: "P", url: "u", tier, seenDate: "2026-06-20", seenFromPublishDate: true } }),
  ans({ question: "dock", field: "dock_site", value: { value: "Santarém" }, groupKey: key, sourceItemId: page, page: { title: "P", url: "u", tier, seenDate: "2026-06-20", seenFromPublishDate: true } }),
];

describe("canonicalField", () => {
  it.each([
    ["dock", "dock_vendor", "vendor"],
    ["dock", "maker", "vendor"],
    ["dock", "site", "site"],
    ["money", "tender", "tender.title"],
    ["money", "tender_estimated_value", "tender.estimatedValue"],
    ["money", "grant", "grant.programme"],
    ["money", "grant.amount", "grant.amount"],
    ["people", "role_title", "role"],
    ["people", "proof_type", "proofType"],
    ["stage", "anything", "stage"],
    ["date", "start", "date"],
  ] as const)("%s %s → %s", (q, f, out) => {
    expect(canonicalField(q, f)).toBe(out);
  });
});

describe("answerScalar / readAnswerDate", () => {
  it.each([
    [{ field: "vendor", value: "DJI" }, "DJI"],
    [{ field: "vendor", value: { vendor: "DJI" } }, "DJI"],
    [{ field: "dock_site", value: { site: "Porto" } }, "Porto"],
    [{ field: "count", value: { value: 3 } }, 3],
    [{ field: "count", value: {} }, null],
    [{ field: "vendor", value: "  " }, null],
  ])("%o → %s", (a, out) => {
    expect(answerScalar(a)).toBe(out);
  });

  it.each([
    ["2026-06-18", { eventDate: "2026-06-18", datePrecision: "day" }],
    ["2026-06", { eventDate: "2026-06-01", datePrecision: "month" }],
    ["2026", { eventDate: "2026-01-01", datePrecision: "year" }],
    [{ date: "2026-06-18", precision: "month" }, { eventDate: "2026-06-18", datePrecision: "month" }],
    [{ date: "2026-06", precision: "day" }, { eventDate: "2026-06-01", datePrecision: "month" }],
    ["June 2026", null],
    ["2026-13-01", null],
    [null, null],
  ] as const)("%o → %o", (v, out) => {
    expect(readAnswerDate(v)).toEqual(out);
  });
});

describe("groupAnswers", () => {
  it("two ungrouped AI rows (own keys since Phase 3) make two facts; the old shared key merged them", () => {
    const one = ans({ question: "dock", field: "vendor", value: "DJI", groupKey: "ai:r:acc:row-1", origin: "ai" });
    const two = ans({ question: "dock", field: "vendor", value: "Skydio", groupKey: "ai:r:acc:row-2", origin: "ai" });
    expect(groupAnswers([one, two]).map((g) => g.fields.vendor)).toEqual(["DJI", "Skydio"]);
    const shared = groupAnswers([{ ...one, groupKey: "ai:r:row" }, { ...two, groupKey: "ai:r:row" }]);
    expect(shared).toHaveLength(1);
  });

  it("one key shared by rows about two people makes two facts", () => {
    const OTHER = "00000000-0000-4000-8000-0000000000bb";
    const groups = groupAnswers([
      ans({ question: "people", field: "role", value: "Head of drones", groupKey: "ai:r:row", personId: PERSON }),
      ans({ question: "people", field: "role", value: "Chief", groupKey: "ai:r:row", personId: OTHER }),
    ]);
    expect(groups.map((g) => [g.personId, g.fields.role])).toEqual([
      [PERSON, "Head of drones"],
      [OTHER, "Chief"],
    ]);
  });

  it("rows with one group key make one fact; the date joins it", () => {
    const date = ans({ question: "date", field: "date", value: "2026-06", groupKey: "g1", words: "since June 2026" });
    const groups = groupAnswers([...dockRows(), date]);
    expect(groups).toHaveLength(1);
    expect(groups[0]?.fields).toEqual({ vendor: "DJI", model: "Dock 2", count: 3, site: "Santarém" });
    expect(groups[0]?.date?.id).toBe(date.id);
  });

  it("without a key, rows group by page + question; a lone date joins the only fact on its page", () => {
    const rows = [
      ans({ question: "stage", field: "stage", value: "deployed" }),
      ans({ question: "date", field: "date", value: "2026-06", words: "since June 2026" }),
      ans({ question: "stage", field: "stage", value: "pilot", sourceItemId: PAGE_B }),
    ];
    const groups = groupAnswers(rows);
    expect(groups.map((g) => g.question)).toEqual(["stage", "stage"]);
    expect(groups.find((g) => g.sourceItemId === PAGE_A)?.date).not.toBeNull();
  });

  it("money splits into tender and grant; a date with no fact stands alone", () => {
    const groups = groupAnswers([
      ans({ question: "money", field: "tender", value: "Docked drones RFP", groupKey: "m" }),
      ans({ question: "money", field: "grant", value: "PRR", groupKey: "m" }),
      ans({ question: "date", field: "date", value: "2026", groupKey: "orphan", words: "in 2026" }),
    ]);
    expect(groups.map((g) => `${g.question}:${g.moneyKind ?? "-"}`)).toEqual(["money:tender", "money:grant", "date:-"]);
  });

  it("within a question, newest publish date first; pages with no publish date last, newest saved first", () => {
    const page = (seenDate: string, seenFromPublishDate: boolean) => ({ title: "P", url: "u", tier: "strong" as const, seenDate, seenFromPublishDate });
    const groups = groupAnswers([
      ans({ question: "stage", field: "stage", value: "pilot", sourceItemId: "p1", page: page("2026-11-03", false) }),
      ans({ question: "stage", field: "stage", value: "intent", sourceItemId: "p2", page: page("2021-02-01", true) }),
      ans({ question: "stage", field: "stage", value: "deployed", sourceItemId: "p3", page: page("2024-05-10", true) }),
      ans({ question: "stage", field: "stage", value: "expanded", sourceItemId: "p4", page: page("2026-10-01", false) }),
      ans({ question: "dock", field: "vendor", value: "DJI", sourceItemId: "p5", page: page("2019-01-01", true) }),
    ]);
    expect(groups.map((g) => g.sourceItemId)).toEqual(["p5", "p3", "p2", "p1", "p4"]);
  });

  it("the worst verdict and the strongest automated origin are shown", () => {
    const rows = dockRows();
    rows[0] = { ...rows[0]!, verdict: "ok", origin: "ai" }; // index 0 exists: dockRows returns four rows
    rows[1] = { ...rows[1]!, verdict: "not_supported" }; // index 1 exists (four rows)
    const [g] = groupAnswers(rows);
    expect(g?.verdict).toBe("not_supported");
    expect(g?.origin).toBe("ai");
  });
});

describe("worstVerdictOf: one checked row never stands for an unchecked one (remediation plan Phase 7)", () => {
  it.each<[string, (VerifierVerdict | null)[], VerifierVerdict | null]>([
    ["every row agrees", ["ok", "ok"], "ok"],
    ["one agrees, one not checked → not checked (was ok)", ["ok", null], null],
    ["not checked first, then agrees → not checked", [null, "ok"], null],
    ["found by verification and agrees", ["ok", "missed"], "missed"],
    ["found by verification and not checked → not checked", ["missed", null], null],
    ["not checked and wrong → wrong", [null, "wrong"], "wrong"],
    ["not checked and not supported → not supported", ["not_supported", null], "not_supported"],
    ["wrong beats not supported", ["not_supported", "wrong", "ok"], "wrong"],
    ["no row checked", [null, null], null],
    ["no rows", [], null],
  ])("%s", (_n, verdicts, expected) => {
    expect(worstVerdictOf(verdicts)).toBe(expected);
  });

  it("a group with an agreed row and an unchecked row is not checked", () => {
    const rows = dockRows();
    rows[0] = { ...rows[0]!, verdict: "ok" }; // index 0 exists: dockRows returns four rows
    const [g] = groupAnswers(rows);
    expect(g?.verdict).toBeNull();
    const all = groupAnswers(dockRows().map((r) => ({ ...r, verdict: "ok" as const })));
    expect(all[0]?.verdict).toBe("ok");
  });
});

describe("owner decision 25: future words make the stage Intent", () => {
  it("deployed from future words becomes Intent", () => {
    const [g] = groupAnswers([ans({ question: "stage", field: "stage", value: "deployed", words: "The police will deploy docked drones next year." })]);
    const r = g ? draftFromGroup(g) : null;
    expect(r?.ok).toBe(true);
    if (r?.ok) expect(r.draft.stage).toBe("intent");
  });

  it("remediation plan Phase 7: deployed on trial words becomes Pilot, the same cap as the AI check", () => {
    const [g] = groupAnswers([ans({ question: "stage", field: "stage", value: "deployed", words: "Es ist Teil eines Pilotprojekts, das die Hamburger Polizei derzeit erprobt." })]);
    const r = g ? draftFromGroup(g) : null;
    expect(r?.ok).toBe(true);
    if (r?.ok) expect(r.draft.stage).toBe("pilot");
    const [plain] = groupAnswers([ans({ question: "stage", field: "stage", value: "deployed", words: "Remotely piloted aircraft are used every day." })]);
    const p = plain ? draftFromGroup(plain) : null;
    if (p?.ok) expect(p.draft.stage).toBe("deployed");
  });

  it("owner, 19 Nov 2026: Ended on trial / test words becomes Pilot; Ended on the programme stopping stays Ended", () => {
    const [g] = groupAnswers([ans({ question: "stage", field: "stage", value: "ended", words: "Tatrzańskie ochotnicze pogotowie ratunkowe zakończyło testy nowych stacji dokujących dla dronów." })]);
    const r = g ? draftFromGroup(g) : null;
    expect(r?.ok).toBe(true);
    if (r?.ok) expect(r.draft.stage).toBe("pilot");
    const [stopped] = groupAnswers([ans({ question: "stage", field: "stage", value: "ended", words: "The force stopped its drone programme in 2024." })]);
    const s2 = stopped ? draftFromGroup(stopped) : null;
    expect(s2?.ok).toBe(true);
    if (s2?.ok) expect(s2.draft.stage).toBe("ended");
  });
});

describe("draftFromGroup", () => {
  it("dock: value from the fields, proof = the words, stated date on the same page", () => {
    const date = ans({ question: "date", field: "date", value: "2026-06", groupKey: "g1", words: "since June 2026" });
    const [g] = groupAnswers([...dockRows(), date]);
    const r = g ? draftFromGroup(g) : null;
    expect(r?.ok).toBe(true);
    if (!r?.ok) return;
    expect(r.draft).toMatchObject({
      claimType: "dock_deployment",
      value: { vendor: "DJI", model: "Dock 2", count: 3, site: "Santarém" },
      proof: { itemId: PAGE_A },
      date: { eventDate: "2026-06-01", datePrecision: "month", words: "since June 2026", itemId: PAGE_A },
      origin: "import",
    });
    expect(r.draft.decidedIds).toContain(date.id);
  });

  describe("dock vendor (owner, 3 Nov 2026)", () => {
    const boxOnly = () => [
      ans({ question: "dock", field: "count", value: 3, groupKey: "box", words: "de inzet van drie drone-in-a-box-systemen" }),
    ];
    const pageVendors = [{ vendor: "Citymesh", words: "Het netwerk wordt beheerd door Citymesh." }];

    it("no vendor: blocked until a person gives one", () => {
      const [g] = groupAnswers(boxOnly());
      const r = g ? draftFromGroup(g) : null;
      expect(r?.ok).toBe(false);
    });

    it("Unknown is chosen, not read from the words", () => {
      const [g] = groupAnswers(boxOnly());
      const r = g ? draftFromGroup(g, { vendor: "unknown" }) : null;
      expect(r?.ok && r.draft.value).toMatchObject({ vendor: "Unknown", count: 3 });
      expect(r?.ok && r.draft.vendorProof).toBeNull();
    });

    it("a vendor named elsewhere on the page: allowed, its sentence is a second proof", () => {
      const [g] = groupAnswers(boxOnly());
      const r = g ? draftFromGroup(g, { vendor: "citymesh" }, undefined, pageVendors) : null;
      expect(r?.ok && r.draft.value).toMatchObject({ vendor: "Citymesh" });
      expect(r?.ok && r.draft.vendorProof).toEqual({ itemId: PAGE_A, quote: "Het netwerk wordt beheerd door Citymesh." });
    });

    it("a vendor named nowhere on the page: refused", () => {
      const [g] = groupAnswers(boxOnly());
      const r = g ? draftFromGroup(g, { vendor: "DJI" }, undefined, pageVendors) : null;
      expect(r).toMatchObject({ ok: false, problem: "not_in_words", message: "vendor" });
    });

    it("owner decision 25: the reader's vendor sentence is a second proof when the quote does not name it", () => {
      const rows = [
        ans({ question: "dock", field: "count", value: 3, groupKey: "v1", words: "Drie dronedokken staan op het dak van het commissariaat. Er zijn 3 docks." }),
        ans({ question: "dock", field: "vendor", value: "DJI", groupKey: "v1", words: "De toestellen zijn van DJI." }),
      ];
      const [g] = groupAnswers(rows);
      const r = g ? draftFromGroup(g) : null;
      expect(r?.ok && r.draft.value).toMatchObject({ vendor: "DJI" });
      expect(r?.ok && r.draft.vendorProof).toEqual({ itemId: PAGE_A, quote: "De toestellen zijn van DJI." });
    });

    it("a vendor in the quote needs no second proof", () => {
      const [g] = groupAnswers(dockRows());
      const r = g ? draftFromGroup(g, {}, undefined, pageVendors) : null;
      expect(r?.ok && r.draft.vendorProof).toBeNull();
    });
  });

  it("a date on another page is left open", () => {
    const date = ans({ question: "date", field: "date", value: "2026-06", groupKey: "g1", sourceItemId: PAGE_B, words: "June 2026" });
    const [g] = groupAnswers([...dockRows(), date]);
    const r = g ? draftFromGroup(g) : null;
    expect(r?.ok && r.dateLeftOpen).toBe(true);
    expect(r?.ok && r.draft.date).toBeNull();
    expect(r?.ok && r.draft.decidedIds).not.toContain(date.id);
  });

  it.each([
    ["stage", [ans({ question: "stage", field: "stage", value: "Pilot" })], "stage"],
    ["tender", [ans({ question: "money", field: "tender_title", value: "Docked drones RFP" })], "tender"],
    ["grant", [ans({ question: "money", field: "grant", value: "PRR" })], "grant"],
    ["person", [ans({ question: "people", field: "role", value: "head of the drone unit", personId: PERSON })], "person_role"],
  ] as const)("%s → %s", (_n, rows, type) => {
    const [g] = groupAnswers([...rows]);
    const r = g ? draftFromGroup(g) : null;
    expect(r?.ok && r.draft.claimType).toBe(type);
  });

  it.each([
    ["person not matched", [ans({ question: "people", field: "role", value: "head of drones" })], "need_person"],
    ["dock with no maker", [ans({ question: "dock", field: "count", value: 3 })], "bad_value"],
    ["unknown stage", [ans({ question: "stage", field: "stage", value: "launched" })], "bad_value"],
    ["date alone", [ans({ question: "date", field: "date", value: "2026", words: "in 2026" })], "date_only"],
  ] as const)("%s → %s", (_n, rows, problem) => {
    const [g] = groupAnswers([...rows]);
    const r = g ? draftFromGroup(g) : null;
    expect(r?.ok).toBe(false);
    if (r && !r.ok) expect(r.problem).toBe(problem);
  });

  it("edits must stay inside the words; chosen fields need not", () => {
    const [g] = groupAnswers(dockRows());
    if (!g) throw new Error("no group");
    const ok = draftFromGroup(g, { count: 3, site: "santarém" }, inWords);
    expect(ok.ok).toBe(true);
    const bad = draftFromGroup(g, { site: "Lisbon" }, inWords);
    expect(bad.ok === false && bad.problem).toBe("not_in_words");
    const edited = draftFromGroup(g, { model: "Dock" }, inWords);
    expect(edited.ok && edited.draft.editedIds).toHaveLength(1);
    const [stage] = groupAnswers([ans({ question: "stage", field: "stage", value: "deployed" })]);
    if (!stage) throw new Error("no group");
    const r = draftFromGroup(stage, { stage: "pilot" }, inWords);
    expect(r.ok && r.draft.stage).toBe("pilot");
  });
});

describe("valueAppearsInWords", () => {
  it.each([
    ["site", "SANTARÉM", "at Santarém today", true],
    ["count", 3, "three docks", true],
    ["count", 14, "about 14 stations", true],
    ["count", 4, "about 14 stations", false],
    ["date", "2026-06", "since June 2026", true],
    ["date", "2025-06", "since June 2026", false],
    ["site", "Porto", "at Santarém", false],
  ] as const)("%s %s in “%s” = %s", (field, value, words, ok) => {
    expect(valueAppearsInWords(field, value, words)).toBe(ok);
  });
});

describe("proofWords", () => {
  it("picks the words that hold all others, else the longest", () => {
    const a = ans({ question: "dock", field: "vendor", value: "DJI", words: "3 DJI Dock 2" });
    const b = ans({ question: "dock", field: "site", value: "x", words: "The police run 3 DJI Dock 2 at Santarém" });
    expect(proofWords([a, b])).toBe(b.words);
    const c = ans({ question: "dock", field: "site", value: "x", words: "short" });
    const d = ans({ question: "dock", field: "site", value: "x", words: "a bit longer words" });
    expect(proofWords([c, d])).toBe(d.words);
  });
});

describe("conflicts and agreed", () => {
  it("two pages naming different dock makers conflict; agreed excludes them and flagged ones", () => {
    const skydio = ans({ question: "dock", field: "vendor", value: "Skydio", groupKey: "g2", sourceItemId: PAGE_B, words: "Skydio docks" });
    const stage = ans({ question: "stage", field: "stage", value: "pilot", verdict: "wrong", words: "a pilot" });
    const groups = groupAnswers([...dockRows(), skydio, stage]);
    const conflicts = conflictingGroupKeys(groups, [], null);
    expect(conflicts.size).toBe(2);
    expect(agreedGroups(groups, conflicts)).toHaveLength(0);
    const clean = groupAnswers(dockRows());
    expect(agreedGroups(clean, conflictingGroupKeys(clean, [], null))).toHaveLength(1);
  });

  it("two new stage answers for the same month with different stages conflict", () => {
    const groups = groupAnswers([
      ans({ question: "stage", field: "stage", value: "pilot", words: "a pilot" }),
      ans({ question: "stage", field: "stage", value: "deployed", sourceItemId: PAGE_B, words: "in use" }),
    ]);
    expect(conflictingGroupKeys(groups, [], null).size).toBe(2);
  });
});

describe("reviewGaps", () => {
  it("lists what no accepted fact answers, with how many new answers may fill it", () => {
    const gaps = reviewGaps([], groupAnswers([...dockRows(), ans({ question: "date", field: "date", value: "2026", groupKey: "g1", words: "2026" })]));
    expect(gaps).toEqual([
      { kind: "noStatedDate", mayFill: 1 },
      { kind: "oneSource", mayFill: 1 },
      { kind: "noDockMaker", mayFill: 1 },
      { kind: "noPerson", mayFill: 0 },
    ]);
  });

  it("no gaps when facts answer everything", () => {
    const facts = [
      { claimType: "dock_deployment", statedDate: "2026-06-01", dockVendor: "DJI", proofPageIds: [PAGE_A] },
      { claimType: "person_role", statedDate: null, dockVendor: null, proofPageIds: [PAGE_B] },
    ];
    expect(reviewGaps(facts, [])).toEqual([]);
  });
});

describe("impact preview", () => {
  it("an agency's own page proving a DJI dock lifts Intent; trusted press lifts it less", () => {
    const base: FitIntentInput = { agencyType: "police_local", sizeBand: "regional", countryPriority: "medium", facts: [], contactStatuses: [] };
    const today = new Date("2026-10-30T00:00:00Z");
    const before = scoreFitIntent(base, today);
    const after = scoreFitIntent(withAnswersAccepted(base, groupAnswers(dockRows())), today);
    expect(before.intent).toBe(0);
    expect(after.intent).toBe(40);
    const press = scoreFitIntent(withAnswersAccepted(base, groupAnswers(dockRows("g", PAGE_A, "strong"))), today);
    expect(press.intent).toBe(24);
  });
});

describe("inWords (shared grounding rules)", () => {
  it.each([
    ["site", "santarém", "at Santarém today", true],
    ["site", "Lisbon", "at Santarém today", false],
    ["count", 3, "three docks", true],
    ["count", 4, "about 14 stations", false],
    ["date", "2026-06", "since June 2026", true],
    ["date", "2026-06-18", "since June 2026", false],
    ["date", "2025-06", "since June 2026", false],
    // whole words only: a value is never found inside a longer word or number
    ["model", "Dock 3", "DJI Dock 30 at the base", false],
    ["model", "Dock 3", "the DJI Dock 3 unit", true],
    ["vendor", "DJ", "DJI docks", false],
    ["vendor", "Axo", "Axon Air", false],
    // non-Latin script: folding reads nothing, the whole-word fallback does
    ["site", "Санкт-Петербург", "в Санкт-Петербург прибыли дроны", true],
    ["site", "Петербург", "в Санкт-Петербурге", false],
    // a tender deadline is a date
    ["tender.deadline", "2026-06-18", "deadline 18 June 2026", true],
    ["tender.deadline", "2026-06-18", "deadline June 2026", false],
  ] as const)("%s %s in “%s” = %s", (field, value, words, ok) => {
    expect(inWords(field, value, words)).toBe(ok);
  });
});
