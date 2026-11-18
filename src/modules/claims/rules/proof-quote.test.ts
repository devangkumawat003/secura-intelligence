import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { DEFAULT_BOILERPLATE_PATTERNS, DEFAULT_PROOF_QUOTE_PARAMS, boilerplateMatch, isBoilerplateQuote, parseProofQuoteParams } from "./proof-quote";

describe("boilerplateMatch: tender form labels are never proof (remediation plan Phase 3 item 4)", () => {
  it.each([
    ["Address for submission: https://x.example/1", true],
    ["  ADDRESS FOR SUBMISSION https://x.example/1", true],
    ["Kunngjøringstype: Kunngjøring av konkurranse", true],
    ["A contract/lot is awarded: Yes", true],
    ["Awarded contract - this means a contract was signed", true],
    ["The police seek a supplier of drone docking stations, deadline 12 December 2026.", false],
    ["Tenders must be sent to the address for submission below.", false], // only at the start
    ["Contract awarded to DJI Enterprise for two DJI Dock 3 units.", false],
  ])("%s → %s", (quote, want) => expect(isBoilerplateQuote(quote)).toBe(want));

  it("returns the matching pattern", () => expect(boilerplateMatch("A contract/lot is awarded: Yes")).toBe("^\\s*a contract/lot is awarded"));
  it("an empty list refuses nothing", () => expect(boilerplateMatch("Address for submission", [])).toBeNull());
  it("a pattern JS cannot read is skipped, never a crash", () => expect(boilerplateMatch("Address for submission", ["(unclosed"])).toBeNull());
});

describe("parseProofQuoteParams", () => {
  it("reads a live row", () =>
    expect(parseProofQuoteParams({ boilerplate: ["^x"], dockMakerWindowChars: 120 })).toEqual({ boilerplate: ["^x"], dockMakerWindowChars: 120 }));
  it.each([[null], [{}], [{ boilerplate: "x", dockMakerWindowChars: 1 }], [{ boilerplate: [], dockMakerWindowChars: -1 }]])("%j → defaults", (raw) =>
    expect(parseProofQuoteParams(raw)).toEqual(DEFAULT_PROOF_QUOTE_PARAMS),
  );
});

describe("parity: the defaults are the migration's rule_version 'proof_quote' v1", () => {
  const dir = join(process.cwd(), "supabase/migrations");
  const file = readdirSync(dir).find((f) => f.includes("s_local_68_proof_quote_rule"));
  const sql = file ? readFileSync(join(dir, file), "utf8") : "";
  it("has the migration", () => expect(file).toBeTruthy());
  it.each(DEFAULT_BOILERPLATE_PATTERNS.map((p) => [p]))("pattern %s", (p) => expect(sql).toContain(`'${p.replace(/\\\\/g, "\\")}'`));
  it("window", () => expect(sql).toContain(`'dockMakerWindowChars', ${DEFAULT_PROOF_QUOTE_PARAMS.dockMakerWindowChars}`));
});
