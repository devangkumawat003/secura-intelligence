/**
 * S-local-108 (owner, 20 Nov 2026: "Keep track of cadence of each event"; "is there any track on agenda about drones"):
 * the research agents' cadence and programme checks into the app, signed in as the delegated approver. Reads files with
 *   { cadence: [{ series, cadence, basis, item, words, years? }] }   → set_series_cadence (words quote-checked on the page)
 *   { agenda:  [{ series, edition?, year?, published, read?, droneSessions, item?, note? }] } → set_agenda_check
 * An agenda row with no edition id finds the series' one edition of that year. A published programme is stored with the
 * drone sessions the app holds for that edition (the quote-checked rows), not the agent's count; a difference is
 * reported; when the app holds none but the researcher found some, the row is skipped (a 0 would be false). Words joined
 * with "…" are checked part by part. A programme the agent did not read (read: false) is skipped: it was not checked. Dry run by default.
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/load-cadence-agenda.mts <file.json…> [--write]
 */
import fs from "node:fs";
import { createHash } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

type Cad = { series: string; cadence: string; basis: string; item: string; words: string; years?: number[] };
type Ag = { series: string; edition?: string | null; year?: number | null; published: boolean; read?: boolean; droneSessions?: number | null; item?: string | null; note?: string | null };
const args = process.argv.slice(2);
const WRITE = args.includes("--write");
const files = args.filter((a) => !a.startsWith("--"));
if (!files.length) throw new Error("usage: load-cadence-agenda.mts <file.json…> [--write]");
const cads: Array<Cad & { file: string }> = [];
const ags: Array<Ag & { file: string }> = [];
for (const f of files) {
  const j = JSON.parse(fs.readFileSync(f, "utf8")) as { cadence?: Cad[]; agenda?: Ag[] };
  const file = f.split("/").pop() ?? f;
  for (const c of j.cadence ?? []) cads.push({ ...c, file });
  for (const a of j.agenda ?? []) ags.push({ ...a, file });
}

const password = `${createHash("sha256").update("secura-p3-db-tests:approver").digest("hex").slice(0, 24)}Aa1!`;
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false } });
const { error: signErr } = await db.auth.signInWithPassword({ email: "p3-test-approver@flytbase.com", password });
if (signErr) throw signErr;
(globalThis as { __SEED_CLIENT__?: unknown }).__SEED_CLIENT__ = db;
const { readSnapshot } = await import("@/modules/extraction/server");
const { checkQuote } = await import("@/modules/extraction");

const textCache = new Map<string, string | null>();
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
/** A full page id, or the one page whose id starts with an 8-character prefix (the tools print short ids); else null. */
const fullId = new Map<string, string | null>();
const resolveId = async (id: string): Promise<string | null> => {
  if (UUID.test(id)) return id.toLowerCase();
  if (!/^[0-9a-f]{8}$/i.test(id)) return null;
  if (fullId.has(id)) return fullId.get(id) ?? null;
  const p = id.toLowerCase();
  const { data, error } = await db.from("source_item").select("id").gte("id", `${p}-0000-0000-0000-000000000000`).lte("id", `${p}-ffff-ffff-ffff-ffffffffffff`).limit(2);
  if (error) throw new Error(`page ${id}: ${error.message}`);
  const one = (data ?? []).length === 1 ? data![0]!.id : null;
  fullId.set(id, one);
  return one;
};
const pageText = async (raw: string): Promise<string | null> => {
  const id = await resolveId(raw);
  if (!id) return null;
  if (textCache.has(id)) return textCache.get(id) ?? null;
  const { data, error } = await db.from("source_item").select("id, snapshot_path").eq("id", id).maybeSingle();
  if (error) throw new Error(`page ${id}: ${error.message}`);
  const t = data ? ((await readSnapshot(db as never, data.snapshot_path ?? null)) ?? "") : null;
  textCache.set(id, t);
  return t;
};
const seriesName = new Map<string, string>();
const nameOf = async (id: string) => {
  if (!seriesName.has(id)) {
    const { data, error } = await db.from("event_series").select("name").eq("id", id).maybeSingle();
    if (error) throw new Error(`series ${id}: ${error.message}`);
    seriesName.set(id, data?.name ?? "");
  }
  return seriesName.get(id) ?? "";
};

const tally = { cadence: 0, agenda: 0, skipped: 0, mismatch: 0 };
console.log(WRITE ? "WRITE" : "DRY RUN");

for (const c of cads) {
  const name = await nameOf(c.series);
  const skip = (why: string) => { console.log(`SKIP cadence [${c.file}] ${name || c.series.slice(0, 8)}: ${why}`); tally.skipped++; };
  if (!name) { skip("series not found"); continue; }
  if (!["annual", "biennial", "irregular", "one_off"].includes(c.cadence)) { skip(`cadence "${c.cadence}" not on the list`); continue; }
  if (!["words", "editions"].includes(c.basis)) { skip(`basis "${c.basis}" must be words or editions`); continue; }
  c.item = (c.item && (await resolveId(c.item))) || c.item;
  const text = c.item ? await pageText(c.item) : null;
  if (text === null) { skip(`page ${String(c.item)} not found (give the full page id)`); continue; }
  // Words joined with "…" (two places on the page): each part must be on the page.
  const parts = (c.words ?? "").split(/\s*(?:…|\.\.\.)\s*/).map((x) => x.trim()).filter((x) => x.length >= 3);
  if (!parts.length || !parts.every((q) => checkQuote({ pageText: text, quote: q }).found)) { skip(`words not on page ${c.item.slice(0, 8)}: "${c.words}"`); continue; }
  const { data: cur, error: curErr } = await db.from("event_series").select("cadence, cadence_basis, cadence_source_item_id").eq("id", c.series).maybeSingle();
  if (curErr) throw new Error(`series ${c.series}: ${curErr.message}`);
  if (cur?.cadence === c.cadence && cur.cadence_basis === c.basis && cur.cadence_source_item_id === c.item) { console.log(`unchanged cadence ${name}`); continue; }
  if (!WRITE) { console.log(`would set cadence ${name} → ${c.cadence} (${c.basis}) · page ${c.item.slice(0, 8)}: "${c.words}"`); tally.cadence++; continue; }
  const { error } = await db.rpc("set_series_cadence", { p_series_id: c.series, p_cadence: c.cadence, p_basis: c.basis, p_source_item_id: c.item, p_words: c.words, p_reason: "event-audit-2026-11-20" });
  if (error) { skip(error.message); continue; }
  console.log(`SET cadence ${name} → ${c.cadence} (${c.basis})`);
  tally.cadence++;
}

for (const a of ags) {
  const name = await nameOf(a.series);
  const tag = `${name || a.series.slice(0, 8)} ${a.year ?? ""}`.trim();
  const skip = (why: string) => { console.log(`SKIP programme [${a.file}] ${tag}: ${why}`); tally.skipped++; };
  if (!name) { skip("series not found"); continue; }
  if (a.read === false && a.published) { skip("published but not read: not checked"); continue; }
  let edition = a.edition ?? null;
  if (!edition) {
    if (!a.year) { skip("no edition and no year"); continue; }
    const { data, error } = await db.from("event_edition").select("id").eq("series_id", a.series).eq("year", a.year).neq("status", "cancelled");
    if (error) throw new Error(error.message);
    if ((data ?? []).length !== 1) { skip(`${(data ?? []).length} editions of ${a.year} in the app`); continue; }
    edition = data![0]!.id;
  } else {
    const { data, error } = await db.from("event_edition").select("id, series_id").eq("id", edition).maybeSingle();
    if (error) throw new Error(`edition ${edition}: ${error.message}`);
    if (!data) { skip(`edition ${edition.slice(0, 8)} not found`); continue; }
    if (data.series_id !== a.series) { skip(`edition ${edition.slice(0, 8)} is not of this series`); continue; }
  }
  if (!a.published && a.item) a.item = (await resolveId(a.item)) ?? null;
  let count: number | null = null;
  if (a.published) {
    if (!a.item) { skip("published programme without its page"); continue; }
    a.item = (await resolveId(a.item)) ?? a.item;
    if ((await pageText(a.item)) === null) { skip(`page ${a.item} not found (give the full page id)`); continue; }
    // S-local-110: only sessions with a drone topic count (the other agenda topics are not drone sessions).
    const { count: n, error } = await db.from("event_session").select("id", { count: "exact", head: true }).eq("edition_id", edition).neq("review_status", "undone").overlaps("topics", ["drones", "dfr", "docked_drones", "drone_autonomy", "public_safety_drones", "security_drones", "counter_drone"]);
    if (error) throw new Error(error.message);
    count = n ?? 0;
    // A zero would say "no drone sessions" when the researcher found some that are not rows in the app: not stored.
    if (count === 0 && (a.droneSessions ?? 0) > 0) { skip(`researcher found ${a.droneSessions} drone sessions, the app holds none (load the sessions first, or they have no titles)`); continue; }
    if ((a.droneSessions ?? 0) !== count) { console.log(`  NOTE ${tag}: agent counted ${a.droneSessions ?? 0} drone sessions, the app holds ${count} (stored ${count})`); tally.mismatch++; }
  }
  const what = a.published ? `published, ${count} drone sessions` : "not published";
  const { data: was, error: wasErr } = await db.from("event_agenda_check").select("published, drone_sessions, source_item_id").eq("edition_id", edition).maybeSingle();
  if (wasErr) throw new Error(`programme ${edition}: ${wasErr.message}`);
  if (was && was.published === a.published && was.drone_sessions === count && (was.source_item_id ?? null) === (a.item ?? null)) { console.log(`unchanged programme ${tag}`); continue; }
  if (!WRITE) { console.log(`would set programme ${tag}: ${what}${a.item ? ` · page ${a.item.slice(0, 8)}` : ""}`); tally.agenda++; continue; }
  const { error } = await db.rpc("set_agenda_check", { p_edition_id: edition, p_published: a.published, p_drone_sessions: count ?? undefined, p_source_item_id: a.item ?? undefined, p_note: a.note ?? undefined });
  if (error) { skip(error.message); continue; }
  console.log(`SET programme ${tag}: ${what}`);
  tally.agenda++;
}
console.log(`${WRITE ? "WRITE" : "DRY RUN"} SUMMARY: ${cads.length} cadence rows, ${ags.length} programme rows · ${WRITE ? "set" : "would set"} ${tally.cadence} cadence, ${tally.agenda} programme · skipped ${tally.skipped} · count differences ${tally.mismatch}`);
