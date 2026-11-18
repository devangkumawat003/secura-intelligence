/**
 * "With sales" (owner, 18 Nov 2026): an account that has an open deal in FlytForce, or is a live FlytForce
 * customer, belongs to sales. It is left out of the Leads table and never becomes an MQL, whether a person
 * or the Auto-accept job would qualify it. Pure rule over `crm_link` rows; each module reads its own rows.
 */
export type CrmLinkFacts = {
  crmSystem: string;
  kind: string | null;
  crmStatus: string | null;
  /** The record left the CRM (sync no longer sees it). */
  goneAt: string | null;
};

/** True when this CRM record puts the account with sales. */
export function isWithSales(l: CrmLinkFacts): boolean {
  if (l.crmSystem !== "flytforce" || l.goneAt !== null) return false;
  return l.crmStatus === "open_deal" || (l.kind === "customer" && l.crmStatus === "live");
}

/** Columns to select from `crm_link` for `isWithSales`. */
export const WITH_SALES_COLUMNS = "account_id, crm_system, kind, crm_status, gone_at" as const;

/** Account ids that are with sales, from `crm_link` rows selected with `WITH_SALES_COLUMNS`. */
export function withSalesAccountIds(
  rows: ReadonlyArray<{ account_id: string | null; crm_system: string; kind: string | null; crm_status: string | null; gone_at: string | null }>,
): Set<string> {
  const out = new Set<string>();
  for (const r of rows) {
    if (r.account_id && isWithSales({ crmSystem: r.crm_system, kind: r.kind, crmStatus: r.crm_status, goneAt: r.gone_at })) out.add(r.account_id);
  }
  return out;
}
