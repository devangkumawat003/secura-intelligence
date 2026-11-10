import { describe, expect, it } from "vitest";
import {
  companyFromFlytForce,
  contactFromFlytForce,
  dealFromFlytForce,
  inboundCompanyFromLead,
  partnerFromFlytForce,
  statusFromDeals,
} from "./flytforce-map";

describe("statusFromDeals (15 FlytForce stages → our status, best wins)", () => {
  it.each([
    [[], "none"],
    [["prospect"], "prospect"],
    [["contact_made"], "open_deal"],
    [["discovery", "closed_lost"], "open_deal"],
    [["closed_lost", "closed_won"], "live"],
    [["contracted"], "live"],
    [["disqualified"], "lost"],
    [["some_new_stage"], "open_deal"],
    [[null, undefined, "prospect"], "prospect"],
  ])("%j → %s", (stages, expected) => {
    expect(statusFromDeals(stages as (string | null | undefined)[])).toBe(expected);
  });
});

describe("companyFromFlytForce", () => {
  const raw = { id: "0d569be1", company_code: "FB-C-00519", primary_domain: "nifty.com", name: "@nifty", industry: "IT", country: "Japan" };
  it("maps a row with no deal as prospect / none", () => {
    expect(companyFromFlytForce(raw)).toEqual({
      crmId: "0d569be1",
      name: "@nifty",
      kind: "prospect",
      status: "none",
      domain: "nifty.com",
      country: "JP",
      region: null,
      accountManager: null,
      pod: null,
      industry: "IT",
    });
  });
  it("a won deal makes it a live customer with the deal's pod", () => {
    expect(companyFromFlytForce(raw, { status: "live", pod: "secura", industry: "Public Safety" })).toMatchObject({ kind: "customer", status: "live", pod: "secura", industry: "IT" });
  });
  it("drops rows without a name", () => {
    expect(companyFromFlytForce({ id: "x" })).toBeNull();
  });
});

describe("partnerFromFlytForce", () => {
  it("an invited, active partner is live; a churned one is other", () => {
    const raw = { id: "f1d4", partner_code: "FB-PT-087", name: "ABOT", region: "EU", country: "France", status: "invited", category: "active", ae_name: "Rohan", partner_type: "VAR", pod: null };
    expect(partnerFromFlytForce(raw)).toMatchObject({ crmId: "f1d4", kind: "partner", status: "live", country: "FR", accountManager: "Rohan" });
    expect(partnerFromFlytForce({ ...raw, category: "churned" })?.status).toBe("other");
  });
});

describe("inboundCompanyFromLead", () => {
  it("keeps only the company's fields and prefixes the id", () => {
    const lead = { id: "ca7c", email: "someone@gmail.com", phone: "+1", first_name: "F", last_name: "S", company_name: "able electrical services", website: "https://www.ableelectricalservices.ca/", country: "CA", region: "NA", status: "new" };
    expect(inboundCompanyFromLead(lead)).toEqual({
      crmId: "lead:ca7c",
      name: "able electrical services",
      kind: "prospect",
      status: "inbound",
      domain: "ableelectricalservices.ca",
      country: "CA",
      region: "NA",
      accountManager: null,
      pod: null,
      industry: null,
    });
  });
  it("dismissed or converted leads are skipped", () => {
    expect(inboundCompanyFromLead({ id: "1", company_name: "X", status: "dismissed" })).toBeNull();
  });
});

describe("contactFromFlytForce", () => {
  it("maps a live contact and drops non-live rows", () => {
    const raw = { id: "d56f", first_name: "Jonas", last_name: "Falk", email: "J.Falk@Bremen.de", company_id: "291f", contact_status: "active", record_state: "live", phone: "+49", linkedin_url: "x" };
    expect(contactFromFlytForce(raw)).toEqual({ crmId: "d56f", companyCrmId: "291f", fullName: "Jonas Falk", email: "j.falk@bremen.de", title: null });
    expect(contactFromFlytForce({ ...raw, record_state: "alias" })).toBeNull();
  });
});

describe("dealFromFlytForce", () => {
  it("keeps company id, stage, pod and industry", () => {
    expect(dealFromFlytForce({ id: "6fa0", company_id: "5faf", end_customer: "Robinradar", deal_stage: "contact_made", pod: "secura", industry: "Public Safety" })).toEqual({
      companyId: "5faf",
      endCustomer: "Robinradar",
      stage: "contact_made",
      pod: "secura",
      industry: "Public Safety",
    });
  });
});
