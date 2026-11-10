import { describe, expect, it } from "vitest";
import { ocdsConfigSchema, ocdsLifecycle, ocdsRelevant, ocdsReleaseSchema, ocdsReleaseToPage, FIND_A_TENDER_CONFIG } from "./ocds";
import { isEnglishTitle } from "@/modules/tenders";
import { tedDeadline, tedLifecycle, tedNoticeToPage } from "./ted";

describe("TED register fields (S-local-20, code-parsed)", () => {
  it.each([
    ["pin-only", "early"],
    ["cn-standard", "open"],
    ["cn-social", "open"],
    ["can-standard", "awarded"],
    ["can-modif", "awarded"],
    ["veat", "awarded"],
    ["corr", null],
    [undefined, null],
  ] as const)("notice type %s → %s", (type, lifecycle) => {
    expect(tedLifecycle(type)).toBe(lifecycle);
  });
  it.each([
    ["2026-07-06+03:00", "2026-07-06T23:59:00+03:00"],
    ["2026-07-06T12:00:00+02:00", "2026-07-06T12:00:00+02:00"],
    ["2026-07-06", "2026-07-06T23:59:00Z"],
    ["next week", null],
  ] as const)("deadline %s → %s", (raw, iso) => {
    expect(tedDeadline(raw)).toBe(iso);
  });
  it("an award notice: winners, awarded value and contract date (live shape, 1 Nov 2026)", () => {
    const page = tedNoticeToPage({
      "notice-type": "can-standard",
      "publication-number": "17069-2026",
      "contract-conclusion-date": ["2024-11-11+01:00", "2024-11-11+01:00"],
      "result-value-notice": "1119095",
      "result-value-cur-notice": "EUR",
      "buyer-name": { hrv: ["MINISTARSTVO UNUTARNJIH POSLOVA"] },
      "buyer-country": ["HRV"],
      "organisation-name-tenderer": { hrv: ["KING ICT d.o.o.", "PLANET IX d.o.o."] },
      "title-proc": { eng: ["Unmanned aerial systems with DJI Dock 2"] },
      "classification-cpv": ["35613000", "35613000"],
    });
    expect(page?.text).toContain("Awarded to: KING ICT d.o.o.; PLANET IX d.o.o.");
    expect(page?.record).toEqual({
      kind: "tender",
      register: "ted",
      titleLanguage: "eng",
      fields: expect.objectContaining({
        reference: "17069-2026",
        partyName: "MINISTARSTVO UNUTARNJIH POSLOVA",
        country: "HR",
        lifecycle: "awarded",
        awardedOn: "2024-11-11",
        amount: 1119095,
        currency: "EUR",
        cpvCodes: ["35613000"],
        supplierNames: ["KING ICT d.o.o.", "PLANET IX d.o.o."],
        dockWords: [{ vendor: "DJI", words: "Title: Unmanned aerial systems with DJI Dock 2" }],
      }),
    });
  });
  it("a contract notice: open, deadline at the end of the stated day, estimated value", () => {
    const page = tedNoticeToPage({
      "notice-type": "cn-standard",
      "publication-number": "389279-2026",
      "buyer-name": { nor: ["Politiets fellestjenester"] },
      "buyer-country": ["NOR"],
      "deadline-receipt-tender-date-lot": ["2026-12-06+01:00"],
      "estimated-value-proc": 5000000,
      "estimated-value-cur-proc": "NOK",
    });
    expect(page?.record?.fields).toMatchObject({ lifecycle: "open", country: "NO", deadlineAt: "2026-12-06T23:59:00+01:00", amount: 5000000, currency: "NOK", supplierNames: [] });
  });
  it("a joint procurement: the first buyer is the party, all of them stay in the text (live, 1 Nov 2026)", () => {
    const page = tedNoticeToPage({
      "publication-number": "571235-2026",
      "notice-type": "cn-standard",
      "buyer-name": { lav: ["Jelgavas valstspilsētas pašvaldība", "Jelgavas pašvaldības policija"] },
    });
    expect(page?.record?.fields.partyName).toBe("Jelgavas valstspilsētas pašvaldība");
    expect(page?.text).toContain("Jelgavas pašvaldības policija");
  });
  it("records the title's language so a non-English title is translated", () => {
    expect(tedNoticeToPage({ "publication-number": "1-2026", "buyer-name": { est: ["Politsei"] }, "title-proc": { est: ["Droonide ost"] } })?.record?.titleLanguage).toBe("est");
    expect(tedNoticeToPage({ "publication-number": "2-2026", "buyer-name": { eng: ["Police"] }, "title-proc": { eng: ["Drones"], est: ["Droonid"] } })?.record?.titleLanguage).toBe("eng");
    expect(isEnglishTitle("ENG")).toBe(true);
    expect(isEnglishTitle("swe")).toBe(false);
  });
  it("no buyer → the page is saved but there is no record", () => {
    expect(tedNoticeToPage({ "publication-number": "1-2026" })?.record).toBeNull();
  });
});

const cfg = ocdsConfigSchema.parse(FIND_A_TENDER_CONFIG);
const release = (over: Record<string, unknown>) => ({
  id: "102926-2026",
  ocid: "ocds-h6vhtk-06cba3",
  date: "2026-10-29T21:48:29Z",
  tag: ["tender"],
  buyer: { name: "Thames Valley Police" },
  parties: [{ name: "Thames Valley Police", roles: ["buyer"], address: { country: "GB" } }],
  tender: { title: "Drone as first responder pilot", status: "active", tenderPeriod: { endDate: "2026-11-30T12:00:00Z" }, value: { amount: 250000, currency: "GBP" } },
  ...over,
});

describe("OCDS adapter (Find a Tender and any OCDS portal)", () => {
  it.each([
    ["planning", { tag: ["planning"] }, "early"],
    ["tender", { tag: ["tender"] }, "open"],
    ["tender update", { tag: ["tenderUpdate"] }, "open"],
    ["award", { tag: ["award", "contract"] }, "awarded"],
    ["cancellation", { tag: ["tenderCancellation"] }, "cancelled"],
    ["cancelled status", { tag: ["tender"], tender: { status: "cancelled" } }, "cancelled"],
    ["unknown", { tag: ["compiled"] }, null],
  ] as const)("%s → %s", (_n, over, lifecycle) => {
    expect(ocdsLifecycle(ocdsReleaseSchema.parse(release(over)))).toBe(lifecycle);
  });
  it.each([
    ["a drone word in the title", { tender: { title: "Drone as first responder pilot" } }, true],
    ["the UAV CPV code on an item", { tender: { title: "Air equipment", items: [{ additionalClassifications: [{ scheme: "CPV", id: "35613000" }] }] } }, true],
    ["UAS in capitals only", { tender: { title: "UAS training" } }, true],
    ["'uas' inside a word is not UAS", { tender: { title: "Annual usage review of buses" } }, false],
    ["construction work", { tender: { title: "EKC Group Ashford College - Phase 3" } }, false],
  ] as const)("%s → %s", (_n, over, ok) => {
    expect(ocdsRelevant(ocdsReleaseSchema.parse(release(over)), cfg)).toBe(ok);
  });
  it("an award: suppliers, value, contract end, the public notice address", () => {
    const page = ocdsReleaseToPage(
      release({
        tag: ["award", "contract"],
        awards: [{ title: "Docked drones", date: "2026-10-29T00:00:00Z", value: { amount: 6169239, currency: "GBP" }, suppliers: [{ name: "BAUVILL LTD." }], contractPeriod: { endDate: "2029-07-31T23:59:59+01:00" } }],
      }),
      cfg,
      "Find a Tender",
    );
    expect(page?.url).toBe("https://www.find-tender.service.gov.uk/Notice/102926-2026");
    expect(page?.text).toContain("Awarded to: BAUVILL LTD.");
    expect(page?.fields).toMatchObject({ lifecycle: "awarded", partyName: "Thames Valley Police", country: "GB", awardedOn: "2026-10-29", contractEnd: "2029-07-31", amount: 6169239, currency: "GBP", supplierNames: ["BAUVILL LTD."] });
  });
  it("an open tender keeps its deadline and estimated value", () => {
    expect(ocdsReleaseToPage(release({}), cfg, "Find a Tender")?.fields).toMatchObject({ lifecycle: "open", deadlineAt: "2026-11-30T12:00:00Z", amount: 250000, currency: "GBP" });
  });
  it("nulls the portal leaves in (lot descriptions, values, tags) do not drop the release (live, 1 Nov 2026)", () => {
    const r = release({ tag: null, tender: { title: "Drone survey", lots: [{ title: "Lot 1", description: null }], value: null, items: null }, awards: null });
    expect(ocdsReleaseSchema.safeParse(r).success).toBe(true);
    expect(ocdsReleaseToPage(r, cfg, "Find a Tender")?.fields).toMatchObject({ lifecycle: null, amount: null, partyName: "Thames Valley Police" });
  });
  it("config needs a notice address with {id}", () => {
    expect(ocdsConfigSchema.safeParse({ ...FIND_A_TENDER_CONFIG, noticeUrl: "https://x.test/notice" }).success).toBe(false);
  });
});
