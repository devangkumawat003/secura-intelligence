import { describe, expect, it } from "vitest";
import { VERIFIER_JSON_SCHEMA, VERIFIER_JSON_SCHEMA_V2 } from "./reader-output";
import { identityLines, VERIFIER_REASONS, verifierUserMessage, verifierVerdictsV2Schema, type AgencyIdentity, type VerifierProposal } from "./verifier-input";
import { REJECTION_REASONS } from "./vocab";

const page = { url: "https://example.org/a", text: "Thames Valley Police now flies a DJI Dock 3 from Abingdon." };
const proposals: VerifierProposal[] = [{ id: "a1", agency: "Thames Valley Police", question: "dock", field: "model", value: "Dock 3", words: "a DJI Dock 3", person: null }];
const tvp: AgencyIdentity = { name: "Thames Valley Police", nativeName: null, aliases: ["TVP", "Thames Valley Police"], country: "GB", region: "South East", agencyType: "police", partOf: null };

describe("verifierUserMessage", () => {
  it("v1: exactly the message sent before 18 Nov 2026 (no agencies, even when given)", () => {
    const before = [`PAGE URL: ${page.url}`, "", "PROPOSALS:", JSON.stringify(proposals, null, 1), "", "PAGE TEXT:", page.text].join("\n");
    expect(verifierUserMessage(page, proposals, { version: 1, agencies: [tvp] })).toBe(before);
  });

  it("v2: adds who the agency is, between the address and the proposals", () => {
    const msg = verifierUserMessage(page, proposals, { version: 2, agencies: [tvp] });
    expect(msg).toContain("AGENCIES (who each proposal is about; identity only):\n- Thames Valley Police · also called: TVP · type: police · country: GB · region: South East");
    expect(msg.indexOf("AGENCIES")).toBeLessThan(msg.indexOf("PROPOSALS:"));
  });

  it("v2: a parked name with no account is listed by name only", () => {
    const parked = [{ ...proposals[0]!, agency: "Politiezone Noord" }];
    expect(verifierUserMessage(page, parked, { version: 2, agencies: [] })).toContain("- Politiezone Noord · not matched to an agency yet");
  });

  it("the page text is cut at 60,000 characters", () => {
    const long = { url: page.url, text: "x".repeat(70_000) };
    expect(verifierUserMessage(long, proposals, { version: 2 }).length).toBeLessThan(61_000);
  });
});

describe("identityLines", () => {
  it.each<[string, AgencyIdentity, string]>([
    ["only the name", { name: "Brandweer Twente", nativeName: null, aliases: [], country: null, region: null, agencyType: null, partOf: null }, "- Brandweer Twente"],
    [
      "native name, type with underscores, part of",
      { name: "Police zone Antwerpen (5345)", nativeName: "Politiezone Antwerpen", aliases: ["PZ Antwerpen"], country: "BE", region: null, agencyType: "local_police", partOf: "Belgian Integrated Police" },
      "- Police zone Antwerpen (5345) · also called: Politiezone Antwerpen; PZ Antwerpen · type: local police · country: BE · part of: Belgian Integrated Police",
    ],
  ])("%s", (_n, a, want) => expect(identityLines([a])).toEqual([want]));

  it("never carries facts: only the identity fields exist on the type", () => {
    expect(Object.keys(tvp).sort()).toEqual(["agencyType", "aliases", "country", "name", "nativeName", "partOf", "region"]);
  });
});

describe("v2 verdicts", () => {
  it.each([
    ["ok drops any reason", { id: "a", verdict: "ok", reason: "irrelevant", note: "" }, null],
    ["wrong keeps its reason", { id: "a", verdict: "wrong", reason: "wrong_entity", note: "other forces" }, "wrong_entity"],
    ["a missing reason stays null, never guessed", { id: "a", verdict: "not_supported", reason: null, note: "" }, null],
  ])("%s", (_n, v, want) => expect(verifierVerdictsV2Schema.parse([v])[0]?.reason).toBe(want));

  it("refuses a reason outside the list (duplicate and outdated are code's job)", () => {
    expect(() => verifierVerdictsV2Schema.parse([{ id: "a", verdict: "wrong", reason: "duplicate", note: "" }])).toThrow();
    expect(() => verifierVerdictsV2Schema.parse([{ id: "a", verdict: "wrong", reason: "outdated", note: "" }])).toThrow();
  });

  it("the reasons are FR-SIG-8 reject reasons", () => {
    for (const r of VERIFIER_REASONS) expect(REJECTION_REASONS).toContain(r);
  });

  it("the v2 JSON schema keeps v1's missed list and requires the reason", () => {
    const v1 = VERIFIER_JSON_SCHEMA.properties as Record<string, unknown>;
    const v2 = VERIFIER_JSON_SCHEMA_V2.properties as Record<string, { items?: { required?: string[] } }>;
    expect(v2.missed).toEqual(v1.missed);
    expect(v2.verdicts?.items?.required).toEqual(["id", "verdict", "reason", "note"]);
  });
});
