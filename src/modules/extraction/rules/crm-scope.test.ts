import { describe, expect, it } from "vitest";
import { CRM_SCOPE_WORDS, crmScopeDecision, isCrmCaptureKind, limitCrmAnswers, type CrmScopeRow } from "./crm-scope";

const row = (over: Partial<CrmScopeRow>): CrmScopeRow => ({ question: "dock", field: "vendor", value: "DJI", quote: "two DJI Dock 2 sites", ...over });

describe("crmScopeDecision (owner, 19 Nov 2026: agency facts and job roles only)", () => {
  const cases: { name: string; row: CrmScopeRow; keep: boolean; reason?: string }[] = [
    { name: "dock vendor", row: row({}), keep: true },
    { name: "dock count", row: row({ field: "count", value: 2 }), keep: true },
    { name: "stage", row: row({ question: "stage", field: "stage", value: "pilot" }), keep: true },
    { name: "tender value", row: row({ question: "money", field: "tender.estimatedValue", value: 14000 }), keep: true },
    { name: "date of a fact", row: row({ question: "date", field: "date", value: "2026-07" }), keep: true },
    { name: "person role", row: row({ question: "people", field: "role", value: "Head of the drone unit", person: "Jan Peeters" }), keep: true },
    { name: "proof type", row: row({ question: "people", field: "proofType", value: "quoted", person: "Jan Peeters" }), keep: true },
    { name: "champion role", row: row({ question: "people", field: "championRole", value: "running", person: "Jan Peeters" }), keep: true },
    { name: "contact status", row: row({ question: "people", field: "contact_status", value: "champion", person: "Jan Peeters" }), keep: false, reason: "contact_status" },
    { name: "other people field", row: row({ question: "people", field: "email", value: "x", person: "Jan" }), keep: false, reason: "people_field" },
    { name: "the caller (FlytBase)", row: row({ question: "people", field: "role", value: "Solutions engineer at FlytBase", person: "Abhinav" }), keep: false, reason: "caller_side" },
    { name: "the caller in the words", row: row({ question: "people", field: "role", value: "Account manager", quote: "Abhinav from Flytbase will send the doc", person: "Abhinav" }), keep: false, reason: "caller_side" },
    { name: "unknown question", row: row({ question: "personal", field: "x" }), keep: false, reason: "question" },
  ];
  it.each(cases)("$name", ({ row: r, keep, reason }) => {
    const d = crmScopeDecision(r);
    expect(d.keep).toBe(keep);
    if (!d.keep) expect(d.reason).toBe(reason);
  });
});

describe("limitCrmAnswers", () => {
  const rows = [row({}), row({ question: "people", field: "contact_status", value: "champion", person: "A" })];
  it("passes every row for a web page", () => {
    expect(limitCrmAnswers(rows, "web")).toEqual({ ok: rows, dropped: [] });
    expect(limitCrmAnswers(rows, null).ok).toHaveLength(2);
  });
  it("drops out-of-scope rows of a CRM call or note, with the reason words", () => {
    for (const kind of ["crm_call", "crm_note"]) {
      const out = limitCrmAnswers(rows, kind);
      expect(out.ok).toEqual([rows[0]]);
      expect(out.dropped).toEqual([{ row: rows[1], reason: CRM_SCOPE_WORDS.contact_status }]);
    }
  });
  it("isCrmCaptureKind", () => {
    expect(isCrmCaptureKind("crm_call")).toBe(true);
    expect(isCrmCaptureKind("crm")).toBe(false);
    expect(isCrmCaptureKind(undefined)).toBe(false);
  });
});
