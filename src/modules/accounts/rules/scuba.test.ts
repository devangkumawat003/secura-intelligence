import { describe, expect, it } from "vitest";
import { factWhen } from "@/modules/claims";
import {
  DEFAULT_SCUBA_PARAMS,
  effectiveScuba,
  knownDate,
  scubaTotal,
  suggestScuba,
  tierFor,
  withinMonths,
  type ScubaInput,
  type ScubaPart,
} from "./scuba";

const TODAY = new Date("2026-10-30T12:00:00Z");

const base: ScubaInput = {
  accountName: "Tagus Regional Guard",
  agencyType: "police_local",
  sizeBand: null,
  currentStage: null,
  stageFacts: [],
  docks: [],
  money: [],
  champions: [],
};

const run = (patch: Partial<ScubaInput>) => suggestScuba({ ...base, ...patch }, DEFAULT_SCUBA_PARAMS, TODAY);

type Row = [string, Partial<ScubaInput>, number, string?];

function table(part: ScubaPart, rows: Row[]) {
  it.each(rows)("%s", (_name, patch, value, reasonPart) => {
    const r = run(patch)[part];
    expect(r.value).toBe(value);
    expect(r.reason.length).toBeGreaterThan(0);
    if (reasonPart) expect(r.reason).toContain(reasonPart);
  });
}

describe("SCUBA Scale", () => {
  table("scale", [
    ["national police = High", { agencyType: "police_national" }, 3, "national police force"],
    ["ministry = High", { agencyType: "ministry_of_interior" }, 3, "a ministry"],
    ["size national = High", { sizeBand: "national" }, 3],
    ["size regional = Med-High", { sizeBand: "regional" }, 2, "regional"],
    ["size local = Med", { sizeBand: "local" }, 1],
    ["single unit = Low", { sizeBand: "unit" }, 0],
    ["unknown size = Low", {}, 0, "not known"],
  ]);
});

const dock = (over: Partial<ScubaInput["docks"][number]>): ScubaInput["docks"][number] => ({
  vendor: "DJI",
  model: "Dock 2",
  count: 3,
  site: "Santarém",
  eventDate: "2026-05-14",
  datePrecision: "day",
  confidence: "confirmed",
  ...over,
});
const stage = (s: ScubaInput["stageFacts"][number]["stage"], eventDate: string | null, confidence: "confirmed" | "likely" | "unverified" | "contradicted" = "confirmed") => ({
  stage: s,
  eventDate,
  datePrecision: "day" as const,
  confidence,
});

describe("SCUBA Clarity", () => {
  table("clarity", [
    [
      "proven DJI dock = High, dated with factWhen",
      { docks: [dock({})] },
      3,
      `Proven: 3 DJI Dock 2 docks at Santarém (${factWhen({ eventDate: "2026-05-14", datePrecision: "day", seenDate: null, seenFromPublishDate: false, kind: "other" })}).`,
    ],
    ["proven DJI dock, no date at all = High, no date words", { docks: [dock({ eventDate: null })] }, 3, "Proven: 3 DJI Dock 2 docks at Santarém."],
    ["proven pilot without docks = Med-High", { stageFacts: [stage("pilot", "2026-03-01")] }, 2, "No DJI dock proven yet"],
    ["proven deployed = Med-High", { stageFacts: [stage("deployed", "2025-01-01")] }, 2],
    ["proven competitor dock only = Med-High", { docks: [dock({ vendor: "Skydio", model: null })] }, 2, "Skydio"],
    ["proven dock, vendor unknown = Med-High, never DJI", { docks: [dock({ vendor: "Unknown", model: null, count: 4, site: "Affligem" })] }, 2, "4 docks at Affligem (vendor unknown)"],
    ["probably-true DJI dock = Med", { docks: [dock({ confidence: "likely" })] }, 1, "Probably true"],
    ["probably-true stage = Med", { stageFacts: [stage("deployed", "2026-01-01", "likely")] }, 1],
    ["proven intent = Med", { stageFacts: [stage("intent", "2026-01-01")] }, 1, "plans for drones"],
    ["contradicted dock never counts = Low", { docks: [dock({ confidence: "contradicted" })] }, 0],
    ["unproven stage never counts = Low", { stageFacts: [stage("deployed", "2026-01-01", "unverified")] }, 0],
    ["nothing = Low", {}, 0],
  ]);
});

describe("SCUBA Urgency (today = 30 Oct 2026)", () => {
  table("urgency", [
    ["proven pilot 3 months ago = High", { stageFacts: [stage("pilot", "2026-07-30")] }, 3, "within 6 months"],
    [
      "proven tender within 6 months = High",
      { money: [{ kind: "tender", title: "Docked drones RFP", eventDate: "2026-09-01", confidence: "confirmed" }] },
      3,
      "Docked drones RFP",
    ],
    ["proven procurement 10 months ago = Med-High", { stageFacts: [stage("procurement", "2025-12-30")] }, 2, "within 12 months"],
    ["proven expanded 4 months ago = Med-High (expanded never High)", { stageFacts: [stage("expanded", "2026-06-30")] }, 2],
    ["proven intent 15 months ago = Med", { stageFacts: [stage("intent", "2025-07-30")] }, 1, "within 18 months"],
    ["proven pilot 2 years ago = Low", { stageFacts: [stage("pilot", "2024-10-01")] }, 0],
    ["probably-true pilot does not count = Low", { stageFacts: [stage("pilot", "2026-10-01", "likely")] }, 0],
    ["deployed alone is not urgent = Low", { stageFacts: [stage("deployed", "2026-10-01")] }, 0],
    ["undated pilot = Low", { stageFacts: [stage("pilot", null)] }, 0],
    [
      "proven pilot with no stated date uses the day it was seen = High",
      { stageFacts: [{ ...stage("pilot", null), seenDate: "2026-09-10", seenFromPublishDate: true }] },
      3,
      factWhen({ eventDate: null, datePrecision: null, seenDate: "2026-09-10", seenFromPublishDate: true, kind: "stage" }),
    ],
    [
      "a stated date wins over the seen date = Low (stated 2 years ago)",
      { stageFacts: [{ ...stage("pilot", "2024-10-01"), seenDate: "2026-09-10", seenFromPublishDate: true }] },
      0,
    ],
    [
      "seen on a saved page (no publish date) still counts = Med-High",
      { stageFacts: [{ ...stage("procurement", null), seenDate: "2026-01-15", seenFromPublishDate: false }] },
      2,
      factWhen({ eventDate: null, datePrecision: null, seenDate: "2026-01-15", seenFromPublishDate: false, kind: "stage" }),
    ],
    [
      "future tender deadline counts = High",
      { money: [{ kind: "tender", title: null, eventDate: "2027-01-15", confidence: "confirmed" }] },
      3,
    ],
  ]);
});

describe("SCUBA Budget", () => {
  table("budget", [
    ["proven grant = High", { money: [{ kind: "grant", title: "PRR", eventDate: "2026-02-01", confidence: "confirmed" }] }, 3, "a grant (PRR)"],
    ["proven tender = High", { money: [{ kind: "tender", title: null, eventDate: null, confidence: "confirmed" }] }, 3],
    ["probably-true grant = Med-High", { money: [{ kind: "grant", title: null, eventDate: null, confidence: "likely" }] }, 2, "Probably true"],
    ["proven procurement stage = Med", { stageFacts: [stage("procurement", "2026-01-01")] }, 1],
    ["national body = Med", { agencyType: "ministry_of_defence" }, 1, "national body"],
    ["unproven grant = Low", { money: [{ kind: "grant", title: null, eventDate: null, confidence: "unverified" }] }, 0],
    ["nothing = Low", {}, 0],
  ]);
});

const champ = (over: Partial<ScubaInput["champions"][number]>): ScubaInput["champions"][number] => ({
  name: "Ana Silva",
  status: "candidate",
  buyingRole: null,
  level: null,
  ...over,
});

describe("SCUBA Authority", () => {
  table("authority", [
    ["champion who is economic buyer = High", { champions: [champ({ status: "champion", buyingRole: "economic_buyer" })] }, 3, "signs the budget"],
    ["champion at command staff = High", { champions: [champ({ status: "champion", level: "command_staff" })] }, 3, "command staff"],
    ["possible champion at agency head = Med-High", { champions: [champ({ level: "agency_head" })] }, 2, "possible champion"],
    ["possible champion who is economic buyer = Med-High", { champions: [champ({ buyingRole: "economic_buyer" })] }, 2],
    ["champion at unit level = Med-High", { champions: [champ({ status: "champion", level: "unit_lead" })] }, 2],
    ["possible champion, operator = Med", { champions: [champ({ level: "operator" }), champ({ name: "Rui" })] }, 1, "and 1 more"],
    ["lost champion never counts = Low", { champions: [champ({ status: "lost", level: "agency_head" })] }, 0],
    ["nobody = Low", {}, 0],
  ]);
});

describe("SCUBA total and tier (same as SQL scuba_recalc)", () => {
  const all = (v: number) => ({ scale: { value: v }, clarity: { value: v }, urgency: { value: v }, budget: { value: v }, authority: { value: v } });

  it.each([
    ["all suggested", all(2), {}, 10],
    ["manual wins per part", all(2), { budget: { value: 0 }, authority: { value: 3 } }, 9],
    ["manual alone completes a missing part", { ...all(1), urgency: undefined }, { urgency: { value: 3 } }, 7],
    ["missing part = no total", { ...all(1), urgency: undefined }, {}, null],
    ["no suggestion at all = no total", null, {}, null],
  ])("%s", (_n, parts, manual, total) => {
    expect(scubaTotal(parts, manual)).toBe(total);
  });

  it.each([
    [0, 3],
    [6, 3],
    [7, 2],
    [10, 2],
    [11, 1],
    [15, 1],
  ])("total %i is Tier %i", (total, tier) => {
    expect(tierFor(total)).toBe(tier);
  });

  it("cut-offs come from params", () => {
    expect(tierFor(9, { tier1Min: 9, tier2Min: 5 })).toBe(1);
    expect(tierFor(4, { tier1Min: 9, tier2Min: 5 })).toBe(3);
  });

  it("effectiveScuba shows the hand value and its reason", () => {
    const s = suggestScuba(base, DEFAULT_SCUBA_PARAMS, TODAY);
    const rows = effectiveScuba(s, { budget: { value: 3, reason: "Budget line seen in council minutes", by: null, at: null } });
    const budget = rows.find((r) => r.part === "budget");
    expect(budget?.value).toBe(3);
    expect(budget?.reason).toBe("Budget line seen in council minutes");
    expect(budget?.suggested?.value).toBe(0);
  });
});

describe("knownDate", () => {
  it.each([
    [{ eventDate: "2026-05-01", seenDate: "2026-09-01" }, "2026-05-01"],
    [{ eventDate: null, seenDate: "2026-09-01" }, "2026-09-01"],
    [{ eventDate: null, seenDate: null }, null],
    [{ eventDate: null }, null],
  ] as const)("%o → %s", (f, expected) => {
    expect(knownDate(f)).toBe(expected);
  });
});

describe("withinMonths", () => {
  it.each([
    ["2026-04-30", 6, true],
    ["2026-04-29", 6, false],
    ["2027-03-01", 6, true],
    [null, 6, false],
  ] as const)("%s within %i months of 30 Oct 2026 = %s", (date, months, ok) => {
    expect(withinMonths(date, TODAY, months)).toBe(ok);
  });
});
