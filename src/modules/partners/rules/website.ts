import type { PartnerType } from "./vocab";

/**
 * Parse the partner directory of the saved page https://secura.flytbase.com/partners (S-local-58), as the app saves
 * it (cleaned text, one block per line). The directory reads, per country:
 *   <Country>
 *   Selected<N> partner(s) · <Region>        ("Selected2 partners" when the location is not listed)
 *   <Role words>                             e.g. "Reseller + Solution provider", "BVLOS advisory", "Partner"
 *   <Partner name>                           sometimes repeated on the next line (logo text)
 * and ends with "That’s all N partners." Every name and role is the page's own words, so the quote check holds.
 */
export type WebsitePartner = {
  name: string;
  roleWords: string;
  type: PartnerType;
  /** The country heading as written ("United Kingdom"), null for "Location not listed". */
  country: string | null;
  countryCode: string | null;
  region: string | null;
  /** Further countries the same partner is listed under (e.g. Droneland: Netherlands and Belgium). */
  alsoIn: string[];
};

export type WebsiteParse = { partners: WebsitePartner[]; total: number | null; unparsed: string[] };

const ROLE = /^(Reseller|System integrator|Master distributor|BVLOS advisory|Partner|Solution provider)( \+ [A-Za-z ]+)?$/;
const SELECTED = /^Selected\s*(\d+) partners?(?:\s*·\s*(.+))?$/;
const END = /^That[’']s all (\d+) partners/;

/** The first role word decides the type; "Solution provider", "Partner" and "BVLOS advisory" are other. */
export function partnerTypeFromRole(roleWords: string): PartnerType {
  const first = roleWords.split("+")[0]?.trim().toLowerCase() ?? "";
  if (first === "reseller") return "reseller";
  if (first === "system integrator") return "integrator";
  if (first === "master distributor") return "distributor";
  return "other";
}

let byName: Map<string, string> | null = null;
/** "United Kingdom" → "GB", from the English country names (the same names countryName() shows). */
export function countryCodeFor(name: string): string | null {
  if (!byName) {
    byName = new Map();
    const names = new Intl.DisplayNames(["en"], { type: "region" });
    for (let a = 65; a <= 90; a++)
      for (let b = 65; b <= 90; b++) {
        const code = String.fromCharCode(a, b);
        const n = names.of(code);
        // The first code wins: "UK" and "EU" are reserved aliases that come after "GB" and the real codes.
        if (n && n !== code && !byName.has(n.toLowerCase())) byName.set(n.toLowerCase(), code);
      }
  }
  return byName.get(name.trim().toLowerCase()) ?? null;
}

export function parseWebsitePartners(text: string): WebsiteParse {
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const start = lines.findIndex((l) => l === "Partner directory");
  const out = new Map<string, WebsitePartner>();
  const unparsed: string[] = [];
  let total: number | null = null;
  let country: string | null = null;
  let region: string | null = null;
  for (let i = start + 1; i < lines.length; i++) {
    const line = lines[i] ?? "";
    const end = END.exec(line);
    if (end) {
      total = Number(end[1]);
      break;
    }
    const sel = SELECTED.exec(lines[i + 1] ?? "");
    if (sel && !ROLE.test(line)) {
      country = line === "Location not listed" ? null : line;
      region = sel[2]?.trim() ?? null;
      i++;
      continue;
    }
    if (ROLE.test(line) && lines[i + 1] && !ROLE.test(lines[i + 1] ?? "")) {
      const name = lines[i + 1] ?? "";
      i++;
      if (lines[i + 1] === name) i++; // the logo text repeats the name
      const key = name.toLowerCase();
      const seen = out.get(key);
      if (seen) {
        if (country && seen.country !== country && !seen.alsoIn.includes(country)) seen.alsoIn.push(country);
        continue;
      }
      out.set(key, { name, roleWords: line, type: partnerTypeFromRole(line), country, countryCode: country ? countryCodeFor(country) : null, region, alsoIn: [] });
      continue;
    }
    unparsed.push(line);
  }
  return { partners: [...out.values()], total, unparsed };
}

/**
 * The integrations list of https://secura.flytbase.com/integrations (owner, 18 Nov 2026). The page's own cleaned text drops
 * it; it is in the logo strip's hover labels (`<span class="nv-it-tip">Milestone · Live streaming</span>`), which are
 * saved as pasted text with the page address, one label per line. Every label is a technology partner; the category is
 * the page's words after " · ". A name listed more than once (the strip repeats) counts once.
 */
export type IntegrationPartner = { name: string; category: string; label: string; times: number; otherCategories: string[] };

const TIP = /<span class="nv-it-tip"[^>]*>([\s\S]*?)<\/span>/g;
const LABEL = /^(.+?) · (.+)$/;

/** The hover labels in page order, entities decoded, markup and blank labels dropped. */
export function integrationLabelsFromHtml(html: string): string[] {
  return [...html.matchAll(TIP)].map((m) => decodeEntities((m[1] ?? "").replace(/<[^>]+>/g, "")).replace(/\s+/g, " ").trim()).filter(Boolean);
}

export function decodeEntities(s: string): string {
  const named: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (all, e: string) => {
    if (e[0] === "#") {
      const n = e[1]?.toLowerCase() === "x" ? parseInt(e.slice(2), 16) : Number(e.slice(1));
      return Number.isFinite(n) ? String.fromCodePoint(n) : all;
    }
    return named[e.toLowerCase()] ?? all;
  });
}

export function parseIntegrationLabels(text: string): { partners: IntegrationPartner[]; unparsed: string[] } {
  const out = new Map<string, IntegrationPartner>();
  const unparsed: string[] = [];
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line.includes(" · ")) { if (line) unparsed.push(line); continue; }
    const m = LABEL.exec(line);
    const name = m?.[1]?.trim();
    const category = m?.[2]?.trim();
    if (!name || !category) { unparsed.push(line); continue; }
    const seen = out.get(name.toLowerCase());
    if (seen) {
      seen.times++;
      if (category !== seen.category && !seen.otherCategories.includes(category)) seen.otherCategories.push(category);
      continue;
    }
    out.set(name.toLowerCase(), { name, category, label: line, times: 1, otherCategories: [] });
  }
  return { partners: [...out.values()], unparsed };
}
