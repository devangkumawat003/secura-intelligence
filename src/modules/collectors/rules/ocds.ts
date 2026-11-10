/**
 * Open Contracting (OCDS) release packages: one generic adapter for every
 * portal that publishes the standard (UK Find a Tender first; others are a
 * register row in Settings, not code). Pure parts: which releases are about
 * drones, turning a release into a text page, and the register fields.
 * Shape checked live against Find a Tender on 1 Nov 2026.
 */
import { z } from "zod";
import { findDockWords, type RegisterFields, type TenderLifecycle } from "@/modules/tenders";

/** A register feed's `config` for the OCDS adapter. */
export const ocdsConfigSchema = z.object({
  /** The release-package endpoint, e.g. https://www.find-tender.service.gov.uk/api/1.0/ocdsReleasePackages */
  apiUrl: z.url(),
  /** Public notice address, `{id}` = the release id. */
  noticeUrl: z.string().includes("{id}"),
  /** Short register name stored on each record, e.g. find_a_tender. */
  register: z.string().regex(/^[a-z0-9_]{2,40}$/),
  cpv: z.array(z.string().regex(/^\d{8}$/)).default(["35613000"]),
  words: z.array(z.string().min(2)).default(["drone", "drones", "UAV", "UAVs", "UAS", "unmanned aerial", "RPAS", "drone in a box", "BVLOS"]),
  /** Page requests per run (each holds up to 100 releases; Find a Tender publishes ~500 a day, measured 1 Nov 2026). */
  maxRequests: z.number().int().min(1).max(200).default(100),
});

/**
 * How far back an OCDS run reads. Portals publish every notice, not only
 * drone ones, so a long first look-back would hit the request cap partway and
 * leave a gap; 14 days fits the cap on a busy national portal.
 */
export const OCDS_MAX_LOOKBACK_DAYS = 14;
export type OcdsConfig = z.infer<typeof ocdsConfigSchema>;

export const FIND_A_TENDER_CONFIG: z.input<typeof ocdsConfigSchema> = {
  apiUrl: "https://www.find-tender.service.gov.uk/api/1.0/ocdsReleasePackages",
  noticeUrl: "https://www.find-tender.service.gov.uk/Notice/{id}",
  register: "find_a_tender",
};

// Portals leave many fields null (Find a Tender: lot descriptions on 56 of 100
// releases, 1 Nov 2026), so every optional field accepts null.
const str = z.string().nullish();
const list = <T extends z.ZodType>(t: T) => z.array(t).nullish();
const party = z.looseObject({ name: str, roles: list(z.string()), address: z.looseObject({ countryName: str, country: str }).nullish() });
const classification = z.looseObject({ scheme: str, id: str });
const value = z.looseObject({ amount: z.number().nullish(), currency: str }).nullish();
const period = z.looseObject({ startDate: str, endDate: str }).nullish();
const item = z.looseObject({ classification: classification.nullish(), additionalClassifications: list(classification), deliveryAddresses: list(z.looseObject({ country: str })) });

export const ocdsReleaseSchema = z.looseObject({
  id: z.string(),
  ocid: str,
  date: str,
  tag: z.array(z.string()).nullish().transform((v) => v ?? []),
  buyer: z.looseObject({ name: str }).nullish(),
  parties: list(party).transform((v) => v ?? []),
  tender: z
    .looseObject({
      id: str,
      title: str,
      description: str,
      status: str,
      value,
      tenderPeriod: period,
      classification: classification.nullish(),
      items: list(item),
      lots: list(z.looseObject({ title: str, description: str })),
    })
    .nullish(),
  awards: list(
    z.looseObject({
      title: str,
      description: str,
      date: str,
      value,
      suppliers: list(z.looseObject({ name: str })),
      items: list(item),
      contractPeriod: period,
    }),
  ).transform((v) => v ?? []),
});
export type OcdsRelease = z.infer<typeof ocdsReleaseSchema>;
export const ocdsPackageSchema = z.looseObject({ releases: z.array(z.unknown()).default([]), links: z.looseObject({ next: z.string().optional() }).optional() });

const day = (v: string | undefined | null): string | null => (v && /^\d{4}-\d{2}-\d{2}/.test(v) ? v.slice(0, 10) : null);

function cpvCodes(r: OcdsRelease): string[] {
  const out = new Set<string>();
  const add = (c: z.infer<typeof classification> | null | undefined) => {
    if (c?.id && (c.scheme ?? "CPV").toUpperCase() === "CPV") out.add(c.id);
  };
  add(r.tender?.classification);
  for (const it of [...(r.tender?.items ?? []), ...r.awards.flatMap((a) => a.items ?? [])]) {
    add(it.classification);
    for (const c of it.additionalClassifications ?? []) add(c);
  }
  return [...out];
}

function texts(r: OcdsRelease): string {
  return [r.tender?.title, r.tender?.description, ...(r.tender?.lots ?? []).flatMap((l) => [l.title, l.description]), ...r.awards.flatMap((a) => [a.title, a.description])]
    .filter(Boolean)
    .join("\n");
}

const escape = (w: string) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** About drones: a UAV CPV code, or one of the words as a whole word (case-insensitive except short acronyms). */
export function ocdsRelevant(r: OcdsRelease, cfg: Pick<OcdsConfig, "cpv" | "words">): boolean {
  if (cpvCodes(r).some((c) => cfg.cpv.includes(c))) return true;
  const text = texts(r);
  return cfg.words.some((w) => new RegExp(`\\b${escape(w)}\\b`, w.length <= 4 && w === w.toUpperCase() ? "" : "i").test(text));
}

export function ocdsLifecycle(r: OcdsRelease): TenderLifecycle | null {
  const tags = r.tag.map((t) => t.toLowerCase());
  if (tags.includes("tendercancellation") || r.tender?.status === "cancelled") return "cancelled";
  if (tags.some((t) => t.startsWith("award") || t.startsWith("contract"))) return "awarded";
  if (tags.some((t) => t.startsWith("tender"))) return r.tender?.status === "complete" || r.tender?.status === "unsuccessful" ? "closed" : "open";
  if (tags.some((t) => t.startsWith("planning"))) return "early";
  return null;
}

export type OcdsPage = { url: string; title: string; publisher: string; publishDate: string | null; language: string; text: string; fields: RegisterFields | null };

/** The release as a readable page plus its register fields (null when it names no buyer). */
export function ocdsReleaseToPage(raw: unknown, cfg: Pick<OcdsConfig, "noticeUrl">, publisher: string): OcdsPage | null {
  const parsed = ocdsReleaseSchema.safeParse(raw);
  if (!parsed.success) return null;
  const r = parsed.data;
  const buyerParty = r.parties.find((p) => p.roles?.includes("buyer"));
  const buyer = r.buyer?.name ?? buyerParty?.name ?? null;
  const country = buyerParty?.address?.country ?? r.tender?.items?.[0]?.deliveryAddresses?.[0]?.country ?? null;
  const title = r.tender?.title ?? r.awards[0]?.title ?? `Notice ${r.id}`;
  const url = cfg.noticeUrl.replace("{id}", encodeURIComponent(r.id));
  const lifecycle = ocdsLifecycle(r);
  const suppliers = [...new Set(r.awards.flatMap((a) => (a.suppliers ?? []).map((s) => s.name?.trim() ?? "")).filter(Boolean))];
  const award = r.awards.find((a) => typeof a.value?.amount === "number") ?? r.awards[0];
  const val = lifecycle === "awarded" && typeof award?.value?.amount === "number" ? award.value : r.tender?.value;
  const amount = typeof val?.amount === "number" && val.amount >= 0 ? val.amount : null;
  const deadline = r.tender?.tenderPeriod?.endDate ?? null;
  const contractEnd = day(r.awards.map((a) => a.contractPeriod?.endDate).find(Boolean));
  const cpv = cpvCodes(r);
  const lines = [
    `${publisher} notice ${r.id}${r.tag.length ? ` (${r.tag.join(", ")})` : ""}`,
    `Title: ${title}`,
    buyer ? `Buyer: ${buyer}${country ? ` (${country})` : ""}` : null,
    day(r.date) ? `Published: ${day(r.date)}` : null,
    deadline ? `Deadline for tenders: ${day(deadline)}` : null,
    amount !== null ? `${lifecycle === "awarded" ? "Awarded value" : "Estimated value"}: ${amount} ${val?.currency ?? ""}`.trim() : null,
    suppliers.length ? `Awarded to: ${suppliers.join("; ")}` : null,
    contractEnd ? `Contract ends: ${contractEnd}` : null,
    cpv.length ? `CPV: ${cpv.join(", ")}` : null,
    "",
    r.tender?.description ? `Description: ${r.tender.description}` : null,
    ...(r.tender?.lots ?? []).map((l) => (l.title || l.description ? `Lot: ${[l.title, l.description].filter(Boolean).join(" — ")}` : null)),
    ...r.awards.map((a) => (a.title || a.description ? `Award: ${[a.title, a.description].filter(Boolean).join(" — ")}` : null)),
    "",
    `Source: ${url}`,
  ].filter((l): l is string => l !== null);
  const text = lines.join("\n");
  const fields: RegisterFields | null = buyer
    ? {
        reference: r.id,
        noticeType: r.tag.join(",") || null,
        title,
        partyName: buyer,
        country: country && /^[A-Z]{2}$/.test(country) ? country : null,
        lifecycle,
        publishedOn: day(r.date),
        deadlineAt: deadline,
        awardedOn: lifecycle === "awarded" ? day(award?.date) : null,
        contractEnd,
        amount,
        currency: val?.currency?.toUpperCase() ?? null,
        cpvCodes: cpv,
        supplierNames: suppliers,
        dockWords: findDockWords(text),
      }
    : null;
  return { url, title, publisher, publishDate: day(r.date), language: "en", text, fields };
}
