import { z } from "zod";
import { findDockWords, type RegisterFields, type TenderLifecycle } from "@/modules/tenders";
import { keywordsFor } from "./keywords";

/**
 * BOAMP (Bulletin officiel des annonces des marchés publics, France) through its open-data API on Opendatasoft
 * (dataset `boamp`, Explore API v2.1; no key, Licence Ouverte; checked live 18 Nov 2026). Asked for notices published
 * since the last sync whose subject (`objet`) has a French drone word, then each is checked again in code as a whole
 * word ("drone" also matched "Aubeterre-sur-Dronn" through the API's word search). One notice = one page in BOAMP's
 * own words (its fields and the description lines of the notice), plus its register record. Contact names, e-mails
 * and phone numbers in the notice are never copied. Pure.
 */
export const BOAMP_API_URL = "https://boamp-datadila.opendatasoft.com/api/explore/v2.1/catalog/datasets/boamp/records";

export const boampConfigSchema = z.object({
  apiUrl: z.url().default(BOAMP_API_URL),
  register: z.string().regex(/^[a-z0-9_]{2,40}$/).default("boamp"),
  /** Subject words; the French drone words by default. */
  words: z.array(z.string().min(2)).default(() => [...keywordsFor("fr").drone]),
  /** Notice families to leave out, e.g. ["JOUE"] when TED France runs too (those notices are also on TED). */
  skipFamilies: z.array(z.string()).default([]),
  /** Requests per sync (100 notices each). */
  maxRequests: z.number().int().min(1).max(100).default(20),
});
export type BoampConfig = z.infer<typeof boampConfigSchema>;

const str = z.string().nullish();
export const boampRecordSchema = z.looseObject({
  idweb: z.string(),
  objet: str,
  famille: str,
  famille_libelle: str,
  dateparution: str,
  datelimitereponse: str,
  nomacheteur: str,
  titulaire: z.array(z.string()).nullish(),
  nature: str,
  nature_libelle: str,
  procedure_libelle: str,
  descripteur_libelle: z.array(z.string()).nullish(),
  code_departement: z.array(z.string()).nullish(),
  url_avis: str,
  donnees: str,
});
export type BoampRecord = z.infer<typeof boampRecordSchema>;
export const boampPageSchema = z.looseObject({ total_count: z.number().int(), results: z.array(z.unknown()).default([]) });

const quoteOdsql = (s: string) => `"${s.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;

/** The API's `where`: published on or after `sinceDay`, and a subject word (the API's word search; code checks again). */
export function boampWhere(words: readonly string[], sinceDay: string): string {
  const any = words.map((w) => `search(objet, ${quoteOdsql(w)})`).join(" or ");
  return `dateparution >= date'${sinceDay}'${any ? ` and (${any})` : ""}`;
}

const escape = (w: string) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** A subject word as a whole word (case-insensitive; a short all-capitals acronym only as written). */
export function boampRelevant(r: BoampRecord, cfg: Pick<BoampConfig, "words" | "skipFamilies">): boolean {
  if (r.famille && cfg.skipFamilies.includes(r.famille)) return false;
  const text = [r.objet, ...boampDescriptions(r.donnees)].filter(Boolean).join("\n");
  return cfg.words.some((w) => new RegExp(`(?<![\\p{L}\\p{N}])${escape(w)}(?![\\p{L}\\p{N}])`, w.length <= 4 && w === w.toUpperCase() ? "u" : "iu").test(text));
}

export function boampLifecycle(nature: string | null | undefined): TenderLifecycle | null {
  switch ((nature ?? "").toUpperCase()) {
    case "PRE-INFORMATION":
      return "early";
    case "APPEL_OFFRE":
    case "QUALIFICATION":
      return "open";
    case "ATTRIBUTION":
    case "EX_ANTE_VOLONTAIRE":
      return "awarded";
    case "ANNULATION":
      return "cancelled";
    default:
      return null;
  }
}

/**
 * The description lines of the notice (`donnees`, the notice as JSON): every string under a key naming a title or a
 * description (`intitule`, `description`, `objet`, eForms `cbc:Name` / `cbc:Description`), each once, at most 6,000
 * characters in all. Contact fields are never read.
 */
export function boampDescriptions(donnees: string | null | undefined): string[] {
  if (!donnees) return [];
  let json: unknown;
  try {
    json = JSON.parse(donnees);
  } catch {
    return [];
  }
  const out: string[] = [];
  const seen = new Set<string>();
  let total = 0;
  const want = /^(?:intitule|description|objet|objetcomplet|cbc:name|cbc:description)$/i;
  const add = (s: string) => {
    const t = s.replace(/\s+/g, " ").trim();
    if (t.length < 3 || seen.has(t.toLowerCase()) || total > 6000) return;
    seen.add(t.toLowerCase());
    total += t.length;
    out.push(t);
  };
  const walk = (v: unknown, key: string | null) => {
    if (typeof v === "string") {
      if (key && want.test(key)) add(v);
    } else if (Array.isArray(v)) for (const x of v) walk(x, key);
    else if (v && typeof v === "object") {
      for (const [k, x] of Object.entries(v)) {
        // eForms text nodes: {"#text": "…"} under the field's key.
        if (k === "#text") walk(x, key);
        else walk(x, k);
      }
    }
  };
  walk(json, null);
  return out;
}

export type BoampPage = { url: string; title: string; publisher: string; publishDate: string | null; language: string; text: string; fields: RegisterFields };

const day = (v: string | null | undefined) => (v && /^\d{4}-\d{2}-\d{2}/.test(v) ? v.slice(0, 10) : null);

export function boampRecordToPage(r: BoampRecord): BoampPage | null {
  const buyer = r.nomacheteur?.trim();
  if (!buyer) return null;
  const title = r.objet?.trim() || `Avis ${r.idweb}`;
  const url = r.url_avis?.startsWith("https://") ? r.url_avis : `https://www.boamp.fr/pages/avis/?q=idweb:${encodeURIComponent(r.idweb)}`;
  const lifecycle = boampLifecycle(r.nature);
  const winners = (r.titulaire ?? []).map((t) => t.trim()).filter(Boolean);
  const descriptions = boampDescriptions(r.donnees).filter((d) => d.toLowerCase() !== title.toLowerCase());
  const lines = [
    `BOAMP ${r.nature_libelle ?? "avis"} ${r.idweb}`,
    `Objet : ${title}`,
    `Acheteur : ${buyer}`,
    r.code_departement?.length ? `Département : ${r.code_departement.join(", ")}` : null,
    day(r.dateparution) ? `Date de parution : ${day(r.dateparution)}` : null,
    r.datelimitereponse ? `Date limite de réponse : ${r.datelimitereponse}` : null,
    r.procedure_libelle ? `Procédure : ${r.procedure_libelle}` : null,
    r.famille_libelle ? `Famille : ${r.famille_libelle}` : null,
    winners.length ? `Titulaire : ${winners.join("; ")}` : null,
    r.descripteur_libelle?.length ? `Descripteurs : ${r.descripteur_libelle.join(", ")}` : null,
    "",
    ...descriptions,
    "",
    `Source : ${url}`,
  ].filter((l): l is string => l !== null);
  const text = lines.join("\n");
  return {
    url,
    title,
    publisher: "BOAMP",
    publishDate: day(r.dateparution),
    language: "fr",
    text,
    fields: {
      reference: r.idweb,
      noticeType: r.nature_libelle ?? r.nature ?? null,
      title,
      partyName: buyer,
      country: "FR",
      lifecycle,
      publishedOn: day(r.dateparution),
      deadlineAt: r.datelimitereponse ?? null,
      // The publication day is not the award day; the notice text carries the award date for the reader.
      awardedOn: null,
      contractEnd: null,
      amount: null,
      currency: null,
      cpvCodes: [],
      supplierNames: winners,
      dockWords: findDockWords(text),
    },
  };
}
