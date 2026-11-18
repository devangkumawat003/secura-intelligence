/**
 * EU and EEA member countries (NFR-5: no EU outreach before GDPR legal sign-off).
 * SQL twin: public.is_eu_eea() in 20261110183900_s_local_39_outreach.sql (parity test in tests/db).
 */
export const EU_EEA_COUNTRIES = [
  "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU", "IE", "IT", "LV", "LT", "LU",
  "MT", "NL", "PL", "PT", "RO", "SK", "SI", "ES", "SE",
  // EEA, not EU
  "IS", "LI", "NO",
] as const;

const EEA_ONLY = new Set(["IS", "LI", "NO"]);
const ALL = new Set<string>(EU_EEA_COUNTRIES);

export function isEuEea(country: string | null | undefined): boolean {
  return !!country && ALL.has(country.toUpperCase());
}

/** "in the EEA" for Norway, Iceland, Liechtenstein; "in the EU" for the rest. */
export function euEeaWord(country: string): "EU" | "EEA" {
  return EEA_ONLY.has(country.toUpperCase()) ? "EEA" : "EU";
}
