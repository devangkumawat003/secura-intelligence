import { describe, expect, it } from "vitest";
import { CLAIM_TYPE_SPECS, CLAIM_VALUE_SCHEMAS } from "../../rules/claim-types";
import {
  P5_CLAIM_TYPES,
  buildValue,
  defaultValueInputs,
  describeClaim,
  buildEventDate,
  dateWordsIn,
  previewStatedDate,
  formatEventDate,
  isStageWordProblem,
  problemsByField,
  subjectNeeds,
  valueFieldsFor,
} from "./form-model";

describe("P5_CLAIM_TYPES", () => {
  it("offers only types available from P5", () => {
    expect(P5_CLAIM_TYPES).toEqual(["stage", "tender", "grant", "initiative", "dock_deployment", "person_role"]);
    for (const t of P5_CLAIM_TYPES) expect(CLAIM_TYPE_SPECS[t].availableFrom).toBe("P5");
  });

  it("every form field exists in the type's value schema", () => {
    for (const t of P5_CLAIM_TYPES) {
      const shape = Object.keys(CLAIM_VALUE_SCHEMAS[t].shape);
      for (const f of valueFieldsFor(t)) expect(shape).toContain(f.key);
    }
  });
});

describe("buildValue", () => {
  it.each([
    ["dock_deployment defaults to DJI", "dock_deployment", defaultValueInputs("dock_deployment"), { vendor: "DJI" }, []],
    ["count is parsed", "dock_deployment", { vendor: "DJI", count: " 3 " }, { vendor: "DJI", count: 3 }, []],
    ["bad count is a field problem", "dock_deployment", { vendor: "DJI", count: "two" }, { vendor: "DJI" }, ["value.count"]],
    ["blank optional fields are dropped", "tender", { title: "Drone RFP", reference: " ", deadline: "" }, { title: "Drone RFP" }, []],
    ["person_role keeps selects", "person_role", { roleTitle: "Chefe", proofType: "quoted", championRole: "" }, { roleTitle: "Chefe", proofType: "quoted" }, []],
  ] as const)("%s", (_c, type, inputs, value, fields) => {
    const out = buildValue(type, inputs);
    expect(out.value).toEqual(value);
    expect(out.problems.map((p) => p.field)).toEqual(fields);
  });

  it("built values pass the registry schema", () => {
    const out = buildValue("dock_deployment", { vendor: "DJI", model: "Dock 2", count: "4", site: "Lisboa" });
    expect(CLAIM_VALUE_SCHEMAS.dock_deployment.safeParse(out.value).success).toBe(true);
  });
});

describe("problemsByField", () => {
  it("joins messages per field", () => {
    expect(
      problemsByField([
        { field: "stage", message: "A." },
        { field: "stage", message: "B." },
        { field: "value.title", message: "C." },
        { field: "", message: "D." },
      ]),
    ).toEqual({ stage: "A. B.", "value.title": "C.", form: "D." });
  });

  it("spots the stage-word problem (9.3)", () => {
    expect(isStageWordProblem({ field: "stage", message: '"will" is future intent. Only…' })).toBe(true);
    expect(isStageWordProblem({ field: "stage", message: "Pick the DFR stage the quote shows." })).toBe(false);
  });
});

describe("subjectNeeds", () => {
  it.each([
    ["stage", { account: true, person: false }],
    ["person_role", { account: true, person: true }],
    ["appearance", { account: false, person: true }],
  ] as const)("%s", (type, expected) => {
    expect(subjectNeeds(type)).toEqual(expected);
  });
});

describe("formatEventDate / describeClaim", () => {
  it.each([
    ["2026-05-14", "day", "14 May 2026"],
    ["2026-05-01", "month", "May 2026"],
    ["2026-01-01", "year", "2026"],
    [null, null, "No date"],
  ] as const)("%s at %s", (date, precision, expected) => {
    expect(formatEventDate(date, precision)).toBe(expected);
  });

  it("describes a fact in one plain sentence", () => {
    expect(
      describeClaim({
        claimType: "stage",
        accountName: "PSP Lisboa",
        personName: null,
        stage: "pilot",
        eventDate: "2026-05-01",
        datePrecision: "month",
      }),
    ).toBe("PSP Lisboa is testing drones (pilot) (May 2026).");
    expect(
      describeClaim({
        claimType: "person_role",
        accountName: "PSP Lisboa",
        personName: "Ana Silva",
        stage: null,
        eventDate: null,
        datePrecision: null,
      }),
    ).toBe("Ana Silva has a role in the drone program at PSP Lisboa.");
  });
});

describe("buildEventDate", () => {
  it.each([
    [{ year: "", month: "", day: "" }, null, null],
    [{ year: "2026", month: "", day: "" }, "2026-01-01", "year"],
    [{ year: "2026", month: "5", day: "" }, "2026-05-01", "month"],
    [{ year: "2026", month: "5", day: "14" }, "2026-05-14", "day"],
    [{ year: "2026", month: "12", day: "x" }, "2026-12-01", "month"],
    [{ year: "26", month: "5", day: "1" }, null, null],
  ] as const)("%o", (input, date, precision) => {
    expect(buildEventDate(input)).toEqual({ eventDate: date, datePrecision: precision });
  });
});

describe("facts a person can add from a quote", () => {
  it("offers the Champion profile facts, never events or communities (those are rows)", async () => {
    const { HAND_CLAIM_TYPES } = await import("../../rules/claim-types");
    const { PERSON_FACT_KINDS } = await import("./form-model");
    for (const k of PERSON_FACT_KINDS) expect(HAND_CLAIM_TYPES).toContain(k.type);
    expect(HAND_CLAIM_TYPES).not.toContain("appearance");
    expect(HAND_CLAIM_TYPES).not.toContain("membership");
  });
});

describe("previewStatedDate (S-local-12)", () => {
  it.each([
    ["18 June 2026", null, { ok: true, eventDate: "2026-06-18", precision: "day", label: "18 Jun 2026" }],
    ["18 June 2026", "month", { ok: true, eventDate: "2026-06-01", precision: "month", label: "Jun 2026" }],
    ["June 2026", "day", { ok: true, eventDate: "2026-06-01", precision: "month", label: "Jun 2026" }],
    ["sommeren 2020", null, { ok: true, eventDate: "2020-01-01", precision: "year", label: "2020" }],
    ["", null, { ok: false, message: null }],
  ] as const)("%s (%s)", (words, precision, expected) => {
    expect(previewStatedDate(words, precision)).toMatchObject(expected);
  });

  it("relative words give a plain reason, never a date", () => {
    const p = previewStatedDate("nå", null);
    expect(p.ok).toBe(false);
    expect(p.ok ? "" : p.message).toMatch(/not a date/);
  });

  it("finds date words inside the highlighted sentence", () => {
    expect(dateWordsIn("Desde março de 2025, a GNR opera drones.")).toBe("março de 2025");
    expect(dateWordsIn("Politiet bruker nå droner.")).toBeNull();
  });
});
