/**
 * Decide many look-alike universe import rows as New in one process (same action as import-universe.mts decide), signed in as the delegated test approver.
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/decide-rows.mts <batchId> "<reason prefix>" [row,row,…]
 * With no row list, every undecided "review" or "matched" row is decided New. Exact same-name matches are skipped (left for the owner).
 */
import { createHash } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
const [batchId = "", reason = "", list = ""] = process.argv.slice(2);
const password = `${createHash("sha256").update("secura-p3-db-tests:approver").digest("hex").slice(0, 24)}Aa1!`;
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false } });
const { error } = await db.auth.signInWithPassword({ email: "p3-test-approver@flytbase.com", password }); if (error) throw error;
(globalThis as { __SEED_CLIENT__?: unknown }).__SEED_CLIENT__ = db;
const { decideImportRowAction } = await import("@/modules/imports/server/actions");
const { data: rows } = await db.from("v_import_row").select("id, row_number, status, name, match_name, decided_at").eq("batch_id", batchId);
const want = new Set(list.split(",").filter(Boolean));
for (const r of rows ?? []) {
  if (want.size ? !want.has(String(r.row_number)) : !(r.status === "review" || r.status === "matched")) continue;
  if (r.match_name && r.match_name.trim().toLowerCase() === r.name.trim().toLowerCase()) { console.log(`${r.name}: exact same name, left for the owner`); continue; }
  if (r.decided_at) { console.log(`${r.name}: already decided`); continue; }
  const res = await decideImportRowAction({ rowId: r.id, decision: "new", reason: `${reason} ${r.name} is not ${r.match_name}.`, accountId: undefined });
  console.log(`${r.row_number} ${r.name}: ${res.message}`);
}
