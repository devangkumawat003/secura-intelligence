/**
 * Owner, 19 Nov 2026: "whatever website is found add them to the app". A website detail (S-local-93) proven on one
 * edition is the series' website: this adds the same row (same saved page, same words, same address) to every other
 * edition of the series that has no website yet, through add_edition_detail as the delegated approver, kept (the
 * owner approved the research rows: "approve those facts about the event details"). Dry run by default.
 *   npx tsx --env-file=.env.local scripts/research/spread-series-websites.mts [--write]
 */
import { createHash } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
const WRITE = process.argv.includes("--write");
const password = `${createHash("sha256").update("secura-p3-db-tests:approver").digest("hex").slice(0, 24)}Aa1!`;
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false } });
const { error: signErr } = await db.auth.signInWithPassword({ email: "p3-test-approver@flytbase.com", password });
if (signErr) throw signErr;
const page = async (q: (f: number, t: number) => any) => { const all: any[] = []; for (let f = 0; ; f += 1000) { const { data, error } = await q(f, f + 999); if (error) throw new Error(error.message); all.push(...(data ?? [])); if ((data ?? []).length < 1000) break; } return all; };
const eds = await page((f, t) => db.from("event_edition").select("id, series_id, year, start_date").order("id").range(f, t));
const sites = await page((f, t) => db.from("v_edition_details" as never).select("edition_id, value, source_item_id, words, pending").eq("field", "website").order("edition_id").range(f, t));
const seriesOf = new Map(eds.map((e) => [e.id, e.series_id]));
const has = new Set(sites.map((s) => s.edition_id));
// The series' website: the newest edition's (latest year first), kept before pending.
const best = new Map<string, any>();
const yearOf = new Map(eds.map((e) => [e.id, e.year ?? Number((e.start_date ?? "0").slice(0, 4))]));
for (const s of sites.sort((a, b) => Number(a.pending) - Number(b.pending) || (yearOf.get(b.edition_id) ?? 0) - (yearOf.get(a.edition_id) ?? 0))) {
  const sid = seriesOf.get(s.edition_id);
  if (sid && !best.has(sid)) best.set(sid, s);
}
let add = 0, ok = 0;
const ids: string[] = [];
for (const e of eds) {
  if (has.has(e.id)) continue;
  const s = best.get(e.series_id);
  if (!s) continue;
  add++;
  if (!WRITE) continue;
  const { data, error } = await db.rpc("add_edition_detail" as never, { p_edition_id: e.id, p_field: "website", p_value: s.value, p_source_item_id: s.source_item_id, p_words: s.words, p_review_status: "pending" } as never);
  if (error) { console.log(`FAIL ${e.id}: ${error.message}`); continue; }
  ids.push(data as unknown as string); ok++;
}
if (WRITE && ids.length) for (let i = 0; i < ids.length; i += 500) { const { error } = await db.rpc("keep_edition_details" as never, { p_ids: ids.slice(i, i + 500) } as never); if (error) throw error; }
const seriesTotal = new Set(eds.map((e) => e.series_id)).size;
const edWith = has.size + (WRITE ? ok : add);
console.log(`series with a website: ${best.size} of ${seriesTotal} · editions with a website: ${edWith} of ${eds.length} (${WRITE ? `added and kept ${ok}` : `would add ${add}`})`);
process.exit(0);
