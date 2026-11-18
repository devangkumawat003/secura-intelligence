import { describe, expect, it } from "vitest";
import { groupOrgUnits, orgUnitOf, placeKeys, type OrgUnit } from "./org-units";

// Regions held for Belgian accounts (account.region), as the account page loads them.
const BE = ["Antwerpen", "West-Vlaanderen", "Vlaanderen", "Liège", "Limburg", "Oost-Vlaanderen", "Brussels-Capital", "Namur"];
const ACCOUNT = "Belgian Federal Police";

const place = (key: string, label: string): OrgUnit => ({ kind: "place", key, label });
const fn = (key: "logistics" | "dispatch" | "it", label: string): OrgUnit => ({ kind: "function", key, label });
const LEAD: OrgUnit = { kind: "leadership", key: "leadership" };

describe("orgUnitOf (board V9_AccContacts org chart)", () => {
  const cases: Array<[string, string | null, OrgUnit | null]> = [
    // (a) leadership: a top-rank word at the start of the title
    ["leadership, English", "Chief Commissioner", LEAD],
    ["leadership, French with accents", "Commissaire général de la police fédérale", LEAD],
    ["leadership, Dutch", "Commissaris-generaal", LEAD],
    ["leadership, German umlaut", "Polizeipräsident Berlin", LEAD],
    ["leadership, Norwegian ø", "Politidirektør", LEAD],
    ["rank word not at the start is not leadership", "Consultante Bureau Chef de Corps", null],
    ["Hoofdcommissaris alone is a rank, not the top", "Hoofdcommissaris van Politie", null],
    // (b) a place written in the title, as written
    ["place with accent kept as written", "directeur coordinateur de la police fédérale de Liège", place("liege", "Liège")],
    ["place without accent in the title", "Coordinateur Cellule Drone Pol Fed Liege", place("liege", "Liege")],
    ["longest place wins", "Directeur Operaties Fed Pol West-Vlaanderen", place("west-vlaanderen", "West-Vlaanderen")],
    ["place beats function", "Diensthoofd Sicad (noodcentrale 101 en Arrondissementeel Informatiekruispunt) Limburg", place("limburg", "Limburg")],
    ["place after a hyphen", "Hoofdcommissaris- Directeur Operaties CSD Antwerpen", place("antwerpen", "Antwerpen")],
    ["place inside a longer word is not a place", "Namurois consultant", null],
    // (c) a function
    ["logistics, French", "Logistique et Marchés Publics", fn("logistics", "Logistics and procurement")],
    ["logistics, Dutch", "Logistiek Verantwoordelijke", fn("logistics", "Logistics and procurement")],
    ["procurement, French", "Conseiller Marchés Publics", fn("logistics", "Logistics and procurement")],
    ["supply", "Supply Project Manager - Direction of the Logistics", fn("logistics", "Logistics and procurement")],
    ["dispatch, Dutch", "Dispatcher Meldkamer", fn("dispatch", "Dispatch")],
    ["calltaker", "Calltaker/ Dispatcher Cic-ov", fn("dispatch", "Dispatch")],
    ["IT on its own", "IT Manager/coördinator", fn("it", "IT")],
    ["ICT", "Chef de Service ICT, Directeur Adjoint de la Direction de l'Appui", fn("it", "IT")],
    ["computer", "Computer Scientist", fn("it", "IT")],
    ["first keyword in the title wins", "ICT and logistics lead", fn("it", "IT")],
    ["'it' inside a word is not IT", "Commissaris Recherche Unit", null],
    // nothing
    ["no unit in the title", "Director of Operations", null],
    ["no title", null, null],
    ["blank title", "  ", null],
  ];
  it.each(cases)("%s", (_name, title, want) => {
    expect(orgUnitOf(title, BE, ACCOUNT)).toEqual(want);
  });

  it("never uses a place the account's own name holds", () => {
    expect(orgUnitOf("Korpsbeheerder PZ Antwerpen", BE, "PZ Antwerpen")).toBeNull();
    expect(placeKeys(BE, "PZ Antwerpen")).not.toContain("antwerpen");
  });

  it("skips places shorter than three letters", () => {
    expect(placeKeys(["Ai", "Gent"])).toEqual(["gent"]);
  });
});

describe("groupOrgUnits", () => {
  const c = (name: string, title: string | null, status: string | null = null) => ({ name, title, status });
  const contacts = [
    c("Eric Snoeck", "Chief Commissioner"),
    c("Sébastien Joris", "directeur coordinateur de la police fédérale de Liège", "champion"),
    c("An Gaukema", "Hoofdcommissaris-Directeur Operaties CSD Antwerpen"),
    c("Dirk", "Directeur Operaties Wegpolitie Antwerpen"),
    c("Charlotte Boccart", "Logistique et Marchés Publics"),
    c("Amber Maes", "Dispatcher Meldkamer"),
    c("Daisy Adam", "IT Manager/coördinator"),
    c("Zed", "Director of Operations"),
    c("Yan", null),
  ];

  it("puts leadership under the account, places first (Champion first, then size), functions after", () => {
    const g = groupOrgUnits(contacts, BE, ACCOUNT);
    expect(g.leadership.map((x) => x.name)).toEqual(["Eric Snoeck"]);
    expect(g.units.map((u) => u.unit.label)).toEqual(["Liège", "Antwerpen", "Logistics and procurement", "Dispatch", "IT"]);
    expect(g.units[1]?.total).toBe(2);
    expect(g.unplaced).toBe(2);
    expect(g.placed).toBe(7);
  });

  it("caps each unit and counts the rest, Champion first", () => {
    const many = Array.from({ length: 14 }, (_, i) => c(`P${String(i).padStart(2, "0")}`, "Dispatcher"));
    many.push(c("Zz Champion", "Dispatcher", "champion"));
    const g = groupOrgUnits(many, BE, ACCOUNT, 12);
    expect(g.units[0]?.contacts).toHaveLength(12);
    expect(g.units[0]?.more).toBe(3);
    expect(g.units[0]?.contacts[0]?.name).toBe("Zz Champion");
  });

  it("an empty list draws nothing", () => {
    expect(groupOrgUnits([], BE, ACCOUNT)).toEqual({ leadership: [], units: [], placed: 0, unplaced: 0 });
  });
});
