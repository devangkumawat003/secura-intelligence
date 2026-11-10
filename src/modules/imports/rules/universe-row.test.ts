import { describe, expect, it } from "vitest";
import {
  UNIVERSE_MAX_ROWS,
  checkUniverseFile,
  checkUniverseRow,
  normaliseDomain,
  normaliseHeader,
} from "./universe-row";

const file = (text: string) => checkUniverseFile(text, new TextEncoder().encode(text).length);

describe("checkUniverseRow (owner decision 10 universe import)", () => {
  it.each([
    ["minimal row", { name: " Phoenix Police Department ", country: "us" }, { name: "Phoenix Police Department", country: "US", agency_type: null }],
    ["agency type in words", { name: "X", country: "BE", agency_type: "Police Local" }, { agency_type: "police_local" }],
    ["agency type with dashes", { name: "X", country: "BE", agency_type: "ministry-of-interior" }, { agency_type: "ministry_of_interior" }],
    ["website with scheme and path", { name: "X", country: "US", domain: "https://www.phoenix.gov/police/" }, { domain: "phoenix.gov" }],
    ["empty optionals are null", { name: "X", country: "US", native_name: " ", region: "", source_list: "" }, { native_name: null, region: null, source_list: null }],
    ["keeps the native name and source list", { name: "Lisbon PSP", country: "PT", native_name: "Polícia de Segurança Pública", source_list: "Owner list" }, { native_name: "Polícia de Segurança Pública", source_list: "Owner list" }],
    ["keeps the parent name (child account)", { name: "Police HQ Mittelfranken", country: "DE", parent: " Bayerische Polizei " }, { parent: "Bayerische Polizei" }],
    ["empty parent is null", { name: "X", country: "DE", parent: "" }, { parent: null }],
  ])("%s", (_label, cells, expected) => {
    const r = checkUniverseRow(cells);
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.row).toMatchObject(expected);
  });

  it.each([
    ["empty name", { name: "  ", country: "US" }, /name is empty/],
    ["country name instead of code", { name: "X", country: "Belgium" }, /two-letter code/],
    ["empty country", { name: "X", country: "" }, /country is empty/],
    ["unknown agency type", { name: "X", country: "US", agency_type: "rail" }, /agency type is not one we know/],
    ["bad website", { name: "X", country: "US", domain: "not a site" }, /does not look like a web address/],
    ["name too long", { name: "x".repeat(301), country: "US" }, /too long/],
  ])("refuses %s in plain words", (_label, cells, message) => {
    const r = checkUniverseRow(cells);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toMatch(message);
  });
});

describe("normalisers", () => {
  it.each([
    ["Name", "name"],
    [" Agency Type ", "agency_type"],
    ["native-name", "native_name"],
    ["Source List", "source_list"],
  ])("header %j → %j", (input, expected) => expect(normaliseHeader(input)).toBe(expected));

  it.each([
    ["", null],
    ["Police.Example.GOV", "police.example.gov"],
    ["http://www.example.org:8080/a?b#c", "example.org"],
    ["example.com.", "example.com"],
  ])("domain %j → %j", (input, expected) => expect(normaliseDomain(input)).toBe(expected));
});

describe("checkUniverseFile", () => {
  it("checks every row, numbering by line (header is line 1)", () => {
    const r = file("﻿Name,Country,Agency Type\nPhoenix PD,US,police_local\n,US,\nGhent Fire,BE,fire\n");
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.rows.map((x) => [x.row_number, x.error === null])).toEqual([
      [2, true],
      [3, false],
      [4, true],
    ]);
    expect(r.rows[0]?.raw).toEqual({ Name: "Phoenix PD", Country: "US", "Agency Type": "police_local" });
    expect(r.rows[2]?.parsed).toMatchObject({ name: "Ghent Fire", country: "BE", agency_type: "fire" });
  });

  it("marks a repeated agency (same name and country, any accents/case) as invalid", () => {
    const r = file("name,country\nPolícia Municipal,PT\npolicia  municipal,pt\nPolicia Municipal,BR");
    expect(r.ok && r.rows.map((x) => x.error)).toEqual([null, "Same agency as line 2.", null]);
  });

  it("lists columns it does not use", () => {
    const r = file("name,country,notes\nX,US,hello");
    expect(r.ok && r.ignoredColumns).toEqual(["notes"]);
  });

  it("refuses a row with more values than columns", () => {
    const r = file("name,country\nX,US,extra");
    expect(r.ok && r.rows[0]?.error).toMatch(/more values/);
  });

  it.each([
    ["no name column", "agency,country\nX,US", /column called "name"/],
    ["no country column", "name\nX", /column called "country"/],
    ["a repeated column", "name,country,name\nX,US,Y", /appears twice/],
    ["header only", "name,country\n", /no rows/],
    ["empty file", "", /empty/],
    ["broken quotes", 'name,country\n"X,US', /never closed/],
  ])("refuses %s", (_label, text, message) => {
    const r = file(text);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.message).toMatch(message);
  });

  it("refuses more than the row limit and more than 5 MB", () => {
    const many = ["name,country", ...Array.from({ length: UNIVERSE_MAX_ROWS + 1 }, (_, i) => `Agency ${i},US`)].join("\n");
    const r = file(many);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.message).toMatch(/At most 5,000/);
    const big = checkUniverseFile("name,country\nX,US", 5 * 1024 * 1024 + 1);
    expect(big.ok).toBe(false);
  });

  it("accepts exactly the row limit", () => {
    const rows = ["name,country", ...Array.from({ length: UNIVERSE_MAX_ROWS }, (_, i) => `Agency ${i},US`)].join("\n");
    const r = file(rows);
    expect(r.ok && r.rows.length).toBe(UNIVERSE_MAX_ROWS);
  });
});
