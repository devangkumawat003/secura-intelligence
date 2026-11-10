import { describe, expect, it } from "vitest";
import { isPublicSafetyOperator } from "./operator-class";
import { sectionTitle, splitSections, typeTags } from "./sections";

describe("public-safety operator (P9d)", () => {
  it.each([
    ["Austin Police Department", true],
    ["Maricopa County Sheriff's Office", true],
    ["City of Chula Vista Police Department", true],
    ["Orange County Fire Rescue", true],
    ["Texas Department of Public Safety", true],
    ["Fire & Rescue NSW", true],
    ["Brightflight Drone Shows llc", false],
    ["Fire Protection Services LLC", false],
    ["Desert Sands Unified School District", false],
    ["Airloom Inc", false],
    ["Police Aviation Supply Inc.", false],
    ["Systems Integrators Group", false], // "ems" inside a word never counts
    ["", false],
  ])("%s → %s", (name, want) => {
    expect(isPublicSafetyOperator(name)).toBe(want);
  });

  it("uses the words it is given (rule_version)", () => {
    expect(isPublicSafetyOperator("Harbour Rescue Unit", { include: ["rescue unit"], exclude: [] })).toBe(true);
    expect(isPublicSafetyOperator("Harbour Rescue Unit", { include: ["police"], exclude: [] })).toBe(false);
  });
});

describe("waived sections in plain words (P9d)", () => {
  it.each([
    ["107.51(b)", ["107.51(b)"]],
    ["107.29, 107.35", ["107.29", "107.35"]],
    ["107.31; 107.33(b), 107.39", ["107.31", "107.33(b)", "107.39"]],
    ["none", []],
  ])("split %s", (raw, want) => {
    expect(splitSections(raw)).toEqual(want);
  });

  it.each([
    [["107.31", "107.33(b)"], ["bvlos"]],
    [["107.29(a)(2) & (b)", "107.35"], ["multi_uas", "night"]],
    [["107.39", "107.145"], ["over_people"]],
    [["107.51(b)"], ["other"]],
    [["999.1"], ["other"]],
  ])("tags %j", (sections, want) => {
    expect(typeTags(sections)).toEqual(want);
  });

  it("titles from 14 CFR Part 107", () => {
    expect(sectionTitle("107.39")).toBe("Operation over human beings");
    expect(sectionTitle("107.29(a)(2) & (b)")).toBe("Operation at night");
    expect(sectionTitle("123.4")).toBe("123.4");
  });
});
