import { describe, expect, it } from "vitest";
import { fitFromViewFilters, segmentOfAgencyType, suggestMessagingPlaybook, type SuggestCell, type SuggestPlaybook } from "./messaging-suggest";

const cell = (over: Partial<SuggestCell> = {}): SuggestCell => ({ country: "BE", countryName: "Belgium", segment: "police", dockAccounts: 3, ...over });
const pb = (id: string, fit: SuggestPlaybook["fit"], over: Partial<SuggestPlaybook> = {}): SuggestPlaybook => ({
  id,
  name: id,
  status: "ready",
  fit,
  fitsViewName: `view ${id}`,
  ...over,
});

describe("segmentOfAgencyType", () => {
  it.each([
    ["police_local", "police"],
    ["police_national", "police"],
    ["military_police", "police"],
    ["fire", "fire"],
    ["ems", "other"],
    ["port_authority", "other"],
    [null, "other"],
  ] as const)("%s → %s", (t, want) => expect(segmentOfAgencyType(t)).toBe(want));
});

describe("fitFromViewFilters", () => {
  it.each([
    [{ country: "be", agencyType: "fire" }, { country: "BE", segment: "fire" }],
    [{ country: "NO" }, { country: "NO", segment: null }],
    [{ agencyType: "police_local" }, { country: null, segment: "police" }],
    [{ stage: "deployed" }, null],
    [{ country: "Belgium" }, null],
    [null, null],
  ] as const)("%j → %j", (f, want) => expect(fitFromViewFilters(f as Record<string, unknown> | null)).toEqual(want));
});

describe("suggestMessagingPlaybook", () => {
  const rows: Array<{ name: string; cell: SuggestCell; playbooks: SuggestPlaybook[]; want: string | null }> = [
    { name: "no evidence → no suggestion", cell: cell({ dockAccounts: 0 }), playbooks: [pb("a", { country: "BE", segment: "police" })], want: null },
    { name: "no playbook fits → none", cell: cell(), playbooks: [pb("a", { country: "NO", segment: "police" }), pb("b", { country: null, segment: "fire" })], want: null },
    { name: "playbook without a Fits view never suggested", cell: cell(), playbooks: [pb("a", null)], want: null },
    { name: "country + segment beats segment only", cell: cell(), playbooks: [pb("a", { country: null, segment: "police" }), pb("b", { country: "BE", segment: "police" })], want: "b" },
    { name: "segment-only fit applies in any country", cell: cell({ country: "NO", countryName: "Norway" }), playbooks: [pb("a", { country: null, segment: "police" })], want: "a" },
    { name: "ready beats draft at equal fit", cell: cell(), playbooks: [pb("a", { country: "BE", segment: null }, { status: "draft" }), pb("b", { country: "BE", segment: null })], want: "b" },
    { name: "ties break by name", cell: cell(), playbooks: [pb("z", { country: "BE", segment: "police" }), pb("m", { country: "BE", segment: "police" })], want: "m" },
    { name: "other segment matched by its own fit", cell: cell({ segment: "other" }), playbooks: [pb("a", { country: "BE", segment: "police" }), pb("b", { country: "BE", segment: "other" })], want: "b" },
  ];
  it.each(rows)("$name", ({ cell: c, playbooks, want }) => {
    expect(suggestMessagingPlaybook(c, playbooks)?.playbookId ?? null).toBe(want);
  });

  it("explains the suggestion", () => {
    const s = suggestMessagingPlaybook(cell({ dockAccounts: 1 }), [pb("a", { country: "BE", segment: "police" })]);
    expect(s?.reason).toBe("Suggested because its Fits view “view a” covers Police in Belgium, and 1 account of this type in Belgium has a dock fact.");
  });
});
