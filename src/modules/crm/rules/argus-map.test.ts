import { describe, expect, it } from "vitest";
import { companyFromArgus, contactFromArgus, crmFixtureSchema, normaliseCountry, normaliseDomain } from "./argus-map";

describe("normaliseDomain", () => {
  it.each([
    ["https://www.bremen.de/polizei", "bremen.de"],
    ["WWW.Example.GOV", "example.gov"],
    ["example.gov", "example.gov"],
    ["not a domain", null],
    [null, null],
  ])("%s → %s", (input, expected) => {
    expect(normaliseDomain(input)).toBe(expected);
  });
});

describe("normaliseCountry", () => {
  it.each([
    ["de", "DE"],
    ["Germany", "DE"],
    ["United States", "US"],
    ["Atlantis", null],
    [null, null],
  ])("%s → %s", (input, expected) => {
    expect(normaliseCountry(input)).toBe(expected);
  });
});

describe("companyFromArgus (provisional map)", () => {
  it("maps a typical row", () => {
    expect(
      companyFromArgus({
        id: 42,
        name: " Bremen Police ",
        website: "https://www.polizei.bremen.de",
        country: "Germany",
        state: "Bremen",
        relationship: "Customer",
        status: "Active",
        owner_name: "Priya",
      }),
    ).toEqual({
      crmId: "42",
      name: "Bremen Police",
      kind: "customer",
      status: "live",
      domain: "polizei.bremen.de",
      country: "DE",
      region: "Bremen",
      accountManager: "Priya",
      pod: null,
      industry: null,
    });
  });

  it("a won deal with no type word is a live customer", () => {
    expect(companyFromArgus({ _id: "a", company_name: "X", stage: "Closed Won" })).toMatchObject({ kind: "customer", status: "live" });
  });

  it("an open opportunity is a prospect with an open deal", () => {
    expect(companyFromArgus({ id: "b", name: "Y", lifecycle_stage: "Proposal" })).toMatchObject({ kind: "prospect", status: "open_deal" });
  });

  it("unknown words fall back to prospect / other", () => {
    expect(companyFromArgus({ id: "c", name: "Z", type: "mystery", status: "???" })).toMatchObject({ kind: "prospect", status: "other" });
  });

  it("drops rows without id or name", () => {
    expect(companyFromArgus({ name: "No id" })).toBeNull();
    expect(companyFromArgus({ id: "1" })).toBeNull();
    expect(companyFromArgus("junk")).toBeNull();
  });
});

describe("contactFromArgus", () => {
  it("maps names, work email and title; keeps only valid emails", () => {
    expect(contactFromArgus({ id: 7, first_name: "Jonas", last_name: "Falk", work_email: "J.Falk@Bremen.de", job_title: "Chief", company_id: 42 })).toEqual({
      crmId: "7",
      companyCrmId: "42",
      fullName: "Jonas Falk",
      email: "j.falk@bremen.de",
      title: "Chief",
    });
    expect(contactFromArgus({ id: 8, name: "No Mail", email: "nope" })?.email).toBeNull();
  });

  it("drops rows without a name", () => {
    expect(contactFromArgus({ id: 9 })).toBeNull();
  });
});

describe("crmFixtureSchema", () => {
  it("accepts the normalised shape and defaults contacts", () => {
    const parsed = crmFixtureSchema.parse({
      companies: [{ crmId: "1", name: "A", kind: "customer", status: "live", domain: null, country: "DE", region: null, accountManager: null }],
    });
    expect(parsed.contacts).toEqual([]);
  });
});
