import { z } from "zod";
import type { CrmKind, CrmStatus } from "./vocab";

/**
 * Which CRM companies can never become a Secura lead (rule 9.9, owner
 * decision 31 Oct 2026). A per-CRM setting (`crm_system.suppress_policy`):
 *
 * | status \ policy     | won_and_open | deals_and_leads | all |
 * | live (won)          | customer     | customer        | customer |
 * | open_deal           | open_deal    | open_deal       | open_deal |
 * | prospect (a deal at prospect stage) | –  | other_crm   | other_crm |
 * | inbound (inbound lead only)         | –  | other_crm   | other_crm |
 * | none / churned / lost / other       | –  | –           | other_crm |
 *
 * Partners (and contacts) never suppress an agency.
 */
export const SUPPRESS_POLICIES = ["won_and_open", "deals_and_leads", "all"] as const;
export type SuppressPolicy = (typeof SUPPRESS_POLICIES)[number];
export const suppressPolicySchema = z.enum(SUPPRESS_POLICIES);

export const SUPPRESS_POLICY_WORDS = {
  won_and_open: { label: "Won and open deals only", hint: "Live customers and companies with an open deal are never leads. Everything else stays eligible." },
  deals_and_leads: { label: "Companies with a deal or inbound lead", hint: "Any company with a deal in any live stage, plus every inbound lead, is never a lead. Companies with no deal stay eligible." },
  all: { label: "Every company", hint: "Anything that exists in this CRM is never a lead, even rows with no deal." },
} as const satisfies Record<SuppressPolicy, { label: string; hint: string }>;

export type CrmSuppressionReason = "customer" | "open_deal" | "other_crm";

export function suppressionReasonFor(link: { kind: CrmKind; status: CrmStatus }, policy: SuppressPolicy): CrmSuppressionReason | null {
  if (link.kind === "partner" || link.kind === "contact") return null;
  switch (link.status) {
    case "live":
      return "customer";
    case "open_deal":
      return "open_deal";
    case "prospect":
    case "inbound":
      return policy === "won_and_open" ? null : "other_crm";
    default:
      return policy === "all" ? "other_crm" : null;
  }
}
