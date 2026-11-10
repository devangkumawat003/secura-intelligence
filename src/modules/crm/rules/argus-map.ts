import { z } from "zod";
import { CRM_STATUSES, type CrmStatus } from "./vocab";

/**
 * Argus → Secura field map (P6c, step 0). PROVISIONAL until the Argus API is
 * explored read-only and docs/design/crm-sync.md is confirmed by the owner.
 * Pure and table-driven so the map can be fixed without touching the sync.
 *
 * Only work fields are kept (NFR-4): company name, website, country, region,
 * type and status, account manager; contact name, work email, title, company.
 */

export const crmCompanySchema = z.object({
  crmId: z.string().trim().min(1),
  name: z.string().trim().min(1),
  kind: z.enum(["customer", "partner", "prospect"]),
  status: z.enum(CRM_STATUSES),
  domain: z.string().trim().toLowerCase().nullable(),
  /** ISO-3166 alpha-2, upper case. */
  country: z.string().regex(/^[A-Z]{2}$/).nullable(),
  region: z.string().trim().nullable(),
  accountManager: z.string().trim().nullable(),
  /** A CRM's internal grouping (FlytForce pod, e.g. "secura"). */
  pod: z.string().trim().nullable().default(null),
  industry: z.string().trim().nullable().default(null),
});
export type CrmCompany = z.infer<typeof crmCompanySchema>;

export const crmContactSchema = z.object({
  crmId: z.string().trim().min(1),
  companyCrmId: z.string().trim().nullable(),
  fullName: z.string().trim().min(1),
  /** Work email only. */
  email: z.string().trim().toLowerCase().nullable(),
  title: z.string().trim().nullable(),
});
export type CrmContact = z.infer<typeof crmContactSchema>;

/** The normalised shape a fixture file (ARGUS_FIXTURE_FILE) holds. */
export const crmFixtureSchema = z.object({
  companies: z.array(crmCompanySchema),
  contacts: z.array(crmContactSchema).default([]),
});

// ---------------------------------------------------------------------------
// Raw Argus rows (field names as the API returns them; several spellings accepted)
// ---------------------------------------------------------------------------

const str = z.union([z.string(), z.number()]).transform((v) => String(v).trim());
/** A text field that may be missing, null, blank or a number; blank reads as null. */
const optStr = z
  .preprocess((v) => (v === null || v === undefined || String(v).trim() === "" ? null : String(v).trim()), z.string().nullable())
  .optional();

export const rawArgusCompanySchema = z.looseObject({
  id: str.optional(),
  _id: str.optional(),
  company_id: str.optional(),
  name: optStr,
  company_name: optStr,
  website: optStr,
  domain: optStr,
  country: optStr,
  country_code: optStr,
  region: optStr,
  state: optStr,
  province: optStr,
  type: optStr,
  segment: optStr,
  relationship: optStr,
  status: optStr,
  stage: optStr,
  lifecycle_stage: optStr,
  owner: optStr,
  account_manager: optStr,
  owner_name: optStr,
});

export const rawArgusContactSchema = z.looseObject({
  id: str.optional(),
  _id: str.optional(),
  contact_id: str.optional(),
  company_id: optStr,
  account_id: optStr,
  organisation_id: optStr,
  name: optStr,
  full_name: optStr,
  first_name: optStr,
  last_name: optStr,
  email: optStr,
  work_email: optStr,
  title: optStr,
  job_title: optStr,
  role: optStr,
});

/** Argus company "type" / "relationship" words → our kind. Lower-cased, trimmed. */
export const ARGUS_KIND_MAP: Record<string, CrmCompany["kind"]> = {
  customer: "customer",
  client: "customer",
  account: "customer",
  partner: "partner",
  reseller: "partner",
  integrator: "partner",
  distributor: "partner",
  dsp: "partner",
  prospect: "prospect",
  lead: "prospect",
  target: "prospect",
};

/** Argus status / stage words → our status. */
export const ARGUS_STATUS_MAP: Record<string, CrmStatus> = {
  active: "live",
  live: "live",
  customer: "live",
  "closed won": "live",
  closed_won: "live",
  won: "live",
  open: "open_deal",
  "open deal": "open_deal",
  opportunity: "open_deal",
  negotiation: "open_deal",
  proposal: "open_deal",
  pilot: "open_deal",
  trial: "open_deal",
  churned: "churned",
  former: "churned",
  inactive: "churned",
  cancelled: "churned",
  lost: "lost",
  "closed lost": "lost",
  closed_lost: "lost",
};

const COUNTRY_NAMES: Record<string, string> = {
  "united states": "US",
  usa: "US",
  "united kingdom": "GB",
  uk: "GB",
  germany: "DE",
  netherlands: "NL",
  norway: "NO",
  sweden: "SE",
  portugal: "PT",
  spain: "ES",
  france: "FR",
  canada: "CA",
  australia: "AU",
  india: "IN",
  belgium: "BE",
  denmark: "DK",
  finland: "FI",
  ireland: "IE",
  italy: "IT",
  switzerland: "CH",
  austria: "AT",
  "new zealand": "NZ",
  japan: "JP",
  mexico: "MX",
  brazil: "BR",
  "south africa": "ZA",
  singapore: "SG",
  "united arab emirates": "AE",
  uae: "AE",
  "saudi arabia": "SA",
  poland: "PL",
  "czech republic": "CZ",
  czechia: "CZ",
};

/** "US", "us", "United States" → "US"; anything unknown → null. */
export function normaliseCountry(value: string | null): string | null {
  if (!value) return null;
  const v = value.trim();
  if (/^[A-Za-z]{2}$/.test(v)) return v.toUpperCase();
  return COUNTRY_NAMES[v.toLowerCase()] ?? null;
}

/** "https://www.example.gov/path" → "example.gov"; a bare domain passes through. */
export function normaliseDomain(value: string | null): string | null {
  if (!value) return null;
  let host = value.trim().toLowerCase();
  try {
    host = new URL(host.includes("://") ? host : `https://${host}`).hostname;
  } catch {
    return null;
  }
  host = host.replace(/^www\./, "");
  return /^[a-z0-9.-]+\.[a-z]{2,}$/.test(host) ? host : null;
}

const lower = (v: string | null | undefined) => (v ? v.trim().toLowerCase() : null);

/** One raw Argus company → our shape, or null when it has no id or name. */
export function companyFromArgus(raw: unknown): CrmCompany | null {
  const parsed = rawArgusCompanySchema.safeParse(raw);
  if (!parsed.success) return null;
  const r = parsed.data;
  const crmId = r.id ?? r._id ?? r.company_id;
  const name = r.name ?? r.company_name;
  if (!crmId || !name) return null;
  const kindWord = lower(r.relationship) ?? lower(r.type) ?? lower(r.segment);
  const statusWord = lower(r.status) ?? lower(r.lifecycle_stage) ?? lower(r.stage);
  const kind = (kindWord && ARGUS_KIND_MAP[kindWord]) ?? (statusWord && ARGUS_STATUS_MAP[statusWord] === "live" ? "customer" : "prospect");
  const status = (statusWord && ARGUS_STATUS_MAP[statusWord]) ?? "other";
  return crmCompanySchema.parse({
    crmId,
    name,
    kind,
    status,
    domain: normaliseDomain(r.website ?? r.domain ?? null),
    country: normaliseCountry(r.country_code ?? r.country ?? null),
    region: r.region ?? r.state ?? r.province ?? null,
    accountManager: r.account_manager ?? r.owner_name ?? r.owner ?? null,
  });
}

/** One raw Argus contact → our shape, or null when it has no id or name. */
export function contactFromArgus(raw: unknown): CrmContact | null {
  const parsed = rawArgusContactSchema.safeParse(raw);
  if (!parsed.success) return null;
  const r = parsed.data;
  const crmId = r.id ?? r._id ?? r.contact_id;
  const fullName = r.full_name ?? r.name ?? [r.first_name, r.last_name].filter(Boolean).join(" ").trim();
  if (!crmId || !fullName) return null;
  const email = lower(r.work_email ?? r.email);
  return crmContactSchema.parse({
    crmId,
    companyCrmId: r.company_id ?? r.account_id ?? r.organisation_id ?? null,
    fullName,
    email: email && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) ? email : null,
    title: r.job_title ?? r.title ?? r.role ?? null,
  });
}
