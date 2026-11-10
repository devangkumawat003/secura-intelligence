/**
 * Builds the European universe CSVs (owner decision 10, owner direction
 * 1 Nov 2026: built from scratch, every row proven by an official source).
 *
 * Input:  scripts/seed/universe/eu/<cc>.json  — verified rows, each with the
 *         official page that proves it (proof_url) and the day it was checked.
 * Output: scripts/seed/universe/universe-<cc>.csv — the owner uploads it at
 *         /imports/universe. This script never touches the database.
 *
 *   npx tsx scripts/seed/universe/make-universe-eu.ts [cc ...]
 *
 * Fails (exit 1) on any row without a proof, or any row the import would refuse.
 */
import fs from "node:fs";
import path from "node:path";
import { z } from "zod";
import { AGENCY_TYPES } from "@/modules/accounts";
import { checkUniverseFile } from "@/modules/imports";

const DIR = import.meta.dirname;
const EU = path.join(DIR, "eu");

const rowSchema = z.object({
  name: z.string().min(1),
  native_name: z.string().min(1),
  country: z.string().regex(/^[A-Z]{2}$/),
  agency_type: z.enum(AGENCY_TYPES),
  region: z.string().nullable(),
  domain: z.string().nullable(),
  proof_url: z.string().url(),
  checked_on: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  notes: z.string().optional(),
  /** native_name of the parent body (another row, here or already imported). Written as the CSV's `parent` column. */
  parent: z.string().min(1).optional(),
});

const fileSchema = z.object({
  country: z.string().regex(/^[A-Z]{2}$/),
  source_list: z.string().min(1),
  rows: z.array(rowSchema).min(1),
});

const COLUMNS = ["name", "country", "agency_type", "native_name", "domain", "region", "source_list"] as const;
// `parent` is added only to files whose rows name a parent. The import ignores unknown columns until it supports parents.
const csvCell = (v: string) => (/[",\r\n]/.test(v) || v !== v.trim() ? `"${v.replace(/"/g, '""')}"` : v);

function build(cc: string): boolean {
  const file = path.join(EU, `${cc}.json`);
  const country = cc.slice(0, 2).toUpperCase();
  const parsed = fileSchema.safeParse(JSON.parse(fs.readFileSync(file, "utf8")));
  if (!parsed.success) {
    console.error(`${cc}: ${file} is not valid:\n${parsed.error.issues.map((i) => `  ${i.path.join(".")}: ${i.message}`).join("\n")}`);
    return false;
  }
  const { source_list, rows } = parsed.data;
  if (parsed.data.country !== country) {
    console.error(`${cc}: the file says country ${parsed.data.country}, its name says ${country}.`);
    return false;
  }
  const wrongCountry = rows.filter((r) => r.country !== country);
  if (wrongCountry.length > 0) {
    console.error(`${cc}: rows with another country: ${wrongCountry.map((r) => r.name).join(", ")}`);
    return false;
  }

  const withParent = rows.some((r) => r.parent);
  const lines = [[...COLUMNS, ...(withParent ? ["parent"] : [])].join(",")];
  for (const r of rows) {
    const cells = [r.name, r.country, r.agency_type, r.native_name, r.domain ?? "", r.region ?? "", source_list];
    if (withParent) cells.push(r.parent ?? "");
    lines.push(cells.map(csvCell).join(","));
  }
  const text = `${lines.join("\n")}\n`;
  const checked = checkUniverseFile(text, Buffer.byteLength(text));
  if (!checked.ok) {
    console.error(`${cc}: ${checked.message}`);
    return false;
  }
  const bad = checked.rows.filter((r) => r.error);
  if (bad.length > 0) {
    console.error(`${cc}: ${bad.length} rows refused:\n${bad.map((r) => `  line ${r.row_number}: ${r.error}`).join("\n")}`);
    return false;
  }

  const out = path.join(DIR, `universe-${cc}.csv`);
  fs.writeFileSync(out, text, "utf8");
  const byType = new Map<string, number>();
  for (const r of rows) byType.set(r.agency_type, (byType.get(r.agency_type) ?? 0) + 1);
  const noDomain = rows.filter((r) => !r.domain).map((r) => r.name);
  console.log(`${cc}: ${rows.length} rows → ${path.relative(process.cwd(), out)}`);
  console.log(`  by type: ${[...byType].map(([t, n]) => `${t} ${n}`).join(", ")}`);
  if (noDomain.length > 0) console.log(`  no website (${noDomain.length}): ${noDomain.join("; ")}`);
  return true;
}

const wanted = process.argv.slice(2);
const all = fs
  .readdirSync(EU)
  .filter((f) => /^[a-z]{2}(-[a-z0-9-]+)?\.json$/.test(f) && !f.endsWith("-not-included.json"))
  .map((f) => f.slice(0, -".json".length));
const ok = (wanted.length > 0 ? wanted : all).map(build).every(Boolean);
process.exit(ok ? 0 : 1);
