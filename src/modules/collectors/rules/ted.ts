/**
 * TED (Tenders Electronic Daily, EU) v3 search (lane 1, no key). Pure parts:
 * the request body and turning a notice into a text page with the notice's
 * own HTML address, so it is saved exactly like a web page and deduped by
 * URL + content. Field names as the API returns them (tested 31 Oct 2026).
 */
import { z } from "zod";
import { findDockWords, type RegisterFields, type RegisterRecordInput, type TenderLifecycle } from "@/modules/tenders";

export const TED_SEARCH_URL = "https://api.ted.europa.eu/v3/notices/search";

/** ISO 3166-1 alpha-2 → TED's alpha-3 buyer-country codes (the ones we watch). */
export const TED_COUNTRY: Record<string, string> = {
  AT: "AUT", BE: "BEL", BG: "BGR", HR: "HRV", CY: "CYP", CZ: "CZE", DK: "DNK", EE: "EST", FI: "FIN", FR: "FRA", DE: "DEU", GR: "GRC", HU: "HUN", IE: "IRL", IT: "ITA",
  LV: "LVA", LT: "LTU", LU: "LUX", MT: "MLT", NL: "NLD", PL: "POL", PT: "PRT", RO: "ROU", SK: "SVK", SI: "SVN", ES: "ESP", SE: "SWE", NO: "NOR", IS: "ISL", CH: "CHE", GB: "GBR",
};

export const TED_FIELDS = [
  "publication-number", "notice-type", "notice-title", "title-proc", "buyer-name", "buyer-country", "buyer-city", "publication-date",
  "description-lot", "description-proc", "classification-cpv", "contract-nature", "deadline-receipt-tender-date-lot", "estimated-value-proc", "estimated-value-cur-proc", "links",
  // Award notices (P9c, checked live 1 Nov 2026): the winners, the awarded value and the contract date.
  "organisation-name-tenderer", "result-value-notice", "result-value-cur-notice", "contract-conclusion-date",
] as const;

/**
 * Drone words for TED's full-text field, matched EXACTLY (`FT=`): the fuzzy
 * operator `FT~` turned "UAS" into Avinor AS and "dron" into half of Norway
 * (tested 1 Nov 2026: 49 of 50 notices were noise). The CPV code for unmanned
 * aerial vehicles (35613000) is searched alongside.
 */
export const TED_WORDS = [
  "drone", "drones", "droner", "drönare", "drohne", "drohnen", "dron", "UAV", "unmanned aerial",
  // Phase 4 item 4 (19 Nov 2026): the words TED notices use that the first list missed, each from our native lists
  // (rules/keywords.ts): UAS / RPAS (en, nl, es, pt, fi), Italian SAPR and "aeromobili a pilotaggio remoto",
  // Polish bezzałogowy / bezzałogowe / bezzałogowych and BSP's spelled form, and the inflected drone words of the
  // languages TED publishes in. Exact match (`FT=`), so "UAS" no longer finds "Avinor AS". Italian "APR" is left out:
  // TED's full text ignores case, and "APR" found 196 Hungarian notices dated "ápr." (April) in one year (checked live,
  // 19 Nov 2026); Italian drone notices also write "pilotaggio remoto", which is searched.
  "UAS", "RPAS", "SAPR", "aeromobili a pilotaggio remoto", "pilotaggio remoto",
  "bezzałogowy", "bezzałogowe", "bezzałogowych", "bezzałogowego", "drony", "dronów",
  "droni", "drona", "drón", "drónok", "drooni", "droonit", "droon", "droonid", "dronas", "dronai", "drons", "dronu", "dronă",
  "dronovi", "bespilotna letjelica", "bezpilotní", "bezpilotné", "unmanned aircraft", "uncrewed aircraft", "aéronef sans pilote", "no tripulado",
  // Dock words: a notice for a drone-in-a-box or a DJI Dock may never say "drone" in its own language.
  "drone-in-a-box", "drone in a box", "DJI Dock", "drone dock", "drone station", "dronestation", "Drohnenstation", "dronestasjon",
] as const;
export const TED_CPV_UAV = "35613000";

export function tedSearchBody(input: { country: string | null; sinceYyyymmdd: string; words?: readonly string[]; limit?: number; page?: number }) {
  const words = [`classification-cpv=${TED_CPV_UAV}`, ...[...new Set(input.words ?? TED_WORDS)].map((w) => `FT="${w.replace(/"/g, "")}"`)].join(" OR ");
  const c = input.country ? TED_COUNTRY[input.country.toUpperCase()] : null;
  const query = [`(${words})`, c ? `buyer-country=${c}` : null, `publication-date>=${input.sinceYyyymmdd}`].filter(Boolean).join(" AND ");
  return { query, fields: [...TED_FIELDS], limit: input.limit ?? 50, page: input.page ?? 1, scope: "ALL" as const };
}

const multilingual = z.record(z.string(), z.union([z.string(), z.array(z.string())])).optional();
export const tedNoticeSchema = z.looseObject({
  "publication-number": z.string(),
  "notice-type": z.string().optional(),
  "notice-title": multilingual,
  "title-proc": multilingual,
  "buyer-name": multilingual,
  "buyer-country": z.array(z.string()).optional(),
  "buyer-city": multilingual,
  "publication-date": z.string().optional(),
  "description-lot": multilingual,
  "description-proc": multilingual,
  "classification-cpv": z.array(z.string()).optional(),
  "contract-nature": z.array(z.string()).optional(),
  "deadline-receipt-tender-date-lot": z.union([z.string(), z.array(z.string())]).optional(),
  "estimated-value-proc": z.union([z.string(), z.number()]).optional(),
  "estimated-value-cur-proc": z.string().optional(),
  links: z.looseObject({ html: z.record(z.string(), z.string()).optional() }).optional(),
  "organisation-name-tenderer": multilingual,
  "result-value-notice": z.union([z.string(), z.number()]).optional(),
  "result-value-cur-notice": z.string().optional(),
  "contract-conclusion-date": z.union([z.string(), z.array(z.string())]).optional(),
});
export type TedNotice = z.infer<typeof tedNoticeSchema>;
export const tedResponseSchema = z.looseObject({ totalNoticeCount: z.number().optional(), notices: z.array(z.unknown()).default([]) });

const LANG_PREF = ["ENG", "eng", "FRA", "fra", "DEU", "deu", "NOR", "nor"] as const;
/** The language key `pick` would use (ISO 639-3 as TED gives it). */
function pickKey(m: Record<string, string | string[]> | undefined, preferred: readonly string[] = LANG_PREF): string | null {
  if (!m) return null;
  return preferred.find((k) => m[k] !== undefined) ?? Object.keys(m)[0] ?? null;
}

function pick(m: Record<string, string | string[]> | undefined, preferred: readonly string[] = LANG_PREF): string | null {
  if (!m) return null;
  const key = preferred.find((k) => m[k] !== undefined) ?? Object.keys(m)[0];
  if (!key) return null;
  const v = m[key];
  const s = Array.isArray(v) ? v.join("\n") : v;
  return s?.trim() || null;
}

export type NoticePage = {
  url: string;
  title: string;
  publisher: string;
  publishDate: string | null;
  language: string | null;
  text: string;
  buyer: string | null;
  buyerCountry: string | null;
  /** The register's own fields, recorded next to the saved page (S-local-20). Null when the notice names no buyer. */
  record: RegisterRecordInput | null;
};

/** TED alpha-3 buyer country → ISO-2. */
const ISO2_FROM_TED: Record<string, string> = Object.fromEntries(Object.entries(TED_COUNTRY).map(([iso2, a3]) => [a3, iso2]));

/** eForms notice types: prior information = early, contract notice = open, award / ex-ante = awarded; corrections say nothing. */
export function tedLifecycle(noticeType: string | null | undefined): TenderLifecycle | null {
  const t = (noticeType ?? "").toLowerCase();
  if (t.startsWith("pin")) return "early";
  if (t.startsWith("cn") || t === "subco" || t.startsWith("qu")) return "open";
  if (t.startsWith("can") || t === "veat") return "awarded";
  return null;
}

const first = (v: string | string[] | undefined): string | null => (Array.isArray(v) ? (v[0] ?? null) : (v ?? null));
const day = (v: string | null): string | null => (v && /^\d{4}-\d{2}-\d{2}/.test(v) ? v.slice(0, 10) : null);

/** A TED deadline is "2026-07-06+03:00" (a day with an offset) or a full timestamp; a day means the end of that day. */
export function tedDeadline(v: string | null): string | null {
  if (!v) return null;
  const m = /^(\d{4}-\d{2}-\d{2})(T[\d:.]+)?(Z|[+-]\d{2}:\d{2})?$/.exec(v.trim());
  if (!m) return null;
  return `${m[1]}${m[2] ?? "T23:59:00"}${m[3] ?? "Z"}`;
}

function amount(v: string | number | undefined): number | null {
  if (v === undefined) return null;
  const n = typeof v === "number" ? v : Number(String(v).replace(/[^\d.]/g, ""));
  return Number.isFinite(n) && n >= 0 ? n : null;
}

function all(m: Record<string, string | string[]> | undefined): string[] {
  if (!m) return [];
  const key = LANG_PREF.find((k) => m[k] !== undefined) ?? Object.keys(m)[0];
  const v = key ? m[key] : undefined;
  return [...new Set((Array.isArray(v) ? v : v ? [v] : []).map((s) => s.trim()).filter(Boolean))];
}

/** The notice as a readable page: title, buyer, dates, value, CPV codes, descriptions; address = its English HTML page. */
export function tedNoticeToPage(raw: unknown): NoticePage | null {
  const parsed = tedNoticeSchema.safeParse(raw);
  if (!parsed.success) return null;
  const n = parsed.data;
  const num = n["publication-number"];
  const url = n.links?.html?.ENG ?? n.links?.html?.eng ?? `https://ted.europa.eu/en/notice/-/detail/${num}`;
  const title = pick(n["title-proc"]) ?? pick(n["notice-title"]) ?? `TED notice ${num}`;
  const buyer = pick(n["buyer-name"]);
  const buyerCountry = n["buyer-country"]?.[0] ?? null;
  const date = (n["publication-date"] ?? "").slice(0, 10) || null;
  const deadlineRaw = n["deadline-receipt-tender-date-lot"];
  const deadline = Array.isArray(deadlineRaw) ? deadlineRaw[0] : deadlineRaw;
  const value = n["estimated-value-proc"] !== undefined ? `${n["estimated-value-proc"]} ${n["estimated-value-cur-proc"] ?? ""}`.trim() : null;
  const winners = all(n["organisation-name-tenderer"]);
  const awarded = n["result-value-notice"] !== undefined ? `${n["result-value-notice"]} ${n["result-value-cur-notice"] ?? ""}`.trim() : null;
  const concluded = day(first(n["contract-conclusion-date"]));
  const lines = [
    `TED notice ${num}${n["notice-type"] ? ` (${n["notice-type"]})` : ""}`,
    `Title: ${title}`,
    buyer ? `Buyer: ${buyer}${buyerCountry ? ` (${buyerCountry})` : ""}${pick(n["buyer-city"]) ? `, ${pick(n["buyer-city"])}` : ""}` : null,
    date ? `Published: ${date}` : null,
    deadline ? `Deadline for tenders: ${String(deadline).slice(0, 10)}` : null,
    value ? `Estimated value: ${value}` : null,
    winners.length ? `Awarded to: ${winners.join("; ")}` : null,
    awarded ? `Awarded value: ${awarded}` : null,
    concluded ? `Contract concluded: ${concluded}` : null,
    n["contract-nature"]?.length ? `Contract nature: ${[...new Set(n["contract-nature"])].join(", ")}` : null,
    n["classification-cpv"]?.length ? `CPV: ${[...new Set(n["classification-cpv"])].join(", ")}` : null,
    "",
    pick(n["description-proc"]) ? `Procedure: ${pick(n["description-proc"])}` : null,
    pick(n["description-lot"]) ? `Lot: ${pick(n["description-lot"])}` : null,
    "",
    `Source: ${url}`,
  ].filter((l): l is string => l !== null);
  const text = lines.join("\n");
  const lifecycle = tedLifecycle(n["notice-type"]);
  const fields: RegisterFields | null = buyer
    ? {
        reference: num,
        noticeType: n["notice-type"] ?? null,
        title,
        // A joint procurement lists several buyers; the first is the party, the rest stay in the page text.
        partyName: all(n["buyer-name"])[0] ?? buyer,
        country: buyerCountry ? (ISO2_FROM_TED[buyerCountry] ?? null) : null,
        lifecycle,
        publishedOn: day(date),
        deadlineAt: tedDeadline(first(deadlineRaw)),
        awardedOn: lifecycle === "awarded" ? concluded : null,
        contractEnd: null,
        amount: lifecycle === "awarded" ? (amount(n["result-value-notice"]) ?? amount(n["estimated-value-proc"])) : amount(n["estimated-value-proc"]),
        currency: (lifecycle === "awarded" && n["result-value-cur-notice"] ? n["result-value-cur-notice"] : n["estimated-value-cur-proc"])?.toUpperCase() ?? null,
        cpvCodes: [...new Set(n["classification-cpv"] ?? [])],
        supplierNames: winners,
        dockWords: findDockWords(text),
      }
    : null;
  return { url, title, publisher: "TED (Tenders Electronic Daily)", publishDate: date, language: tedLanguage(pickKey(n["description-proc"]) ?? pickKey(n["title-proc"]) ?? pickKey(n["notice-title"])), text, buyer, buyerCountry, record: fields ? { kind: "tender", register: "ted", fields, titleLanguage: pickKey(n["title-proc"]) ?? pickKey(n["notice-title"]) } : null };
}

/** TED's ISO 639-3 language keys → the two-letter codes our word lists use (word sort v2 reads the page's language). */
const TED_LANG: Record<string, string> = {
  eng: "en", fra: "fr", deu: "de", nld: "nl", ita: "it", spa: "es", por: "pt", pol: "pl", ces: "cs", slk: "sk", slv: "sl", hun: "hu", hrv: "hr",
  ron: "ro", bul: "bg", ell: "el", fin: "fi", swe: "sv", dan: "da", est: "et", lav: "lv", lit: "lt", mlt: "mt", gle: "ga", nor: "no", isl: "is",
};
export function tedLanguage(key: string | null): string | null {
  return key ? (TED_LANG[key.toLowerCase()] ?? null) : null;
}

/** Up to this many result pages per search (TED v3 page mode). The runner still stops saving at the feed's page budget. */
export const TED_MAX_PAGES = 20;
export const TED_PAGE_SIZE = 100;

/** YYYYMMDD for "since N days ago". */
export function sinceDate(daysAgo: number, now = new Date()): string {
  const d = new Date(now.getTime() - daysAgo * 86_400_000);
  return d.toISOString().slice(0, 10).replace(/-/g, "");
}
