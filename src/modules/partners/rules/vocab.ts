/**
 * S-local-58 vocab. Must match the DB CHECK lists exactly (partner.partner_type; add_partner's account kinds).
 */
export const PARTNER_TYPES = ["technology", "reseller", "integrator", "distributor", "other"] as const;
export type PartnerType = (typeof PARTNER_TYPES)[number];

/** Account kinds a partner may have (add_partner refuses any other kind: partners are never agencies). */
export const PARTNER_ACCOUNT_KINDS = ["vendor", "si", "dsp", "other"] as const;
export type PartnerAccountKind = (typeof PARTNER_ACCOUNT_KINDS)[number];

/** Where a partner is known from: the saved partners page, the CRM sync, or both. */
export type PartnerSource = "website" | "crm" | "both";

export const isPartnerType = (v: string): v is PartnerType => (PARTNER_TYPES as readonly string[]).includes(v);

export function partnerSource(row: { websiteItemId: string | null; crmLinkId: string | null }): PartnerSource {
  if (row.websiteItemId && row.crmLinkId) return "both";
  return row.crmLinkId ? "crm" : "website";
}

/** The account kind a new partner account is created with. */
export function accountKindFor(type: PartnerType): PartnerAccountKind {
  if (type === "integrator") return "si";
  if (type === "other") return "other";
  return "vendor";
}
