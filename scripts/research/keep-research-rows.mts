/**
 * Owner, 20 Nov 2026 ("approve pending review things for these"): keeps the Pending review event rows that one research
 * run loaded, through keep_event_rows (the same RPC as the Keep button; audited per row), signed in as the delegated
 * approver. Scope: appearances and presences still pending, created by the delegated approver at or after <since>.
 * Dry run by default (prints them by event and role); --write keeps them.
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/keep-research-rows.mts <since ISO> [--write]
 */
import { createHash } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

const since = process.argv[2];
if (!since || Number.isNaN(Date.parse(since))) throw new Error("usage: keep-research-rows.mts <since ISO> [--write]");
const WRITE = process.argv.includes("--write");
const password = `${createHash("sha256").update("secura-p3-db-tests:approver").digest("hex").slice(0, 24)}Aa1!`;
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false } });
const { data: auth, error: signErr } = await db.auth.signInWithPassword({ email: "p3-test-approver@flytbase.com", password });
if (signErr) throw signErr;
const me = auth.user.id;

type Row = { id: string; edition_id: string; role: string };
const read = async (table: "event_appearance" | "event_presence"): Promise<Row[]> => {
  const all: Row[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await db.from(table).select("id, edition_id, role").eq("review_status", "pending").eq("created_by", me).gte("created_at", since).order("id").range(from, from + 999);
    if (error) throw new Error(`${table}: ${error.message}`);
    all.push(...((data ?? []) as Row[]));
    if ((data ?? []).length < 1000) break;
  }
  return all;
};
const [apps, pres] = await Promise.all([read("event_appearance"), read("event_presence")]);
const edIds = [...new Set([...apps, ...pres].map((r) => r.edition_id))];
const names = new Map<string, string>();
for (let i = 0; i < edIds.length; i += 100) {
  const { data, error } = await db.from("event_edition").select("id, year, event_series(name)").in("id", edIds.slice(i, i + 100));
  if (error) throw new Error(`editions: ${error.message}`);
  for (const e of (data ?? []) as unknown as Array<{ id: string; year: number | null; event_series: { name: string } | null }>) names.set(e.id, `${e.event_series?.name ?? "?"} ${e.year ?? ""}`.trim());
}
const tally = new Map<string, number>();
for (const [kind, rows] of [["appearance", apps], ["presence", pres]] as const) for (const r of rows) { const k = `${names.get(r.edition_id) ?? r.edition_id} | ${kind} ${r.role}`; tally.set(k, (tally.get(k) ?? 0) + 1); }
for (const [k, n] of [...tally].sort()) console.log(`${n}\t${k}`);
console.log(`${apps.length} appearances, ${pres.length} presences Pending review (created by the delegated approver since ${since})`);
if (!WRITE) { console.log("dry run (add --write)"); process.exit(0); }
let kept = 0;
for (let i = 0; i < apps.length; i += 500) {
  const { data, error } = await db.rpc("keep_event_rows", { p_appearance_ids: apps.slice(i, i + 500).map((r) => r.id), p_presence_ids: [] });
  if (error) throw new Error(`keep appearances ${i}: ${error.message}`);
  kept += Number(data ?? 0);
}
for (let i = 0; i < pres.length; i += 500) {
  const { data, error } = await db.rpc("keep_event_rows", { p_appearance_ids: [], p_presence_ids: pres.slice(i, i + 500).map((r) => r.id) });
  if (error) throw new Error(`keep presences ${i}: ${error.message}`);
  kept += Number(data ?? 0);
}
console.log(`kept ${kept}`);
