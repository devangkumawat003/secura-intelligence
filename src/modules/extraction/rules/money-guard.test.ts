import { describe, expect, it } from "vitest";
import { isTenderRegisterUrl, moneyGuard, namesDroneForMoney, type MoneyGuardRefusal, type MoneyNotice } from "./money-guard";

type Row = { field: string; words: string };
type Case = { rows: Row[]; notice?: MoneyNotice | null; pageUrl?: string | null; pageTitle?: string | null };
const ted = (n: string) => `https://ted.europa.eu/en/notice/-/detail/${n}`;

describe("moneyGuard: money that passed before the guard and must wait for a person (Auto-accept preview, 19 Nov 2026)", () => {
  it.each<[string, Case, MoneyGuardRefusal]>([
    [
      "NO Oslo: facade and window cleaning with drones (TED 114697-2026)",
      {
        rows: [
          { field: "tender.title", words: "Title: Facade and window cleaning with drones" },
          { field: "tender.reference", words: "TED notice 114697-2026 (cn-standard)" },
        ],
        notice: { subject: "Facade and window cleaning with drones", cpvCodes: ["90911300", "90911200", "90910000"] },
        pageUrl: ted("114697-2026"),
        pageTitle: "Facade and window cleaning with drones",
      },
      "other_use",
    ],
    [
      "NO Oslo: the same tender in Norwegian",
      { rows: [{ field: "tender.title", words: "Fasade- og vindusvask med droner" }], pageUrl: "https://www.doffin.no/notices/2026-100000", pageTitle: "Doffin 2026-100000: Fasade- og vindusvask med droner" },
      "other_use",
    ],
    [
      "CH: the police helicopter tender (CPV 34711000 aircraft)",
      { rows: [{ field: "tender.title", words: "Title: Submission «Polizeihelikopter 2.0»" }], notice: { subject: "Submission «Polizeihelikopter 2.0»", cpvCodes: ["75241100", "34711000"] }, pageUrl: ted("1-2026") },
      "aircraft",
    ],
    [
      "IE Garda Air Support Unit: a helicopter and a fixed-wing plane",
      {
        rows: [
          { field: "grant.amount", words: "The Garda Air Support Unit has received a major lift with news of Government investment of €21.5m in a new helicopter and fixed-wing plane" },
          { field: "grant.programme", words: "The purchase of the fixed-wing aircraft and helicopter will be funded through the Brexit Adjustment Reserve." },
        ],
        pageTitle: "SKY'S THE LIMIT FOR GARDA AIR SUPPORT UNIT WITH €21.5M IN FUNDING",
      },
      "aircraft",
    ],
    [
      "GB NPAS: drones next to police helicopters (a person judges)",
      { rows: [{ field: "grant.programme", words: "Funded by the UK Home Office, the trials aim to assess how BVLOS drone technology could complement the existing fleet of police helicopters and fixed-wing aircraft" }] },
      "aircraft",
    ],
    [
      "GB: a coastal programme, no drone named",
      { rows: [{ field: "grant.programme", words: "The £12m Coastal Adaptation Programme is open for Expressions of Interest from 01 April to 30 June 2026." }], pageTitle: "Permission to submit a bid" },
      "no_drone_named",
    ],
    [
      "BE: topographic surveys on the Ourthe (no drone named)",
      { rows: [{ field: "tender.title", words: "MARCHÉ PUBLIC DE SERVICES DE MESURES TOPOGRAPHIQUES ET BATHYMÉTRIQUES SUR LES VOIES HYDRAULIQUES" }], notice: { subject: "MARCHÉ PUBLIC DE SERVICES DE MESURES TOPOGRAPHIQUES", cpvCodes: ["71351810"] }, pageUrl: ted("2-2026") },
      "other_use",
    ],
    [
      "ES Sant Antoni: a private security contract, no drone named",
      { rows: [{ field: "tender.title", words: "Com a novetat, s'obrirà pròximament un concurs per a la vigilància discontínua realitzada per seguretat privada als espais municipals" }], pageTitle: "Sant Antoni enforteix el Pla de Seguretat" },
      "no_drone_named",
    ],
    [
      "ES Altea: tourism plans fund the cameras (Spanish 'planes' is plans, not planes)",
      { rows: [{ field: "grant.programme", words: "La actuación ha sido financiada en gran parte mediante los Planes de Sostenibilidad Turística en Destino" }], pageTitle: "Altea implanta un sistema inteligente de videovigilancia con dos drones" },
      "no_drone_named",
    ],
    [
      "a drone tender's amount that is the city's whole budget",
      {
        rows: [
          { field: "tender.title", words: "Aankoop van een drone voor de politiezone" },
          { field: "tender.estimatedValue", words: "De totale begroting 2026 van de stad bedraagt 450 miljoen euro." },
        ],
      },
      "general_budget",
    ],
    [
      "an amount whose own words name no drone, with drone words only in a reference",
      {
        rows: [
          { field: "tender.reference", words: "Reference: DRONES-2026-4" },
          { field: "tender.estimatedValue", words: "The force received £2.4m this year." },
        ],
      },
      "general_budget",
    ],
    [
      "NL Fryslân: meadow-bird drones (nature, not public safety)",
      { rows: [{ field: "grant.programme", words: "om het project 'Optimalisatie weidevogeldrone' verder uit te bouwen" }, { field: "grant.amount", words: "steunt de provincie Fryslân de Bond van Friese Vogelwachten nu met 124.000 euro" }] },
      "other_use",
    ],
    ["a drone light show", { rows: [{ field: "tender.title", words: "Tender for a drone light show on New Year's Eve" }] }, "light_show"],
    ["drone deliveries of blood samples", { rows: [{ field: "grant.programme", words: "The fund pays for drones to carry blood samples between hospitals." }] }, "delivery"],
    ["underwater drones (ROV)", { rows: [{ field: "tender.title", words: "Title: Undervannsdroner (ROV)" }], pageUrl: "https://www.doffin.no/notices/2025-106241", pageTitle: "Doffin 2025-106241: Undervannsdroner (ROV)" }, "other_use"],
    ["a university research project", { rows: [{ field: "grant.programme", words: "The university research project on drones is funded by Horizon Europe." }] }, "research"],
    [
      "a news page whose title names drones, words that do not",
      { rows: [{ field: "grant.programme", words: "the council secured funding from the OPCC via the Home Office's Anti-Social Behaviour Hotspot Response Fund" }], pageUrl: "https://www.cambrian-news.co.uk/news/x", pageTitle: "Ceredigion drone plans approved" },
      "no_drone_named",
    ],
  ])("%s", (_n, c, why) => {
    expect(moneyGuard(c)).toMatchObject({ ok: false, why });
  });
});

describe("moneyGuard: drone money is accepted (counter-drone money counts, owner 19 Nov 2026)", () => {
  it.each<[string, Case, "words" | "notice"]>([
    ["BE Limburg: purchase of a drone", { rows: [{ field: "tender.title", words: "Aankoop van een drone" }] }, "words"],
    [
      "PL: the tender's value sits with a drone title ('Wartość zamówienia: 285000 PLN')",
      {
        rows: [
          { field: "tender.title", words: "Zakup samochodu operacyjno- prewencyjnego wyposażonego w bezzałogowy statek powietrzny z osprzętem" },
          { field: "tender.estimatedValue", words: "Wartość zamówienia: 285000 PLN" },
        ],
        pageUrl: "https://ezamowienia.gov.pl/mo-client-board/bzp/notice-details/id/x",
        pageTitle: "EZamowienia",
      },
      "words",
    ],
    [
      "a grant amount next to its drone programme",
      { rows: [{ field: "grant.programme", words: "The Home Office drone fund for fire and rescue services" }, { field: "grant.amount", words: "£40,000 was awarded to the service." }] },
      "words",
    ],
    [
      "PL: unmanned aircraft with the tender's value",
      {
        rows: [
          { field: "tender.title", words: "Dostawa dronów wraz z wyposażeniem i akcesoriami" },
          { field: "tender.reference", words: "Numer referencyjny: ZP.272.5.2025" },
          { field: "tender.estimatedValue", words: "Wartość zamówienia dronów: 551110,53 PLN" },
        ],
      },
      "words",
    ],
    [
      "FI Border Guard: a notice for drones by its subject (the row is only a reference)",
      { rows: [{ field: "tender.reference", words: "TED notice 214436-2024 (can-standard)" }], notice: { subject: "Unmanned Aircraft Systems <2kg", cpvCodes: ["34711200"] }, pageUrl: ted("214436-2024") },
      "notice",
    ],
    [
      "a notice for drones by its CPV code alone",
      { rows: [{ field: "tender.estimatedValue", words: "Estimated value: 6000000" }, { field: "tender.title", words: "Title: Equipment for the border guard" }], notice: { subject: "Equipment for the border guard", cpvCodes: ["35613000"] }, pageUrl: ted("3-2026") },
      "notice",
    ],
    ["NL: non-piloted aircraft (CPV wording)", { rows: [{ field: "tender.title", words: "Title: Netherlands-Zwolle: Non-piloted aircraft" }], notice: { subject: "Netherlands-Zwolle: Non-piloted aircraft", cpvCodes: ["34711200"] } }, "notice"],
    ["PT: UNMANNED AIRCRAFT SYSTEM is a drone, not a plane", { rows: [{ field: "tender.title", words: "Objeto do contrato: AQUISIÇÃO DE VÁRIOS EQUIPAMENTOS UNMANNED AIRCRAFT SYSTEM (UAS), PARA A UNIDADE DE EMERGÊNCIA DE PROTEÇÃO E SOCORRO" }] }, "words"],
    ["NL: an unmanned aircraft in Dutch", { rows: [{ field: "tender.title", words: "Levering van een onbemand vliegtuig voor de brandweer" }] }, "words"],
    ["PL: 'bezzałogowy statek powietrzny'", { rows: [{ field: "tender.title", words: "Zakup i dostawa bezzałogowego statku powietrznego dla Policji" }] }, "words"],
    ["BE Antwerp: counter-drone interception (counter-drone money counts)", { rows: [{ field: "tender.title", words: "Raamovereenkomst PZA/2023/462 Drone interceptiemiddelen" }] }, "words"],
    ["NL: a drone detection system", { rows: [{ field: "tender.title", words: "\"aanbestedingNaam\":\"CLRS Dronedetectiesysteem\"" }] }, "words"],
    ["a dock tender", { rows: [{ field: "tender.title", words: "Mise à disposition de la technologie Drone-in-a-Box pour les établissements pénitentiaires" }] }, "words"],
    ["procurement of drones and the aircraft operator service", { rows: [{ field: "tender.title", words: "Title: Procurement of drones and aircraft operative service for drones" }] }, "words"],
  ])("%s", (_n, c, via) => {
    expect(moneyGuard(c)).toEqual({ ok: true, via });
  });
});

describe("isTenderRegisterUrl and namesDroneForMoney", () => {
  it.each<[string | null, boolean]>([
    ["https://ted.europa.eu/en/notice/-/detail/1-2026", true],
    ["https://www.doffin.no/notices/2025-106241", true],
    ["https://ezamowienia.gov.pl/mo-client-board/bzp/notice-details/id/x", true],
    ["https://www.cambrian-news.co.uk/news/x", false],
    ["not a url", false],
    [null, false],
  ])("%s → %s", (url, expected) => {
    expect(isTenderRegisterUrl(url)).toBe(expected);
  });
  it.each<[string, boolean]>([
    ["Unmanned Aircraft Systems <2kg", true],
    ["Ramavtal UAS", true],
    ["Bespilotne letjelice malog dometa", true],
    ["RPAS for the coast guard", true],
    ["Equipment for the border guard", false],
  ])("%s → %s", (w, expected) => {
    expect(namesDroneForMoney(w)).toBe(expected);
  });
});
