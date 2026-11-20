/**
 * Owner, 20 Nov 2026 ("date of the last and the next edition that we need 100%"): edition dates from saved pages, through
 * the app's own set_edition_dates (audited, the page as its source), signed in as the delegated approver. Reads
 *   { dates: [{ edition, start, end?, city?, url?, item, words }] }
 * edition = the edition id; item = the saved page that states the dates; words = the page's own words giving them
 * (quote-checked against its saved text). The start year must be the edition's year (a different year is skipped: it is
 * another edition). city only when the page names it (else the stored city stays). A one-day event: end = start.
 * Dry run by default.
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/set-edition-dates.mts <file.json> [--write]
 */
import fs from "node:fs";
import { createHash } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

type Row = { edition: string; start: string; end?: string; city?: string; url?: string; item: string; words: string };
const [file = "", ...flags] = process.argv.slice(2);
if (!file) throw new Error("usage: set-edition-dates.mts <file.json> [--write]");
const WRITE = flags.includes("--write");
const rows: Row[] = (JSON.parse(fs.readFileSync(file, "utf8")) as { dates: Row[] }).dates;

const password = `${createHash("sha256").update("secura-p3-db-tests:approver").digest("hex").slice(0, 24)}Aa1!`;
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false } });
const { error: signErr } = await db.auth.signInWithPassword({ email: "p3-test-approver@flytbase.com", password });
if (signErr) throw signErr;
(globalThis as { __SEED_CLIENT__?: unknown }).__SEED_CLIENT__ = db;
const { readSnapshot } = await import("@/modules/extraction/server");
const { checkQuote } = await import("@/modules/extraction");

const ISO = /^\d{4}-\d{2}-\d{2}$/;
const tally = { set: 0, skipped: 0 };
console.log(WRITE ? "WRITE" : "DRY RUN");
for (const r of rows) {
  const tag = `${r.edition.slice(0, 8)} ${r.start}${r.end ? `→${r.end}` : ""}`;
  const skip = (why: string) => { console.log(`SKIP ${tag}: ${why}`); tally.skipped++; };
  if (!ISO.test(r.start) || (r.end && !ISO.test(r.end))) { skip("dates must be yyyy-mm-dd"); continue; }
  if (r.end && r.end < r.start) { skip("end before start"); continue; }
  const { data: ed, error: edErr } = await db.from("event_edition").select("id, year, start_date, end_date, event_series(name)").eq("id", r.edition).maybeSingle();
  if (edErr) throw new Error(`edition ${r.edition}: ${edErr.message}`);
  if (!ed) { skip("edition not found"); continue; }
  const name = `${(ed as unknown as { event_series: { name: string } | null }).event_series?.name ?? "?"} ${ed.year ?? ""}`.trim();
  if (ed.year && Number(r.start.slice(0, 4)) !== ed.year) { skip(`${name}: start year ${r.start.slice(0, 4)} is not the edition's year`); continue; }
  const { data: it, error: itErr } = await db.from("source_item").select("id, snapshot_path").eq("id", r.item).maybeSingle();
  if (itErr) throw new Error(`page ${r.item}: ${itErr.message}`);
  if (!it) { skip(`${name}: page ${r.item.slice(0, 8)} not found`); continue; }
  const text = (await readSnapshot(db as never, it.snapshot_path ?? null)) ?? "";
  if (!r.words?.trim() || !checkQuote({ pageText: text, quote: r.words }).found) { skip(`${name}: words not on page ${r.item.slice(0, 8)}: "${r.words}"`); continue; }
  if (r.city && !checkQuote({ pageText: text, quote: r.city }).found) { skip(`${name}: city "${r.city}" not on page ${r.item.slice(0, 8)}`); continue; }
  const was = ed.start_date ? `${ed.start_date}${ed.end_date ? `→${ed.end_date}` : ""}` : "no dates";
  if (!WRITE) { console.log(`would set ${name} [${tag}] (was ${was}) · page ${r.item.slice(0, 8)}: "${r.words}"`); tally.set++; continue; }
  const { error } = await db.rpc("set_edition_dates", { p_edition_id: r.edition, p_start: r.start, p_end: r.end ?? r.start, p_city: r.city ?? undefined, p_url: r.url ?? undefined, p_source_item_id: r.item });
  if (error) { skip(`${name}: ${error.message}`); continue; }
  console.log(`SET ${name} [${tag}] (was ${was}) · page ${r.item.slice(0, 8)}`);
  tally.set++;
}
console.log(`${WRITE ? "WRITE" : "DRY RUN"} SUMMARY: ${rows.length} rows · ${WRITE ? "set" : "would set"} ${tally.set} · skipped ${tally.skipped}`);
