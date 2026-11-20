/**
 * Owner, 19 Nov 2026: "the per event speaker list that is already scraped properly we dont want to approve them to keep
 * them just accept them all always". Keeps every Pending review speaker / panellist appearance through keep_event_rows
 * (the same RPC as the Keep button; audited per row), signed in as the delegated approver. Other roles and account
 * presence rows stay in review. Dry run by default; --write keeps them.
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/keep-speaker-appearances.mts [--write]
 */
import { createHash } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

const WRITE = process.argv.includes("--write");
const password = `${createHash("sha256").update("secura-p3-db-tests:approver").digest("hex").slice(0, 24)}Aa1!`;
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false } });
const { error: signErr } = await db.auth.signInWithPassword({ email: "p3-test-approver@flytbase.com", password });
if (signErr) throw signErr;

const ids: string[] = [];
for (let from = 0; ; from += 1000) {
  const { data, error } = await db.from("event_appearance").select("id").eq("review_status", "pending").in("role", ["speaker", "panellist"]).order("id").range(from, from + 999);
  if (error) throw new Error(`pending speakers: ${error.message}`);
  ids.push(...(data ?? []).map((r) => r.id));
  if ((data ?? []).length < 1000) break;
}
console.log(`${ids.length} speaker / panellist appearances Pending review`);
if (!WRITE) { console.log("dry run (add --write)"); process.exit(0); }
let kept = 0;
for (let i = 0; i < ids.length; i += 500) {
  const { data, error } = await db.rpc("keep_event_rows", { p_appearance_ids: ids.slice(i, i + 500), p_presence_ids: [] });
  if (error) throw new Error(`keep ${i}: ${error.message}`);
  kept += Number(data ?? 0);
}
console.log(`kept ${kept}`);
