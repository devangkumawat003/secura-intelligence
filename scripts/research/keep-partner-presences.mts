/**
 * Owner, 19 Nov 2026: "add them to the app and auto approve" (the partner exhibitor rows from the top-100 events
 * research). Keeps every event_presence row still Pending review whose account is a partner (exhibitor, presenter,
 * sponsor, organiser, delegation), through keep_event_rows as the delegated approver (audited, the owner's decision).
 * Rows already kept or undone are not touched. Dry run by default.
 *   npx tsx --env-file=.env.local scripts/research/keep-partner-presences.mts [--write]
 */
import { createHash } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
const WRITE = process.argv.includes("--write");
const password = `${createHash("sha256").update("secura-p3-db-tests:approver").digest("hex").slice(0, 24)}Aa1!`;
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false } });
const { error: signErr } = await db.auth.signInWithPassword({ email: "p3-test-approver@flytbase.com", password });
if (signErr) throw signErr;
const { data: partners, error: pErr } = await db.from("partner").select("account_id").limit(2000);
if (pErr) throw pErr;
const accounts = [...new Set((partners ?? []).map((p) => p.account_id))];
const ids: string[] = [];
for (let i = 0; i < accounts.length; i += 150) {
  const { data, error } = await db.from("event_presence").select("id").eq("review_status", "pending").in("account_id", accounts.slice(i, i + 150)).limit(5000);
  if (error) throw error;
  ids.push(...(data ?? []).map((r) => r.id));
}
if (!WRITE) { console.log(`${ids.length} partner presence rows pending (dry run)`); process.exit(0); }
let kept = 0;
for (let i = 0; i < ids.length; i += 500) {
  const { data, error } = await db.rpc("keep_event_rows", { p_presence_ids: ids.slice(i, i + 500) } as never);
  if (error) throw new Error(`keep_event_rows: ${error.message}`);
  kept += typeof data === "number" ? data : Number((data as any)?.presences ?? (data as any)?.[0]?.presences ?? 0);
}
console.log(`${ids.length} partner presence rows pending · keep_event_rows called (${kept || "see audit"})`);
process.exit(0);
