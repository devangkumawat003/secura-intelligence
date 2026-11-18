import { describe, expect, it } from "vitest";
import { groupByEdition, isUpcoming, nextEdition, researchAppearanceRole, researchEventRoles, type PartnerEventRow } from "./events";

const row = (o: Partial<PartnerEventRow>): PartnerEventRow => ({
  editionId: "e1", seriesName: "Expo", editionLabel: "2026", year: 2026, startDate: null, endDate: null, editionStatus: "expected",
  accountId: "a", via: "presence", role: "exhibitor", personId: null, personName: null, ...o,
});

describe("groupByEdition", () => {
  it("one entry per edition with its roles and people, newest first, undated last", () => {
    const g = groupByEdition([
      row({ editionId: "old", startDate: "2025-03-01", role: "sponsor" }),
      row({ editionId: "new", startDate: "2026-05-01", role: "exhibitor" }),
      row({ editionId: "new", startDate: "2026-05-01", role: "organiser" }),
      row({ editionId: "new", startDate: "2026-05-01", via: "person", role: "speaker", personId: "p1", personName: "Ann" }),
      row({ editionId: "new", startDate: "2026-05-01", via: "person", role: "speaker", personId: "p1", personName: "Ann" }),
      row({ editionId: "nodate", year: null }),
    ]);
    expect(g.map((e) => e.editionId)).toEqual(["new", "old", "nodate"]);
    expect(g[0]).toMatchObject({ roles: ["exhibitor", "organiser"], people: [{ personId: "p1", name: "Ann", role: "speaker" }] });
  });
});

describe("isUpcoming / nextEdition", () => {
  const today = "2026-11-18";
  it.each([
    [{ startDate: "2026-12-01", endDate: null, year: 2026, editionStatus: "confirmed" }, true],
    [{ startDate: "2026-11-17", endDate: "2026-11-19", year: 2026, editionStatus: "confirmed" }, true],
    [{ startDate: "2026-10-01", endDate: null, year: 2026, editionStatus: "confirmed" }, false],
    [{ startDate: null, endDate: null, year: 2027, editionStatus: "expected" }, true],
    [{ startDate: null, endDate: null, year: 2025, editionStatus: "expected" }, false],
    [{ startDate: "2027-01-01", endDate: null, year: 2027, editionStatus: "cancelled" }, false],
    [{ startDate: null, endDate: null, year: null, editionStatus: "expected" }, true],
  ])("%o → %s", (e, up) => expect(isUpcoming(e, today)).toBe(up));

  it("picks the soonest dated upcoming edition", () => {
    const g = groupByEdition([row({ editionId: "a", startDate: "2027-06-01", year: 2027 }), row({ editionId: "b", startDate: "2027-02-01", year: 2027 }), row({ editionId: "c", startDate: "2025-01-01", year: 2025 })]);
    expect(nextEdition(g, today)?.editionId).toBe("b");
    expect(nextEdition([], today)).toBeNull();
  });
});


describe("researchEventRoles", () => {
  it.each([
    ["exhibitor", false, { presence: ["exhibitor"], onPerson: false, notLoaded: [] }],
    ["organiser", false, { presence: ["organiser"], onPerson: false, notLoaded: [] }],
    ["delegation", false, { presence: ["delegation"], onPerson: false, notLoaded: [] }],
    ["exhibitor, speaker", true, { presence: ["exhibitor", "presenter"], onPerson: true, notLoaded: [] }],
    ["exhibitor, speaker", false, { presence: ["exhibitor"], onPerson: true, notLoaded: [] }],
    ["speaker (opening presentation)", false, { presence: [], onPerson: true, notLoaded: [] }],
    ["participant (the page does not say exhibitor or booth)", false, { presence: [], onPerson: false, notLoaded: ["participant (the page does not say exhibitor or booth)"] }],
    ["award winner (a&s Adria Awards, Video Surveillance)", false, { presence: [], onPerson: false, notLoaded: ["award winner (a&s Adria Awards, Video Surveillance)"] }],
    [undefined, false, { presence: [], onPerson: false, notLoaded: [] }],
  ])("%s (partner presents: %s)", (role, presents, want) => expect(researchEventRoles(role, presents)).toEqual(want));
});

describe("researchAppearanceRole", () => {
  it.each([["speaker", "speaker"], ["panellist", "panellist"], ["spokesperson", null], ["interviewed at the show", null], ["contact for the event", null]])("%s → %s", (r, want) => expect(researchAppearanceRole(r)).toBe(want));
});
