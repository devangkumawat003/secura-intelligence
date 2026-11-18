import { describe, expect, it } from "vitest";
import { accountKindFor, partnerSource } from "./vocab";
import { countryCodeFor, decodeEntities, integrationLabelsFromHtml, parseIntegrationLabels, parseWebsitePartners, partnerTypeFromRole } from "./website";

const PAGE = `Find a partner
Partner directory

Norway

Selected1 partner · Europe

Reseller + Solution provider

Scandinavian Drones

Netherlands

Selected2 partners · Europe

Reseller + Solution provider

Droneland

System integrator + Solution provider

Skeye

Belgium

Selected2 partners · Europe

BVLOS advisory

Drone Architect

Reseller + Solution provider

Droneland

United States

Selected1 partner · Americas

Partner

Owl Radius

Owl Radius

United Arab Emirates

Selected1 partner · Middle East

Master distributor + Solution provider

Aeronex

Location not listed

Selected1 partner

Partner

Dijital Drones

That’s all 7 partners.
Don’t see one near you?`;

describe("partnerTypeFromRole", () => {
  it.each([
    ["Reseller + Solution provider", "reseller"],
    ["System integrator + Solution provider", "integrator"],
    ["Master distributor + Solution provider", "distributor"],
    ["BVLOS advisory", "other"],
    ["Partner", "other"],
    ["Solution provider", "other"],
  ] as const)("%s → %s", (words, type) => expect(partnerTypeFromRole(words)).toBe(type));
});

describe("countryCodeFor", () => {
  it.each([
    ["United Kingdom", "GB"],
    ["South Korea", "KR"],
    ["United Arab Emirates", "AE"],
    ["Belgium", "BE"],
    ["Nowhere", null],
  ] as const)("%s → %s", (name, code) => expect(countryCodeFor(name)).toBe(code));
});

describe("parseWebsitePartners", () => {
  const r = parseWebsitePartners(PAGE);
  it("reads every partner once, with country, region and role words", () => {
    expect(r.partners.map((p) => p.name)).toEqual(["Scandinavian Drones", "Droneland", "Skeye", "Drone Architect", "Owl Radius", "Aeronex", "Dijital Drones"]);
    expect(r.partners[0]).toEqual({ name: "Scandinavian Drones", roleWords: "Reseller + Solution provider", type: "reseller", country: "Norway", countryCode: "NO", region: "Europe", alsoIn: [] });
    expect(r.total).toBe(7);
    expect(r.unparsed).toEqual([]);
  });
  it("a partner listed in two countries keeps the first and notes the second", () => {
    expect(r.partners.find((p) => p.name === "Droneland")).toMatchObject({ countryCode: "NL", alsoIn: ["Belgium"] });
  });
  it("the repeated logo name is skipped; a missing location has no country or region", () => {
    expect(r.partners.filter((p) => p.name === "Owl Radius")).toHaveLength(1);
    expect(r.partners.find((p) => p.name === "Dijital Drones")).toMatchObject({ country: null, countryCode: null, region: null, type: "other" });
  });
});

describe("partnerSource / accountKindFor", () => {
  it.each([
    [{ websiteItemId: "a", crmLinkId: null }, "website"],
    [{ websiteItemId: null, crmLinkId: "b" }, "crm"],
    [{ websiteItemId: "a", crmLinkId: "b" }, "both"],
  ] as const)("%o → %s", (row, source) => expect(partnerSource(row)).toBe(source));
  it.each([
    ["integrator", "si"],
    ["reseller", "vendor"],
    ["distributor", "vendor"],
    ["technology", "vendor"],
    ["other", "other"],
  ] as const)("%s → %s", (type, kind) => expect(accountKindFor(type)).toBe(kind));
});


describe("integrations hover labels", () => {
  const html = `<li><img alt="Milestone"/><span class="nv-it-tip">Milestone · Live streaming</span></li>
<li><span class="nv-it-tip">ASTRID · Dispatch (CAD)</span></li><li><span class="nv-it-tip">M&amp;M &#x26; Co · Alarms</span></li>
<li><span class="nv-it-tip">Milestone · Live streaming</span></li><li><span class="nv-it-tip"> </span></li>`;
  it("takes the labels in page order with entities decoded", () => {
    expect(integrationLabelsFromHtml(html)).toEqual(["Milestone · Live streaming", "ASTRID · Dispatch (CAD)", "M&M & Co · Alarms", "Milestone · Live streaming"]);
  });
  it.each([
    ["M&uuml;ller", "M&uuml;ller"], // an unknown named entity stays as written
    ["a&nbsp;b &#39;c&#39;", "a b 'c'"],
  ])("decodeEntities(%s) → %s", (a, b) => expect(decodeEntities(a)).toBe(b));
  it("one partner per name, category kept, repeats counted, header lines unparsed", () => {
    const text = "Integrations | Secura\nhttps://secura.flytbase.com/integrations\n\nMilestone · Live streaming\nDJI · Drones\nMilestone · Live streaming\nGenetec · Alarms\nGenetec · Dispatch (CAD)";
    const r = parseIntegrationLabels(text);
    expect(r.partners).toEqual([
      { name: "Milestone", category: "Live streaming", label: "Milestone · Live streaming", times: 2, otherCategories: [] },
      { name: "DJI", category: "Drones", label: "DJI · Drones", times: 1, otherCategories: [] },
      { name: "Genetec", category: "Alarms", label: "Genetec · Alarms", times: 2, otherCategories: ["Dispatch (CAD)"] },
    ]);
    expect(r.unparsed).toEqual(["Integrations | Secura", "https://secura.flytbase.com/integrations"]);
  });
});
