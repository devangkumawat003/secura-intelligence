import { z } from "zod";

/**
 * DJI FlightHub "Case Planet" (owner, 18 Nov 2026): DJI's public map of its dock case studies, one static page with
 * the cases embedded as JSON (`<script id="json-cases">`: the international list, Chinese text; `<script id="json-v10">`:
 * the English text per case in `i18n`, the industries, and the `domestic` China list). Each international case becomes
 * one page in DJI's own English words (title, meta line, summary), saved at the page address plus `&case=<case id>`,
 * so a case whose words change is saved again as a new version and an unchanged one is recognised as known. China
 * cases (the `domestic` list, and international entries whose country is 中国 other than Hong Kong) are counted, never
 * saved (out of scope). Pure; shape checked live 18 Nov 2026 (38 international cases, 14 domestic).
 */
export const CASE_PLANET_URL = "https://fh.dji.com/user-manual/promo-toolkit/case-planet/index.html?lang=en";

export const isCasePlanetUrl = (url: string | null | undefined) => !!url && /^https:\/\/fh\.dji\.com\/user-manual\/promo-toolkit\/case-planet\//.test(url);

const intlCase = z.looseObject({ country: z.string().nullish(), title: z.string(), meta: z.string().nullish(), summary: z.string().nullish(), videoId: z.string().nullish() });
const aux = z.looseObject({
  domestic: z.array(z.unknown()).default([]),
  i18n: z.record(z.string(), z.looseObject({ title_en: z.string().nullish(), meta_en: z.string().nullish(), summary_en: z.string().nullish() })).default({}),
  industry: z.record(z.string(), z.looseObject({ industry_en: z.array(z.string()).nullish() })).default({}),
});

export type CasePlanetCase = { key: string; id: string; title: string; meta: string; summary: string; industries: string[]; countryCodes: string[]; video: string | null; china: boolean };
export type CasePlanetPage = { url: string; title: string; publisher: string; publishDate: string | null; language: string; text: string };

function scriptById(html: string, id: string): string | null {
  const open = new RegExp(`<script[^>]*\\bid="${id}"[^>]*>`, "i").exec(html);
  if (!open) return null;
  const start = open.index + open[0].length;
  const end = html.indexOf("</script>", start);
  return end > start ? html.slice(start, end).trim() : null;
}

const slug = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);

/** The case-material records `{"id":"case-…","title":"<Chinese title>",…,"countryCodes":[…]}`: Chinese title → id and countries. */
function caseIds(html: string): Map<string, { id: string; codes: string[] }> {
  const out = new Map<string, { id: string; codes: string[] }>();
  for (const m of html.matchAll(/\{"id":"(case-[a-z0-9-]+)","title":"((?:[^"\\]|\\.)*)"/g)) {
    let key: string;
    try {
      key = JSON.parse(`"${m[2] ?? ""}"`) as string;
    } catch {
      continue;
    }
    const after = html.slice((m.index ?? 0) + m[0].length, (m.index ?? 0) + m[0].length + 400);
    const cc = /"countryCodes":\[([^\]]*)\]/.exec(after)?.[1] ?? "";
    if (!out.has(key)) out.set(key, { id: m[1] ?? "", codes: [...cc.matchAll(/"([A-Z]{2})"/g)].map((x) => x[1] ?? "") });
  }
  return out;
}

/** The cases, or an error naming what moved (the run then fails instead of saving nothing quietly). */
export function parseCasePlanet(html: string): { cases: CasePlanetCase[]; chinaCount: number } | { error: string } {
  const casesJson = scriptById(html, "json-cases");
  const auxJson = scriptById(html, "json-v10");
  if (!casesJson || !auxJson) return { error: "the page no longer holds the case lists (json-cases / json-v10)" };
  let intlRaw: unknown;
  let auxRaw: unknown;
  try {
    intlRaw = JSON.parse(casesJson);
    auxRaw = JSON.parse(auxJson);
  } catch {
    return { error: "the case lists are not valid JSON" };
  }
  const intl = z.array(intlCase).safeParse(intlRaw);
  const a = aux.safeParse(auxRaw);
  if (!intl.success || !a.success) return { error: "the case lists changed shape" };
  const ids = caseIds(html);
  const cases = intl.data.map((c): CasePlanetCase => {
    const en = a.data.i18n[c.title] ?? {};
    const title = en.title_en?.trim() || c.title;
    const found = ids.get(c.title);
    return {
      key: c.title,
      id: found?.id || `case-${slug(title)}`,
      title,
      meta: en.meta_en?.trim() || c.meta?.trim() || "",
      summary: en.summary_en?.trim() || c.summary?.trim() || "",
      industries: a.data.industry[c.title]?.industry_en ?? [],
      countryCodes: found?.codes ?? [],
      video: c.videoId ? `https://www.youtube.com/watch?v=${c.videoId}` : null,
      china: c.country === "中国" && !/Hong Kong/i.test(title),
    };
  });
  return { cases, chinaCount: a.data.domestic.length + cases.filter((c) => c.china).length };
}

/** One case as a page: DJI's own English title, meta line and summary; the address names the case. */
export function casePlanetPage(c: CasePlanetCase, pageUrl: string = CASE_PLANET_URL): CasePlanetPage {
  const u = new URL(pageUrl);
  u.searchParams.set("case", c.id);
  const lines = [
    c.title,
    c.meta ? `${c.meta}` : null,
    c.countryCodes.length ? `Country: ${c.countryCodes.join(", ")}` : null,
    c.industries.length ? `Industry: ${c.industries.join(", ")}` : null,
    c.video ? `Video: ${c.video}` : null,
    "",
    c.summary,
    "",
    `Source: DJI FlightHub Case Planet (${pageUrl})`,
  ].filter((l): l is string => l !== null);
  return { url: u.toString(), title: `${c.title} (DJI FlightHub Case Planet)`, publisher: "DJI", publishDate: null, language: "en", text: lines.join("\n").trim() };
}
