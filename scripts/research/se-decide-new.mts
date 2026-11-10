/**
 * Look-alike rows of one universe batch, decided as New one at a time through the screen's own action
 * (decideImportRowAction), signed in as the delegated test approver. Exact same-name matches are left for the owner.
 * Only rows listed in the reasons file are decided; each carries its own written reason.
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/se-decide-new.mts <batchId> <reasons.json>
 * reasons.json: { "<row name as in the CSV>": "<reason>" , … }
 */
import fs from "node:fs";
import { createHash } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
const [batchId = "", file = ""] = process.argv.slice(2);
const reasons = JSON.parse(fs.readFileSync(file, "utf8")) as Record<string, string>;
const password = `${createHash("sha256").update("secura-p3-db-tests:approver").digest("hex").slice(0, 24)}Aa1!`;
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false } });
const { error: signErr } = await db.auth.signInWithPassword({ email: "p3-test-approver@flytbase.com", password });
if (signErr) throw signErr;
(globalThis as { __SEED_CLIENT__?: unknown }).__SEED_CLIENT__ = db;
const { decideImportRowAction } = await import("@/modules/imports/server/actions");
const norm = (s: string) => s.normalize("NFKC").toLowerCase().trim();
for (let o = 0; ; o += 1000) {
  const { data, error } = await db.from("v_import_row").select("id, row_number, status, name, match_name, decided_at").eq("batch_id", batchId).order("row_number").range(o, o + 999);
  if (error) throw error;
  for (const r of data ?? []) {
    if (r.decided_at || r.status === "error" || r.status === "skipped") continue;
    const reason = reasons[r.name ?? ""];
    if (!reason) { console.log(`  left ${r.row_number} ${r.name} ~ ${r.match_name ?? "-"} (no reason given)`); continue; }
    if (r.match_name && norm(r.match_name) === norm(r.name ?? "")) { console.log(`  left ${r.row_number} ${r.name}: exact same name, for the owner`); continue; }
    const res = await decideImportRowAction({ rowId: r.id, decision: "new", reason });
    console.log(`  ${r.row_number} ${r.name} ~ ${r.match_name ?? "-"}: ${res.message}`);
  }
  if ((data ?? []).length < 1000) break;
}
