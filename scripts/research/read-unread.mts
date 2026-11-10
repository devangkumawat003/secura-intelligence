/**
 * Read every saved page of one country's research sources that is still unread (To do › Read new pages), through the
 * app's own reader action (readPageWithAiAction: reader, then the second reader), signed in as the delegated test
 * approver. Pages the reader can't read stay in To do. Never a fact: the reader only proposes.
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/read-unread.mts <cc>
 */
import { createHash } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
const cc = (process.argv[2] ?? "").toLowerCase();
if (!/^[a-z]{2}$/.test(cc)) throw new Error("usage: read-unread.mts <cc>");
const password = `${createHash("sha256").update("secura-p3-db-tests:approver").digest("hex").slice(0, 24)}Aa1!`;
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false } });
const { error: e } = await db.auth.signInWithPassword({ email: "p3-test-approver@flytbase.com", password }); if (e) throw e;
(globalThis as { __SEED_CLIENT__?: unknown }).__SEED_CLIENT__ = db;
const { readPageWithAiAction } = await import("@/modules/extraction/server/actions");
// FEEDS=dock-aliases,frameworks limits the run to those research feeds (most important lanes first).
const only = (process.env.FEEDS ?? "").split(",").map((x) => x.trim()).filter(Boolean);
const { data: allFeeds } = await db.from("feed").select("id, source_url").like("source_url", `research:${cc}:%`);
const feeds = (allFeeds ?? []).filter((f) => !only.length || only.includes(f.source_url.replace(`research:${cc}:`, "")));
const ids = new Set<string>();
for (const f of feeds) for (let o = 0; ; o += 1000) { const { data } = await db.from("feed_hit").select("source_item_id").eq("feed_id", f.id).range(o, o + 999); (data ?? []).forEach((h) => ids.add(h.source_item_id)); if ((data ?? []).length < 1000) break; }
const list = [...ids]; const unread: { source_item_id: string; title: string | null }[] = [];
// NEVER_READ=1: only pages with no succeeded reader run (the To do list also holds pages the AI read and found nothing on).
const neverRead = process.env.NEVER_READ === "1";
for (let i = 0; i < list.length; i += 150) {
  const chunk = list.slice(i, i + 150);
  if (neverRead) {
    const [{ data: items, error: e1 }, { data: runs, error: e2 }] = await Promise.all([
      db.from("source_item").select("id, title").in("id", chunk),
      db.from("ai_run").select("source_item_id").eq("step", "reader").eq("status", "succeeded").in("source_item_id", chunk),
    ]);
    if (e1 || e2) throw e1 ?? e2;
    const done = new Set((runs ?? []).map((r) => r.source_item_id));
    unread.push(...(items ?? []).filter((it) => !done.has(it.id)).map((it) => ({ source_item_id: it.id, title: it.title })));
    continue;
  }
  const { data, error } = await db.from("v_unread_pages").select("source_item_id, title").in("source_item_id", chunk); if (error) throw error; unread.push(...(data ?? []));
}
console.log(`${unread.length} unread pages`);
const [si, sn] = (process.env.SHARD ?? "0/1").split("/").map(Number);
for (const [k, p] of unread.entries()) {
  if (k % (sn ?? 1) !== (si ?? 0)) continue;
  const r = await readPageWithAiAction({ itemId: p.source_item_id });
  console.log(`${r.ok ? "read" : "NOT READ"} · ${(p.title ?? "").slice(0, 70)} · ${r.message.slice(0, 160)}`);
}
