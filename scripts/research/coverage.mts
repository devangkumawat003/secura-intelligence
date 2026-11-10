/**
 * Read-only coverage check for one country's research sources (owner, 4 Nov 2026: a review must never run on half-read
 * data without saying so). Per research feed (`research:<cc>:*`): saved pages, unread pages (To do › Read new pages),
 * pages with AI suggestions still waiting, and accepted facts. Run before and after every review pass.
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/coverage.mts <cc>
 */
import { jobDb } from "@/modules/collectors/server/db";
const cc = (process.argv[2] ?? "").toLowerCase();
if (!/^[a-z]{2}$/.test(cc)) throw new Error("usage: coverage.mts <cc>");
const db = jobDb();
const { data: feedRows, error } = await db.from("feed").select("id, source_url").like("source_url", `research:${cc}:%`);
const feeds = (feedRows ?? []).filter((f): f is { id: string; source_url: string } => typeof f.source_url === "string");
if (error) throw error;
const pagesOf = new Map<string, Set<string>>();
const all = new Set<string>();
for (const f of feeds) {
  const s = new Set<string>();
  for (let o = 0; ; o += 1000) {
    const { data, error: e } = await db.from("feed_hit").select("source_item_id").eq("feed_id", f.id).range(o, o + 999);
    if (e) throw e;
    (data ?? []).forEach((h) => { s.add(h.source_item_id); all.add(h.source_item_id); });
    if ((data ?? []).length < 1000) break;
  }
  pagesOf.set(f.source_url.replace(`research:${cc}:`, ""), s);
}
const ids = [...all];
const unread = new Set<string>(); const aiRead = new Set<string>(); const waiting = new Set<string>(); const proven = new Set<string>();
for (let i = 0; i < ids.length; i += 150) {
  const chunk = ids.slice(i, i + 150);
  const [u, w, ev, ar] = await Promise.all([
    db.from("v_unread_pages").select("source_item_id").in("source_item_id", chunk),
    db.from("research_answer").select("source_item_id").eq("status", "proposed").in("source_item_id", chunk),
    db.from("claim_evidence").select("source_item_id").in("source_item_id", chunk),
    db.from("ai_run").select("source_item_id").eq("step", "reader").eq("status", "succeeded").in("source_item_id", chunk),
  ]);
  for (const r of [u, w, ev, ar]) if (r.error) throw r.error;
  (ar.data ?? []).forEach((r) => r.source_item_id && aiRead.add(r.source_item_id));
  (u.data ?? []).forEach((r) => r.source_item_id && unread.add(r.source_item_id));
  (w.data ?? []).forEach((r) => r.source_item_id && waiting.add(r.source_item_id));
  (ev.data ?? []).forEach((r) => proven.add(r.source_item_id));
}
const row = (name: string, s: Set<string>) => {
  const n = (x: Set<string>) => [...s].filter((id) => x.has(id)).length;
  return { source: name, saved: s.size, never_read_by_ai: s.size - n(aiRead), unread: n(unread), with_waiting_suggestions: n(waiting), with_accepted_facts: n(proven) };
};
const rows = [...pagesOf.entries()].map(([k, s]) => row(k, s)).sort((a, b) => b.never_read_by_ai - a.never_read_by_ai || b.unread - a.unread || b.saved - a.saved);
console.table(rows);
const total = row("ALL (distinct pages)", all);
console.log(total);
// "unread" is the To do list: no name or fact marked yet (a page the AI read and found nothing on stays there).
// "never_read_by_ai" is the gap that matters: no succeeded reader run, so no suggestion could exist.
console.log(total.never_read_by_ai === 0 ? "Every page has been read by the AI reader." : `WARNING: ${total.never_read_by_ai} pages were never read by the AI reader. Their facts cannot be reviewed yet.`);
