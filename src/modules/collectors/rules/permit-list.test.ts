import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { DEFAULT_OPERATOR_CLASSES } from "@/modules/waivers";
import { hasNextResultPage, namesDock, parseCsv, parseHtmlTable, parseLabelBlocks, permitDay, permitDockWords, permitListConfigSchema, permitRowVerdict, type PermitListConfig } from "./permit-list";

// Small copies of the live pages (18 Nov 2026); operators' e-mail addresses replaced.
const fixture = (name: string, encoding = "utf-8") => new TextDecoder(encoding).decode(readFileSync(new URL(`./fixtures/${name}`, import.meta.url)));

const ENAC: PermitListConfig = permitListConfigSchema.parse({
  register: "enac_it",
  listName: "ENAC Lista unificata operatori APR",
  publisher: "ENAC",
  language: "it",
  format: "html_table",
  encoding: "windows-1252",
  columns: { reference: "Numero Autorizzazione", operator: "Operatore", issuedOn: "Data", expiresOn: "Data Scadenza" },
  dockColumns: ["Modello"],
  skipWhen: [{ column: "@row", pattern: "Cancellato" }],
  operatorStripPattern: "<br\\s*/?>\\s*pec:.*$",
  exclude: ["s r l", "s p a"],
  rowUrl: "https://moduliweb.enac.gov.it/applicazioni/SAPR/APR_Lista_Unificata.asp?aut={ref}",
});

const ILT: PermitListConfig = permitListConfigSchema.parse({
  register: "ilt_nl",
  listName: "ILT Overzicht UAS-operators",
  publisher: "Inspectie Leefomgeving en Transport",
  language: "nl",
  format: "csv",
  delimiter: ";",
  headerCleanPattern: "\\s*\\[.*$",
  columns: { reference: "Authorisation number", operator: "UAS operator name", issuedOn: "Issue date", expiresOn: "Expiry date OA" },
  dockColumns: ["Remarks"],
  skipWhen: [{ column: "Remarks", pattern: "^(Revoked|Expired)" }],
  rowUrl: "https://www.ilent.nl/documenten/lijsten/luchtvaart/databestanden/overzicht-uas-operators?aut={ref}",
});

const CASA: PermitListConfig = permitListConfigSchema.parse({
  register: "casa_reoc",
  listName: "CASA ReOC holders",
  publisher: "Civil Aviation Safety Authority",
  language: "en",
  format: "label_blocks",
  fetch: "firecrawl",
  searchParam: "search_api_fulltext",
  searchWords: ["police"],
  labels: ["Certificate number", "Trading names", "Aircraft operations", "Issued date", "Expiry date", "Location"],
  columns: { reference: "Certificate number", operator: "@heading", issuedOn: "Issued date", expiresOn: "Expiry date" },
  rowUrl: "https://www.casa.gov.au/drones/remotely-piloted-aircraft-operators-certificate/remotely-piloted-aircraft-operators-certificate-reoc-holders?search_api_fulltext={ref}",
});

const ctx = (country: string) => ({ classes: DEFAULT_OPERATOR_CLASSES, country, sourceUrl: "https://example.test/list" });

describe("permit lists: ENAC Italy (HTML table, windows-1252)", () => {
  const { rows, unreadable } = parseHtmlTable(fixture("enac-list.html", "windows-1252"));
  const verdicts = rows.map((r) => permitRowVerdict(r, ENAC, ctx("IT")));
  const kept = verdicts.flatMap((v) => (v.keep ? [v] : []));

  it("reads every row by its header", () => {
    expect(rows.length).toBe(7);
    expect(rows.some((r) => /Cancellato/.test(r.rowAttrs))).toBe(true);
    expect(unreadable).toBe(0);
  });
  it.each([
    ["a DJI Dock 3 row from a company", "Sertecav S.r.l.", "dock"],
    ["the swapped M3DT–DOCK2 spelling (en dash in windows-1252)", "Vedetta 2 Mondialpol S.p.A.", "dock"],
    ["a public body with a dock-only aircraft", "Regione Calabria - Dip. Politiche della Montagna, Foreste, Forestazione e Difesa del Suolo - Settore", "dock"],
    ["a public-safety operator by its Italian agency word", "Guardia di Finanza - Centro di Aviazione", "public_safety"],
  ])("keeps %s", (_case, operator, why) => {
    expect(kept.find((v) => v.page.record.fields.partyName === operator)?.why).toBe(why);
  });
  it("skips a cancelled row, and a company without a dock", () => {
    expect(kept.some((v) => v.page.record.fields.reference === "ITA-OAT-00176/000")).toBe(false);
    expect(kept.some((v) => v.page.record.fields.partyName === "AeroVision S.r.l.")).toBe(false);
  });
  it("strips the certified e-mail from the operator, dates as ISO days, a waiver record with DJI dock words", () => {
    const v = kept.find((x) => x.page.record.fields.partyName === "Sertecav S.r.l.");
    expect(v?.page.text).not.toContain("pec:");
    expect(v?.page.record).toMatchObject({ kind: "waiver", register: "enac_it", titleLanguage: "ita", fields: { reference: "ITA-OAT-00300/000", issuedOn: "2026-11-03", expiresOn: "2027-11-02", country: "IT", lifecycle: null } });
    expect(v?.page.record.fields.dockWords[0]?.vendor).toBe("DJI");
    expect(v?.page.url).toBe("https://moduliweb.enac.gov.it/applicazioni/SAPR/APR_Lista_Unificata.asp?aut=ITA-OAT-00300%2F000");
  });
});

describe("permit lists: ILT Netherlands (CSV, ;-separated, headers with [kolom=…])", () => {
  const { rows, unreadable } = parseCsv(fixture("ilt-operators.csv"), ";", ILT.headerCleanPattern);
  it("reads the header names without their markers", () => {
    expect(unreadable).toBe(0);
    expect(rows[0]?.cells[1]).toEqual(["UAS operator name", "MediaGen Dronewize"]);
  });
  it.each([
    ["Veiligheidsregio Twente", true],
    ["Gemeente Ede", false],
    ["MediaGen Dronewize", false],
    ["Drone Up", false],
  ])("%s kept: %s", (name, keep) => {
    const row = rows.find((r) => r.cells[1]?.[1] === name);
    expect(row).toBeDefined();
    expect(row && permitRowVerdict(row, ILT, ctx("NL")).keep).toBe(keep);
  });
});

describe("permit lists: CASA ReOC holders (label blocks from a search page)", () => {
  const md = fixture("casa-reoc.md");
  const { rows } = parseLabelBlocks(md, CASA.blockStart, CASA.labels);
  it("one row per holder, heading as the operator, labels as columns", () => {
    expect(rows.map((r) => r.cells[0]?.[1])).toEqual(["AUSTRALIAN FEDERAL POLICE", "QUEENSLAND POLICE SERVICE", "SOUTH AUSTRALIA POLICE"]);
    const v = rows[0] && permitRowVerdict(rows[0], CASA, ctx("AU"));
    expect(v?.keep && v.page.record.fields).toMatchObject({ reference: "CASA.ReOC.1301", issuedOn: "2025-07-04", expiresOn: "2028-08-31", partyName: "AUSTRALIAN FEDERAL POLICE" });
    expect(v?.keep && v.page.text.split("\n")[1]).toBe("AUSTRALIAN FEDERAL POLICE");
  });
  it.each([
    ["Showing 1 - 7 of 7 results", false],
    ["Showing 1 - 10 of 3,387 results", true],
    ["no counter", false],
  ])("next result page for %j: %s", (text, next) => expect(hasNextResultPage(text)).toBe(next));
});

describe("permit lists: dates and dock words", () => {
  it.each([
    ["17/11/2026", "2026-11-17"],
    ["09-07-2026", "2026-07-09"],
    ["4 July 2025", "2025-07-04"],
    ["2026-11-17T00:00:00", "2026-11-17"],
    ["31 Augus", null],
    ["", null],
  ])("permitDay(%j) = %j", (raw, day) => expect(permitDay(raw)).toBe(day));
  it.each([
    ["DJI Dock 3 - Matrice 4TD", true],
    ["Matrice M3DT–DOCK2 M4TD-DOCK3", true],
    ["MATRICE 4TD e sistema DOCK 3", true],
    ["Matrice 3D", true],
    ["Matrice 350 RTK", false],
    ["Agras T25", false],
    ["Dockside Logistics", false],
  ])("namesDock(%j) = %s", (text, yes) => expect(namesDock(text)).toBe(yes));
  it("a dock-only aircraft alone is a DJI dock, with its own line as the words", () => {
    expect(permitDockWords("Operatore: X\nModello: Matrice 3TD")).toEqual([{ vendor: "DJI", words: "Modello: Matrice 3TD" }]);
  });
});
