/**
 * Read a given list of saved pages through the app's own reader action (readPageWithAiAction: reader, then the second
 * reader), signed in as the delegated test approver. Used after a Kundli run: the pages the research agent saved for an
 * agency (its watch feed hits since a time) get read like any other page. Pages already read by the AI are skipped.
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/read-ids.mts <accountIds file> <sinceISO>
 * The accounts file holds one account id per line (first column of a TSV is fine). Never a fact: the reader only proposes.
 */
import fs from "node:fs";
import { createHash } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
const [file = "", since = ""] = process.argv.slice(2);
if (!file || !since) throw new Error("usage: read-ids.mts <accountIds file> <sinceISO>");
const accIds = fs.readFileSync(file, "utf8").split("\n").map((l) => l.split("\t")[0]!.trim()).filter((x) => /^[0-9a-f-]{36}$/.test(x));
const password = `${createHash("sha256").update("secura-p3-db-tests:approver").digest("hex").slice(0, 24)}Aa1!`;
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false } });
const { error: e } = await db.auth.signInWithPassword({ email: "p3-test-approver@flytbase.com", password }); if (e) throw e;
(globalThis as { __SEED_CLIENT__?: unknown }).__SEED_CLIENT__ = db;
const { readPageWithAiAction } = await import("@/modules/extraction/server/actions");
const ids = new Set<string>();
for (let i = 0; i < accIds.length; i += 50) {
  const { data, error } = await db.from("feed_hit").select("source_item_id").in("account_hint_id", accIds.slice(i, i + 50)).gte("found_at", since).limit(5000);
  if (error) throw error;
  (data ?? []).forEach((h) => h.source_item_id && ids.add(h.source_item_id));
}
const list = [...ids];
const done = new Set<string>();
for (let i = 0; i < list.length; i += 100) {
  const { data: runs, error: re } = await db.from("ai_run").select("source_item_id").eq("step", "reader").eq("status", "succeeded").in("source_item_id", list.slice(i, i + 100));
  if (re) throw re; // never treat a failed check as "unread": that would read pages twice
  (runs ?? []).forEach((r) => done.add(r.source_item_id));
}
const todo = list.filter((x) => !done.has(x));
console.log(`${list.length} pages saved since ${since} for ${accIds.length} accounts; ${todo.length} not yet read by the AI`);
if (process.env.DRY === "1") process.exit(0);
// The approver's session lasts about an hour; sign in again before it runs out (a long run otherwise ends in /sign-in).
let signedAt = Date.now();
for (const id of todo) {
  if (Date.now() - signedAt > 40 * 60 * 1000) { const { error: re } = await db.auth.signInWithPassword({ email: "p3-test-approver@flytbase.com", password }); if (re) throw re; signedAt = Date.now(); }
  const r = await readPageWithAiAction({ itemId: id });
  console.log(`${r.ok ? "read" : "NOT READ"} · ${id} · ${r.message.slice(0, 160)}`);
}
