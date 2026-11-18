import { describe, expect, it } from "vitest";
import { isPublicBodyName, notAgencyKind, type NotAgencyKind } from "./not-agency";

// Regression cases of Dock Radar 2.0's service_provider / new_org_gate (D86, D89, D90) and their tests.
const CAN =
  "CAN Group wants to start offering drone-in-a-box inspection and security services. They plan to begin at their Aberdeen headquarters. " +
  "CAN Group is a service provider, so it has waited for client demand before investing in docks.";

describe("notAgencyKind", () => {
  const rows: [string, string, string, NotAgencyKind | null][] = [
    // service providers
    ["a service provider by its own words", "CAN Group", CAN, "service_provider"],
    ["a drone firm by its name", "Nordic Drones AS", "", "service_provider"],
    ["an Italian drone firm by its name", "DL Droni S.r.l.", "", "service_provider"],
    ["a remote sensing company by its words", "Wesii", "Wesii is a remote sensing company based in Pisa.", "service_provider"],
    ["'we' offering services to clients", "Acme Inspection Ltd", "Acme Inspection Ltd offers dock inspection services to its clients from next year.", "service_provider"],
    // vendors
    ["a dock maker", "DJI", "", "vendor"],
    ["a dock maker with a suffix", "Skydio Inc.", "", "vendor"],
    ["a competitor (Flock Safety)", "Flock Safety", "", "vendor"],
    ["a software company by its words", "SkySight", "SkySight is a software company that builds a platform for drone inspection.", "vendor"],
    // security companies
    ["a guarding firm by its name", "Securitas AB", "", "security_company"],
    ["a '… Security' firm", "Titan Security", "", "security_company"],
    ["a security company by its words", "Trigion", "Trigion is a Dutch security company.", "security_company"],
    // agencies stay agencies
    ["police", "Politiet Sør-Øst politidistrikt", "", null],
    ["a police drone unit", "Polizei Hamburg Drohnenstaffel", "", null],
    ["Department of Homeland Security", "Department of Homeland Security", "", null],
    ["civil protection", "Protezione Civile Regione Lombardia", "", null],
    ["Greek police", "Αστυνομία Κύπρου", "", null],
    ["Bulgarian ministry", "Министерство на вътрешните работи", "", null],
    ["Turkish fire service", "İzmir Büyükşehir Belediyesi İtfaiye Dairesi Başkanlığı", "", null],
    ["An Garda Síochána is not GardaWorld", "An Garda Síochána", "", null],
    ["a port", "Port of Antwerp-Bruges", "", null],
    ["a city", "City of Ghent", "", null],
    // a customer is never classified by its provider's words
    ["the customer that hired a provider", "HOCHTIEF", "HOCHTIEF works with Skyports, which is a drone service provider, at a German bridge site.", null],
    ["a customer story", "Port of Bari", "Port of Bari installed a DJI Dock 3 on the pier for daily security patrols.", null],
    ["another company's words", "Brugge", "The city hired Nordic Drones, a drone service provider.", null],
    ["no words at all", "Lokale Politie Gent", "", null],
  ];
  it.each(rows)("%s", (_n, name, text, kind) => expect(notAgencyKind(name, text)?.kind ?? null).toBe(kind));

  it("gives the sentence as its proof", () => expect(notAgencyKind("Vigilant BV", "Vigilant BV is a Dutch security company. It guards sites.")?.proof).toBe("Vigilant BV is a Dutch security company."));
  it("an empty name is not classified", () => expect(notAgencyKind("  ")).toBeNull());
});

describe("isPublicBodyName", () => {
  it.each([
    ["Lokale Politie Gent", true],
    ["Brandweer Zone Antwerpen", true],
    ["Πυροσβεστική Υπηρεσία Κύπρου", true],
    ["Sahil Güvenlik Komutanlığı", true],
    ["Nordic Drones AS", false],
  ] as const)("%s → %s", (name, want) => expect(isPublicBodyName(name)).toBe(want));
});
