/**
 * Builds scripts/seed/universe-303.csv (owner decision 10: the universe of
 * agencies) from the owner's DFR dashboard data. Read-only on the source; it
 * does NOT touch the database — the owner uploads the CSV at /imports/universe.
 *
 *   npx tsx scripts/seed/make-universe-csv.ts [path/to/strategy_data.json]
 *
 * Agency types are mapped conservatively (police / sheriff → police_local,
 * fire → fire, EMS → ems, "other (ministry of interior)" → ministry_of_interior).
 * Rail / transit and every other type are left empty and listed at the end, so
 * a person sets them on the agency page.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { z } from "zod";
import { checkUniverseFile, type UniverseRow } from "@/modules/imports";

const DEFAULT_SOURCE = path.join(
  os.homedir(),
  ".openclaw/workspace/security-event-circuit/p9/strategy_data.json",
);
const OUT = path.join(import.meta.dirname, "universe-303.csv");
const SOURCE_LIST = "Owner DFR dashboard (strategy_data.json, Oct 2026)";

const COUNTRY_CODES: Record<string, string> = {
  "Australia": "AU",
  "Austria": "AT",
  "Belgium": "BE",
  "Brazil": "BR",
  "Canada": "CA",
  "Chile": "CL",
  "China": "CN",
  "Colombia": "CO",
  "Cyprus": "CY",
  "Czech Republic": "CZ",
  "Czechia": "CZ",
  "Denmark": "DK",
  "Finland": "FI",
  "France": "FR",
  "Germany": "DE",
  "Ghana": "GH",
  "Hong Kong": "HK",
  "Iceland": "IS",
  "India": "IN",
  "Indonesia": "ID",
  "Ireland": "IE",
  "Israel": "IL",
  "Italy": "IT",
  "Japan": "JP",
  "Kenya": "KE",
  "Latvia": "LV",
  "Lithuania": "LT",
  "Luxembourg": "LU",
  "Malta": "MT",
  "Mexico": "MX",
  "Nepal": "NP",
  "Netherlands": "NL",
  "New Zealand": "NZ",
  "Nigeria": "NG",
  "Norway": "NO",
  "Paraguay": "PY",
  "Peru": "PE",
  "Philippines": "PH",
  "Portugal": "PT",
  "Qatar": "QA",
  "Saudi Arabia": "SA",
  "Singapore": "SG",
  "South Africa": "ZA",
  "South Korea": "KR",
  "Spain": "ES",
  "Sweden": "SE",
  "Switzerland": "CH",
  "Thailand": "TH",
  "United Arab Emirates": "AE",
  "United Kingdom": "GB",
  "United States": "US",
  "Uruguay": "UY",
};

/** Conservative: only types that clearly mean one agency type. */
const TYPE_MAP: Record<string, UniverseRow["agency_type"]> = {
  "police": "police_local",
  "sheriff": "police_local",
  "fire": "fire",
  "ems": "ems",
  "other (ministry of interior)": "ministry_of_interior",
};

const accountSchema = z.object({
  name: z.string(),
  country: z.string(),
  type: z.string().optional().default(""),
  region: z.string().optional().default(""),
});
const sourceSchema = z.object({ accounts: z.array(accountSchema) });

const csvCell = (v: string) => (/[",\r\n]/.test(v) || v !== v.trim() ? `"${v.replace(/"/g, '""')}"` : v);

function main() {
  const source = process.argv[2] ?? DEFAULT_SOURCE;
  const data = sourceSchema.parse(JSON.parse(fs.readFileSync(source, "utf8")));

  const unknownCountries = new Set<string>();
  const unmapped = new Map<string, string[]>();
  const header = ["name", "country", "agency_type", "region", "source_list"];
  const lines = [header.join(",")];

  for (const a of data.accounts) {
    const code = COUNTRY_CODES[a.country.trim()];
    if (!code) unknownCountries.add(a.country);
    const typeKey = a.type.trim().toLowerCase();
    const agencyType = TYPE_MAP[typeKey] ?? null;
    if (!agencyType) unmapped.set(a.type || "(empty)", [...(unmapped.get(a.type || "(empty)") ?? []), a.name]);
    lines.push([a.name.trim(), code ?? "", agencyType ?? "", a.region.trim(), SOURCE_LIST].map(csvCell).join(","));
  }

  if (unknownCountries.size > 0) {
    throw new Error(`No two-letter code for: ${[...unknownCountries].join(", ")}. Add them to COUNTRY_CODES.`);
  }

  const text = `${lines.join("\n")}\n`;
  // Self-check with the same rules the upload uses.
  const checked = checkUniverseFile(text, Buffer.byteLength(text));
  if (!checked.ok) throw new Error(`The CSV would be refused: ${checked.message}`);
  const bad = checked.rows.filter((r) => r.error !== null);

  fs.writeFileSync(OUT, text, "utf8");
  console.log(`Wrote ${data.accounts.length} rows to ${OUT}`);
  if (bad.length > 0) {
    console.log(`${bad.length} rows would be invalid on upload:`);
    for (const r of bad) console.log(`  line ${r.row_number}: ${r.error}`);
  }
  console.log("Agency type left empty (set it on the agency page):");
  for (const [type, names] of [...unmapped.entries()].sort((x, y) => y[1].length - x[1].length)) {
    console.log(`  ${type}: ${names.length}`);
  }
}

main();
