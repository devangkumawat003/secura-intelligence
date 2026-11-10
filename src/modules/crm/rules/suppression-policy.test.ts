import { describe, expect, it } from "vitest";
import { suppressionReasonFor, type SuppressPolicy } from "./suppression-policy";
import type { CrmKind, CrmStatus } from "./vocab";

describe("suppressionReasonFor (9.9, per-CRM policy)", () => {
  const cases: [CrmKind, CrmStatus, SuppressPolicy, ReturnType<typeof suppressionReasonFor>][] = [
    ["customer", "live", "won_and_open", "customer"],
    ["customer", "live", "deals_and_leads", "customer"],
    ["customer", "live", "all", "customer"],
    ["prospect", "open_deal", "won_and_open", "open_deal"],
    ["prospect", "open_deal", "all", "open_deal"],
    ["prospect", "prospect", "won_and_open", null],
    ["prospect", "prospect", "deals_and_leads", "other_crm"],
    ["prospect", "inbound", "deals_and_leads", "other_crm"],
    ["prospect", "inbound", "won_and_open", null],
    ["prospect", "none", "deals_and_leads", null],
    ["prospect", "none", "all", "other_crm"],
    ["customer", "churned", "deals_and_leads", null],
    ["customer", "churned", "all", "other_crm"],
    ["customer", "lost", "all", "other_crm"],
    ["partner", "live", "all", null],
    ["contact", "live", "all", null],
  ];
  it.each(cases)("%s %s under %s → %s", (kind, status, policy, expected) => {
    expect(suppressionReasonFor({ kind, status }, policy)).toBe(expected);
  });
});
