/**
 * Set parent accounts through the account page's own action (setParentAction → set_account_parent), signed in as the
 * delegated test approver. Also lists a country's accounts that have no parent, by native name.
 *   COUNTRY=nl npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/set-parents.mts \
 *     "<child native name>|<parent native name>|<reason>" …
 */
import { createHash } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
const cc = (process.env.COUNTRY ?? "").toUpperCase();
if (!/^[A-Z]{2}$/.test(cc)) throw new Error("set COUNTRY");
const password = `${createHash("sha256").update("secura-p3-db-tests:approver").digest("hex").slice(0, 24)}Aa1!`;
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false } });
const { error: signErr } = await db.auth.signInWithPassword({ email: "p3-test-approver@flytbase.com", password });
if (signErr) throw signErr;
(globalThis as { __SEED_CLIENT__?: unknown }).__SEED_CLIENT__ = db;
const { setParentAction } = await import("@/modules/accounts/server/parent-actions");
const all: { id: string; native_name: string | null; canonical_name: string; parent_account_id: string | null }[] = [];
for (let o = 0; ; o += 1000) {
  const { data, error } = await db.from("account").select("id, native_name, canonical_name, parent_account_id").eq("country_code", cc).is("merged_into_id", null).range(o, o + 999);
  if (error) throw error;
  all.push(...(data ?? []));
  if ((data ?? []).length < 1000) break;
}
const byName = (n: string) => all.filter((a) => a.native_name === n || a.canonical_name === n);
for (const spec of process.argv.slice(2)) {
  const [child = "", parent = "", reason = ""] = spec.split("|");
  const c = byName(child), p = byName(parent);
  if (c.length !== 1 || p.length !== 1) { console.log(`${child} → ${parent}: not unique (${c.length}/${p.length})`); continue; }
  if (c[0]!.parent_account_id === p[0]!.id) { console.log(`${child} → ${parent}: already set`); continue; }
  const res = await setParentAction({ accountId: c[0]!.id, parentId: p[0]!.id, reason });
  console.log(`${child} → ${parent}: ${res.message}`);
}
const names = new Map(all.map((a) => [a.id, a.native_name ?? a.canonical_name]));
const kids = all.filter((a) => a.parent_account_id).length;
console.log(`${cc}: ${all.length} accounts, ${kids} with a parent`);
const counts = new Map<string, number>();
for (const a of all) if (a.parent_account_id) counts.set(names.get(a.parent_account_id)!, (counts.get(names.get(a.parent_account_id)!) ?? 0) + 1);
for (const [k, v] of counts) console.log(`  parent ${k}: ${v} children`);
