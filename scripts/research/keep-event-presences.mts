/**
 * Owner, 23 Nov 2026 ("approve them also", after the major-events batches): keeps every company presence at an edition
 * (exhibitor, sponsor, organiser, presenter, delegation) still Pending review, for partners and accounts alike, through
 * keep_event_rows (the same RPC as the Keep button; audited per row), signed in as the delegated approver. Each row was
 * quote-checked against its saved page when it was loaded; Undo stays on every row. Undone rows are not touched.
 * Dry run by default; --write keeps them.
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/keep-event-presences.mts [--write]
 */
import { createHash } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

const WRITE = process.argv.includes("--write");
const password = `${createHash("sha256").update("secura-p3-db-tests:approver").digest("hex").slice(0, 24)}Aa1!`;
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false } });
const { error: signErr } = await db.auth.signInWithPassword({ email: "p3-test-approver@flytbase.com", password });
if (signErr) throw signErr;

const rows: Array<{ id: string; role: string }> = [];
for (let from = 0; ; from += 1000) {
  const { data, error } = await db.from("event_presence").select("id, role").eq("review_status", "pending").order("id").range(from, from + 999);
  if (error) throw new Error(`pending presences: ${error.message}`);
  rows.push(...(data ?? []));
  if ((data ?? []).length < 1000) break;
}
const byRole = rows.reduce<Record<string, number>>((m, r) => ({ ...m, [r.role]: (m[r.role] ?? 0) + 1 }), {});
console.log(`${rows.length} company presences Pending review`, JSON.stringify(byRole));
if (!WRITE) { console.log("dry run (add --write)"); process.exit(0); }
let kept = 0;
const ids = rows.map((r) => r.id);
for (let i = 0; i < ids.length; i += 500) {
  const { data, error } = await db.rpc("keep_event_rows", { p_appearance_ids: [], p_presence_ids: ids.slice(i, i + 500) });
  if (error) throw new Error(`keep ${i}: ${error.message}`);
  kept += Number(data ?? 0);
}
console.log(`kept ${kept}`);
// Appearances of every role still Pending review (attendees, exhibitors…; speakers are kept on load).
const pendingAppearances: string[] = [];
for (let from = 0; ; from += 1000) {
  const { data, error } = await db.from("event_appearance").select("id").eq("review_status", "pending").order("id").range(from, from + 999);
  if (error) throw new Error(`pending appearances: ${error.message}`);
  pendingAppearances.push(...(data ?? []).map((r) => r.id));
  if ((data ?? []).length < 1000) break;
}
let keptA = 0;
for (let i = 0; i < pendingAppearances.length; i += 500) {
  const { data, error } = await db.rpc("keep_event_rows", { p_appearance_ids: pendingAppearances.slice(i, i + 500), p_presence_ids: [] });
  if (error) throw new Error(`keep appearances ${i}: ${error.message}`);
  keptA += Number(data ?? 0);
}
console.log(`appearances pending ${pendingAppearances.length}, kept ${keptA}`);
process.exit(0);
