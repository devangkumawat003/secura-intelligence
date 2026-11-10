/**
 * Second read, step 4 input (owner, 4 Nov 2026). Read-only: the accepted state of one country's accounts from the app's
 * own profile view (rule 9.12 inputs as the app computes them) and their champions, for the report's next steps.
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/reread-db.mts be <out.json>
 */
import fs from "node:fs";
import { jobDb } from "@/modules/collectors/server/db";
const cc = (process.argv[2] ?? "").toUpperCase();
const out = process.argv[3];
if (!/^[A-Z]{2}$/.test(cc) || !out) throw new Error("usage: reread-db.mts <cc> <out.json>");
const db = jobDb();
const rows: Record<string, unknown>[] = [];
for (let f = 0; ; f += 1000) {
  const { data, error } = await db.from("v_dfr_account_profile").select("*").eq("country_code", cc).range(f, f + 999);
  if (error) throw error;
  rows.push(...(data ?? []));
  if ((data ?? []).length < 1000) break;
}
const ids = rows.map((r) => r.account_id as string);
const champs: Record<string, unknown>[] = [];
const aliases: Record<string, unknown>[] = [];
for (let i = 0; i < ids.length; i += 150) {
  const { data, error } = await db.from("champion").select("agency_account_id, status, champion_role, buying_role").in("agency_account_id", ids.slice(i, i + 150));
  if (error) throw error;
  champs.push(...(data ?? []));
  const a = await db.from("account_alias").select("*").in("account_id", ids.slice(i, i + 150));
  if (a.error) throw a.error;
  aliases.push(...(a.data ?? []));
}
fs.writeFileSync(out, JSON.stringify({ accounts: rows, champions: champs, aliases }));
console.log({ accounts: rows.length, champions: champs.length, aliases: aliases.length });
