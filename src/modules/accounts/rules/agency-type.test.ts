import { describe, expect, it } from "vitest";
import { suggestAgencyType } from "./agency-type";

describe("FR-ACCT-3 agency type from a name in any language", () => {
  it.each([
    // Inherited gap #1 (section 17): GNR must not be missed.
    ["Guarda Nacional Republicana", "police_national"],
    ["GNR", "police_national"],
    ["Polícia de Segurança Pública", "police_national"],
    ["Polícia Municipal de Lisboa", "police_local"],
    ["Polizei Berlin", "police_local"],
    ["Bundespolizei", "police_national"],
    ["Guardia Civil", "police_national"],
    ["Gendarmerie nationale", "police_national"],
    ["Feuerwehr München", "fire"],
    ["Bombeiros Voluntários de Cascais", "fire"],
    ["Bomberos de Madrid", "fire"],
    ["Sapeurs-Pompiers de Paris", "fire"],
    ["Brandweer Amsterdam-Amstelland", "fire"],
    ["Los Angeles Fire Department", "fire"],
    ["Chula Vista Police Department", "police_local"],
    ["Los Angeles County Sheriff's Department", "police_local"],
    ["Ministério da Administração Interna", "ministry_of_interior"],
    ["Ministry of Interior, UAE", "ministry_of_interior"],
    ["Ministerio de Defensa", "ministry_of_defence"],
    ["Protección Civil Valencia", "emergency_management"],
    ["County Office of Emergency Management", "emergency_management"],
    ["Coast Guard Air Station", "coast_guard"],
    // S-local-27: the other public-safety segments.
    ["Redningsselskapet", "search_and_rescue"],
    ["Bergwacht Bayern", "search_and_rescue"],
    ["Kystvakten", "coast_guard"],
    ["Tolletaten", "customs"],
    ["Generalzolldirektion Zoll", "customs"],
    ["Militærpolitiet", "military_police"],
    ["Avinor", "airport_operator"],
    ["Oslo Lufthavn", "airport_operator"],
    ["Port of Antwerp-Bruges", "port_authority"],
    ["Bergen Havn", "port_authority"],
    ["Miljødirektoratet", "environment_agency"],
    ["Statskog", "forestry"],
    ["Vestland fylkeskommune", "regional_government"],
    ["Tromsø kommune", "municipality"],
    ["Oslo kommune brann- og redningsetaten", "municipality"],
    ["Polizei Stadt Bremerhaven", "police_local"],
    ["INEM", "ems"],
    ["Department of Corrections", "corrections"],
    ["University Police Department", "campus_public_safety"],
  ])("%s → %s", (name, expected) => {
    expect(suggestAgencyType(name)?.type).toBe(expected);
  });

  it.each([["Skyline Integrations"], ["DJI Enterprise"], ["Policymakers Forum"]])(
    "no suggestion for a non-agency name: %s",
    (name) => {
      expect(suggestAgencyType(name)).toBeNull();
    },
  );

  it("reports the matched pattern so the owner can see why", () => {
    expect(suggestAgencyType("Guarda Nacional Republicana")).toEqual({
      type: "police_national",
      matched: "guarda nacional",
    });
  });
});
