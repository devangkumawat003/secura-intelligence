import { describe, expect, it } from "vitest";
import { isWithSales, withSalesAccountIds } from "./with-sales";

describe("isWithSales (owner, 18 Nov 2026: FlytForce open deals and customers stay out of Leads and MQL)", () => {
  it.each([
    ["FlytForce open deal", { crmSystem: "flytforce", kind: "prospect", crmStatus: "open_deal", goneAt: null }, true],
    ["FlytForce live customer", { crmSystem: "flytforce", kind: "customer", crmStatus: "live", goneAt: null }, true],
    ["FlytForce live partner", { crmSystem: "flytforce", kind: "partner", crmStatus: "live", goneAt: null }, false],
    ["FlytForce lost deal", { crmSystem: "flytforce", kind: "prospect", crmStatus: "lost", goneAt: null }, false],
    ["FlytForce inbound", { crmSystem: "flytforce", kind: "prospect", crmStatus: "inbound", goneAt: null }, false],
    ["FlytForce open deal, record gone", { crmSystem: "flytforce", kind: "prospect", crmStatus: "open_deal", goneAt: "2026-11-01" }, false],
    ["Argus open deal", { crmSystem: "argus", kind: "prospect", crmStatus: "open_deal", goneAt: null }, false],
    ["Argus customer", { crmSystem: "argus", kind: "customer", crmStatus: "live", goneAt: null }, false],
  ])("%s", (_, link, expected) => {
    expect(isWithSales(link)).toBe(expected);
  });

  it("collects account ids, skipping rows with no account", () => {
    const ids = withSalesAccountIds([
      { account_id: "a", crm_system: "flytforce", kind: "prospect", crm_status: "open_deal", gone_at: null },
      { account_id: "b", crm_system: "flytforce", kind: "partner", crm_status: "live", gone_at: null },
      { account_id: null, crm_system: "flytforce", kind: "customer", crm_status: "live", gone_at: null },
    ]);
    expect([...ids]).toEqual(["a"]);
  });
});
