/** `/accounts` links: the current params with some changed (any filter change starts again at page 1). Pure. */
import type { AccountListParams } from "../server/types";

export type ListKey = "q" | "country" | "kind" | "agencyType" | "stage" | "tier" | "wayIn" | "crm" | "view" | "has" | "page" | "sort" | "dir" | "showBlocked" | "showCrm" | "group";

export function hrefFor(params: AccountListParams, overrides: Partial<Record<ListKey, string | null>>): string {
  const merged: Record<string, string | null> = {
    q: params.q || null,
    country: params.country,
    kind: params.kind,
    agencyType: params.agencyType,
    stage: params.stage,
    tier: params.tier,
    wayIn: params.wayIn,
    crm: params.crm,
    view: params.view,
    has: params.has,
    showCrm: params.showCrm ? "1" : null,
    sort: params.sort === "tier" ? null : params.sort,
    dir: params.dir,
    group: params.group,
    showBlocked: params.showBlocked ? "1" : null,
    page: null,
    ...overrides,
  };
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(merged)) if (v) qs.set(k, v);
  const s = qs.toString();
  return s ? `/accounts?${s}` : "/accounts";
}
