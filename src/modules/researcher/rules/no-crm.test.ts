import { describe, expect, it } from "vitest";
import { crmKeysIn, isCrmAddress, isCrmKey, isCrmName, withoutCrm } from "./no-crm";

describe("CRM data never reaches the Researcher (owner decisions 8, 12)", () => {
  it.each([
    ["wayIn", true],
    ["way_in", true],
    ["pathIn", true],
    ["path_in", true],
    ["warmPaths", true],
    ["warm_path_strength", true],
    ["accountSuppressed", true],
    ["suppressed", true],
    ["emailOptedOut", true],
    ["crmSystems", true],
    ["crm_status", true],
    ["inCrm", true],
    ["isCustomer", true],
    ["customers", true],
    ["nearCustomer", true],
    ["openDeal", true],
    ["dealName", true],
    ["deals", true],
    ["deal_stage", true],
    ["name", false],
    ["tier", false],
    ["dockStage", false],
    ["approachable", false],
    ["reasons", false],
    ["idealFit", false],
    ["leads", false],
    ["champions", false],
  ])("key %s → %s", (key, want) => {
    expect(isCrmKey(key)).toBe(want);
  });

  it.each([
    ["crm", true],
    ["crm_link", true],
    ["crm_call", true],
    ["warm_intro", true],
    ["warm_path", true],
    ["path_in", true],
    ["suppression", true],
    ["fact", false],
    ["claim", false],
    ["dock_deployment", false],
    ["ui", false],
  ])("record name %s → %s", (name, want) => {
    expect(isCrmName(name)).toBe(want);
  });

  it("CRM addresses", () => {
    expect(isCrmAddress("secura://crm-call/abc")).toBe(true);
    expect(isCrmAddress("secura://crm/abc")).toBe(true);
    expect(isCrmAddress("secura://team-note/abc")).toBe(false);
    expect(isCrmAddress("https://politie.be/crm")).toBe(false);
  });

  it("strips the account card, the leads page and the priority timeline", () => {
    const out = withoutCrm({
      status: "found",
      account: { id: "a", name: "Politie Antwerpen", tier: 2, wayIn: "warm", crmSystems: ["argus"] },
      claims: [{ id: "c", claimType: "dock_deployment", evidence: [{ quote: "two DJI Dock 3", sourceUrl: "https://politie.be/a" }, { quote: "the chief said on the call", sourceUrl: "secura://crm-call/77" }] }],
      candidates: [
        {
          name: "Brandweer Zone X",
          champions: [{ name: "Jan", approachable: false, reasons: ["not_verified_recently", "account_suppressed", "email_opted_out"], emails: [{ email: "j@x.be", suppressed: true }] }],
          accountSuppressed: true,
        },
      ],
      signals: [
        { kind: "dock_deployment", origin: "fact", text: "Two DJI Dock 3" },
        { kind: "warm_intro", origin: "crm", text: "Former colleague of our customer" },
      ],
      history: [
        { record: "account_dfr_profile", field: "path_in", from: "", to: "via partner" },
        { record: "suppression", field: null, from: "", to: "customer" },
        { record: "claim", field: "confidence", from: "likely", to: "verified" },
      ],
      page: { url: "secura://crm-note/1", title: "Call with the chief" },
    });
    expect(crmKeysIn(out)).toEqual([]);
    expect(out.account).toEqual({ id: "a", name: "Politie Antwerpen", tier: 2 });
    expect(out.candidates[0]?.champions[0]?.reasons).toEqual(["not_verified_recently"]);
    expect(out.candidates[0]?.champions[0]?.emails).toEqual([{ email: "j@x.be" }]);
    expect(out.signals.map((s) => s.kind)).toEqual(["dock_deployment"]);
    expect(out.history.map((h) => h.field)).toEqual(["confidence"]);
    expect(out.page).toBeNull();
    expect(out.claims[0]?.evidence.map((e) => e.quote)).toEqual(["two DJI Dock 3"]);
  });

  it("drops review groups and suggestions read from a CRM call or note", () => {
    const out = withoutCrm({
      groups: [
        { key: "g1", answers: [{ words: "two docks on the roof", page: { url: "https://politie.be/a" } }], page: { url: "https://politie.be/a" } },
        { key: "g2", answers: [{ words: "said on our call", page: { url: "secura://crm-call/1" } }], page: { url: "secura://crm-call/1" } },
      ],
    });
    expect(out.groups.map((g) => g.key)).toEqual(["g1"]);
  });

  it("crmKeysIn finds what is left", () => {
    expect(crmKeysIn({ a: [{ wayIn: "set" }], b: { kind: "warm_intro" } })).toEqual(["$.a[0].wayIn", "$.b (a CRM record)"]);
  });
});
