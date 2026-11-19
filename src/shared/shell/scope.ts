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
  // S-local-49: one grouped read (was 13 pages of 1,000 account rows, about 2.4 s on dev; remediation plan Phase 5).
  const { data, error } = await supabase.rpc("account_countries");
  if (error) throw new Error(`Countries could not be loaded: ${error.message}`);
  const seen = new Set((data ?? []).filter((c): c is string => typeof c === "string" && c.length > 0).map((c) => c.toUpperCase()));
  return [...seen].map((code) => ({ code, name: countryName(code) })).sort((a, b) => a.name.localeCompare(b.name));
});
