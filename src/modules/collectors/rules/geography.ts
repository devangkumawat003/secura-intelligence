import { COUNTRY_LANGUAGE, NATIVE_KEYWORDS, languageFor } from "./keywords";

/**
 * Geography for discovery runs (P10c): a continent or region name → the
 * ISO-3166 alpha-2 countries we search, each with its language and whether
 * we hold native keyword lists for it (else English queries, marked). A city
 * is turned into its country by the Ask parser (the model), never here.
 */
export const REGIONS: Record<string, readonly string[]> = {
  europe: [
    "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU", "IE", "IT", "LV", "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK", "SI", "ES", "SE",
    "NO", "IS", "CH", "GB", "RS", "BA", "ME", "MK", "AL", "UA", "MD", "TR",
  ],
  eu: ["AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU", "IE", "IT", "LV", "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK", "SI", "ES", "SE"],
  nordics: ["NO", "SE", "DK", "FI", "IS"],
  scandinavia: ["NO", "SE", "DK"],
  dach: ["DE", "AT", "CH"],
  benelux: ["BE", "NL", "LU"],
  iberia: ["ES", "PT"],
  baltics: ["EE", "LV", "LT"],
  balkans: ["RS", "BA", "ME", "MK", "AL", "HR", "SI", "BG", "RO"],
  "british isles": ["GB", "IE"],
  "north america": ["US", "CA"],
  oceania: ["AU", "NZ"],
  "latin america": ["BR", "MX", "AR", "CL", "CO", "PE"],
  "middle east": ["AE", "SA", "QA", "IL"],
};

/** TED covers the EU, EEA and a few others; the rest have no register tool yet. */
export const TED_COUNTRIES = new Set([...REGIONS.eu ?? [], "NO", "IS", "CH", "GB"]);

export const COUNTRY_NAMES: Record<string, string> = {
  AT: "Austria", BE: "Belgium", BG: "Bulgaria", HR: "Croatia", CY: "Cyprus", CZ: "Czechia", DK: "Denmark", EE: "Estonia", FI: "Finland", FR: "France", DE: "Germany", GR: "Greece", HU: "Hungary", IE: "Ireland", IT: "Italy", LV: "Latvia", LT: "Lithuania", LU: "Luxembourg", MT: "Malta", NL: "Netherlands", PL: "Poland", PT: "Portugal", RO: "Romania", SK: "Slovakia", SI: "Slovenia", ES: "Spain", SE: "Sweden",
  NO: "Norway", IS: "Iceland", CH: "Switzerland", GB: "United Kingdom", RS: "Serbia", BA: "Bosnia and Herzegovina", ME: "Montenegro", MK: "North Macedonia", AL: "Albania", UA: "Ukraine", MD: "Moldova", TR: "Türkiye",
  US: "United States", CA: "Canada", AU: "Australia", NZ: "New Zealand", BR: "Brazil", MX: "Mexico", AR: "Argentina", CL: "Chile", CO: "Colombia", PE: "Peru", AE: "United Arab Emirates", SA: "Saudi Arabia", QA: "Qatar", IL: "Israel", IN: "India", JP: "Japan", KR: "South Korea", SG: "Singapore", ZA: "South Africa",
};

export type CountryPlan = { country: string; name: string; language: string; nativeKeywords: boolean; tenderRegister: boolean };

export function regionCountries(name: string): string[] | null {
  const key = name.trim().toLowerCase();
  return REGIONS[key] ? [...(REGIONS[key] ?? [])] : null;
}

export const isCountryCode = (s: string) => /^[A-Z]{2}$/.test(s) && s in COUNTRY_NAMES;

/** The plan for a list of countries: language, whether native word lists exist, whether the register covers it. */
export function planCountries(codes: readonly string[]): CountryPlan[] {
  const seen = new Set<string>();
  const out: CountryPlan[] = [];
  for (const raw of codes) {
    const cc = raw.toUpperCase();
    if (!isCountryCode(cc) || seen.has(cc)) continue;
    seen.add(cc);
    const language = languageFor(cc, null);
    out.push({ country: cc, name: COUNTRY_NAMES[cc] ?? cc, language, nativeKeywords: cc in COUNTRY_LANGUAGE && language in NATIVE_KEYWORDS, tenderRegister: TED_COUNTRIES.has(cc) });
  }
  return out;
}

/** Splits a plan into runs of at most `perRun` countries, in the given order. */
export function batchCountries<T>(list: readonly T[], perRun: number): T[][] {
  const n = Math.max(1, Math.floor(perRun));
  const out: T[][] = [];
  for (let i = 0; i < list.length; i += n) out.push([...list.slice(i, i + n)]);
  return out;
}
