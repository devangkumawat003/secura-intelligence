import { z } from "zod";
import { crmCompanySchema, crmContactSchema, normaliseCountry, normaliseDomain, type CrmCompany, type CrmContact } from "./argus-map";
import type { CrmStatus } from "./vocab";

/**
 * FlytForce → Secura field map (P6c+, explored read-only 31 Oct 2026).
 * Pure and table-tested; the sync never knows FlytForce field names.
 *
 * Sources (MCP tools, `fields: "all"`): list_companies, list_partners,
 * list_deals (company_id, deal_stage, pod, industry), list_contacts
 * (record_state live only), list_inbound_leads (company name, website,
 * country, region only; personal emails and phones are never read, NFR-4).
 */

const str = z.union([z.string(), z.number()]).transform((v) => String(v).trim());
const optStr = z
  .preprocess((v) => (v === null || v === undefined || String(v).trim() === "" ? null : String(v).trim()), z.string().nullable())
  .optional();

export const rawFlytForceCompanySchema = z.looseObject({
  id: str,
  company_code: optStr,
  name: optStr,
  primary_domain: optStr,
  website: optStr,
  industry: optStr,
  country: optStr,
  region: optStr,
  pod: optStr,
});

export const rawFlytForcePartnerSchema = z.looseObject({
  id: str,
  partner_code: optStr,
  company_id: optStr,
  name: optStr,
  website: optStr,
  country: optStr,
  region: optStr,
  status: optStr,
  category: optStr,
  partner_type: optStr,
  pod: optStr,
  ae_name: optStr,
});

export const rawFlytForceDealSchema = z.looseObject({
  id: str,
  company_id: optStr,
  end_customer: optStr,
  deal_stage: optStr,
  pod: optStr,
  industry: optStr,
  partner_org_id: optStr,
});

export const rawFlytForceContactSchema = z.looseObject({
  id: str,
  first_name: optStr,
  last_name: optStr,
  full_name: optStr,
  email: optStr,
  title: optStr,
  job_title: optStr,
  company_id: optStr,
  company_name: optStr,
  contact_status: optStr,
  record_state: optStr,
});

export const rawFlytForceLeadSchema = z.looseObject({
  id: str,
  company_name: optStr,
  website: optStr,
  country: optStr,
  region: optStr,
  industry: optStr,
  status: optStr,
});

/** The 15 FlytForce pipeline stage keys → our status. Unknown stages count as an open deal. */
export const FLYTFORCE_STAGE_MAP: Record<string, CrmStatus> = {
  closed_won: "live",
  contracted: "live",
  contact_made: "open_deal",
  discovery: "open_deal",
  qualified: "open_deal",
  proposal_pending: "open_deal",
  proposal: "open_deal",
  contract_sent: "open_deal",
  negotiation: "open_deal",
  prospect: "prospect",
  closed_lost: "lost",
  disqualified: "lost",
};

const STATUS_RANK: Record<CrmStatus, number> = { live: 0, open_deal: 1, prospect: 2, inbound: 3, churned: 4, lost: 5, other: 6, none: 7 };

/** The best status across a company's deals (live > open deal > prospect > lost); no deals → none. */
export function statusFromDeals(stages: readonly (string | null | undefined)[]): CrmStatus {
  let best: CrmStatus = "none";
  for (const s of stages) {
    if (!s) continue;
    const mapped = FLYTFORCE_STAGE_MAP[s.toLowerCase()] ?? "open_deal";
    if (STATUS_RANK[mapped] < STATUS_RANK[best]) best = mapped;
  }
  return best;
}

export const bestStatus = (a: CrmStatus, b: CrmStatus): CrmStatus => (STATUS_RANK[a] <= STATUS_RANK[b] ? a : b);

export type FlytForceDeal = { companyId: string | null; endCustomer: string | null; stage: string | null; pod: string | null; industry: string | null };

export function dealFromFlytForce(raw: unknown): FlytForceDeal | null {
  const p = rawFlytForceDealSchema.safeParse(raw);
  if (!p.success) return null;
  const r = p.data;
  return { companyId: r.company_id ?? null, endCustomer: r.end_customer ?? null, stage: r.deal_stage ?? null, pod: r.pod ?? null, industry: r.industry ?? null };
}

/** A company row plus what its deals say. Status defaults to none (a row with no deal). */
export function companyFromFlytForce(raw: unknown, deals: { status: CrmStatus; pod: string | null; industry: string | null } = { status: "none", pod: null, industry: null }): CrmCompany | null {
  const p = rawFlytForceCompanySchema.safeParse(raw);
  if (!p.success) return null;
  const r = p.data;
  if (!r.name) return null;
  return crmCompanySchema.parse({
    crmId: r.id,
    name: r.name,
    kind: deals.status === "live" ? "customer" : "prospect",
    status: deals.status,
    domain: normaliseDomain(r.primary_domain ?? r.website ?? null),
    country: normaliseCountry(r.country ?? null),
    region: r.region ?? null,
    accountManager: null,
    pod: r.pod ?? deals.pod,
    industry: r.industry ?? deals.industry,
  });
}

/** A partner organisation: kind partner, live while FlytForce calls it active. */
export function partnerFromFlytForce(raw: unknown): CrmCompany | null {
  const p = rawFlytForcePartnerSchema.safeParse(raw);
  if (!p.success) return null;
  const r = p.data;
  if (!r.name) return null;
  const status = (r.status ?? "").toLowerCase();
  const category = (r.category ?? "").toLowerCase();
  const live = ["active", "accepted", "live", "invited"].includes(status) && category !== "churned" && category !== "inactive";
  return crmCompanySchema.parse({
    crmId: r.id,
    name: r.name,
    kind: "partner",
    status: live ? "live" : "other",
    domain: normaliseDomain(r.website ?? null),
    country: normaliseCountry(r.country ?? null),
    region: r.region ?? null,
    accountManager: r.ae_name ?? null,
    pod: r.pod ?? null,
    industry: null,
  });
}

/** An inbound lead → a company row with status inbound. Only the company's own fields are kept. */
export function inboundCompanyFromLead(raw: unknown): CrmCompany | null {
  const p = rawFlytForceLeadSchema.safeParse(raw);
  if (!p.success) return null;
  const r = p.data;
  if (!r.company_name) return null;
  const status = (r.status ?? "").toLowerCase();
  if (status === "dismissed" || status === "converted") return null;
  return crmCompanySchema.parse({
    crmId: `lead:${r.id}`,
    name: r.company_name,
    kind: "prospect",
    status: "inbound",
    domain: normaliseDomain(r.website ?? null),
    country: normaliseCountry(r.country ?? null),
    region: r.region ?? null,
    accountManager: null,
    pod: null,
    industry: r.industry ?? null,
  });
}

/** A live contact row; phone, LinkedIn and personal fields are never read. */
export function contactFromFlytForce(raw: unknown): CrmContact | null {
  const p = rawFlytForceContactSchema.safeParse(raw);
  if (!p.success) return null;
  const r = p.data;
  if ((r.record_state ?? "live").toLowerCase() !== "live") return null;
  const fullName = r.full_name ?? [r.first_name, r.last_name].filter(Boolean).join(" ").trim();
  if (!fullName) return null;
  const email = (r.email ?? "").toLowerCase();
  return crmContactSchema.parse({
    crmId: r.id,
    companyCrmId: r.company_id ?? null,
    fullName,
    email: email && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) ? email : null,
    title: r.job_title ?? r.title ?? null,
  });
}
