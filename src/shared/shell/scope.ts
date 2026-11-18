import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { createClient } from "@/shared/supabase/server";

/**
 * The Scope menu ("Showing All countries / <country>"): a cookie read on the
 * server. Every V7 list query takes `scopeCountry` (null = all countries).
 */
export const SCOPE_COOKIE = "si_scope_country";

export async function getScopeCountry(): Promise<string | null> {
  const store = await cookies();
  const v = store.get(SCOPE_COOKIE)?.value ?? "";
  return /^[A-Z]{2}$/.test(v) ? v : null;
}

const NAMES = new Intl.DisplayNames(["en-GB"], { type: "region" });
export function countryName(iso2: string | null | undefined): string {
  if (!iso2) return "";
  try {
    return NAMES.of(iso2.toUpperCase()) ?? iso2;
  } catch {
    return iso2;
  }
}

/** Countries that have at least one account (for the Scope menu), by name. */
export const listScopeCountries = cache(async (): Promise<Array<{ code: string; name: string }>> => {
  const supabase = await createClient();
  const seen = new Set<string>();
  // Page through country codes only (≤ 1,000 rows a request).
  for (let from = 0; from < 20000; from += 1000) {
    const { data, error } = await supabase
      .from("account")
      .select("country_code")
      .is("merged_into_id", null)
      .not("country_code", "is", null)
      .order("country_code")
      .range(from, from + 999);
    if (error) throw new Error(`Countries could not be loaded: ${error.message}`);
    for (const r of data ?? []) if (r.country_code) seen.add(r.country_code.toUpperCase());
    if (!data || data.length < 1000) break;
  }
  return [...seen].map((code) => ({ code, name: countryName(code) })).sort((a, b) => a.name.localeCompare(b.name));
});
