/**
 * Temporary helper for the IT universe run (12 Nov 2026): like import-universe.mts `decide-review`, but also for rows the
 * import marked `matched` (look-alike score > 0.6). Each row is decided one at a time through the screen's own action
 * (decideImportRowAction → decide_import_row), signed in as the delegated test approver, with an audited reason.
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs docs/research/logs/eu-full-2026-11-12/it/decide-rows.mts \
 *     <batchId> new "<reason, {match} = the look-alike>" [rowNumber,…]
 */
import { createHash } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

const [batchId = "", decision = "", reason = "", only = ""] = process.argv.slice(2);
const password = `${createHash("sha256").update("secura-p3-db-tests:approver").digest("hex").slice(0, 24)}Aa1!`;
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false } });
const { error: signErr } = await db.auth.signInWithPassword({ email: "p3-test-approver@flytbase.com", password });
if (signErr) throw signErr;
(globalThis as { __SEED_CLIENT__?: unknown }).__SEED_CLIENT__ = db;
const { decideImportRowAction } = await import("@/modules/imports/server/actions");
const wanted = only ? new Set(only.split(",")) : null;
const { data, error } = await db.from("v_import_row").select("id, row_number, status, name, match_name, decided_at").eq("batch_id", batchId).order("row_number");
if (error) throw error;
for (const row of data ?? []) {
  if (row.decided_at || !["matched", "review"].includes(row.status) || (wanted && !wanted.has(String(row.row_number)))) continue;
  const res = await decideImportRowAction({ rowId: row.id, decision: decision as "new", reason: reason.replace("{match}", row.match_name ?? "") });
  console.log(`${row.row_number} ${row.name} (~ ${row.match_name}): ${res.message}`);
}
