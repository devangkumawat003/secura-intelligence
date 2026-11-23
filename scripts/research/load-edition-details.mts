/**
 * S-local-93 (owner, 19 Nov 2026: "Website, Organiser, Speaker slots ... why is this data not added to app per event";
 * approved "yes"): event details from docs/research/logs/event-scale-2026-11-19/batch-*-details.json into the app,
 * signed in as the delegated approver. Each row: the saved page ("item") must exist, its words must be on the saved
 * text (checkQuote) and the value must match the words and the page (events/rules/details.ts), or the row is skipped
 * and reported. An organiser that is an account we hold with exactly that name is linked (organiser_account_id). An
 * "event" row finds the series' edition of that year, or adds it to that series from a mention of the event name on the page (create_edition), as the figures
 * loader does. Every detail is written Pending review (add_edition_detail).
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/load-edition-details.mts <details.json…> [--write]
 */
import fs from "node:fs";
import { createHash } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

type Det = {
  edition?: string;
  event?: { series: string; year: number; name: string };
  item: string;
  field: string;
  value: string;
  words: string;
};
const args = process.argv.slice(2);
const WRITE = args.includes("--write");
const files = args.filter((a) => !a.startsWith("--"));
const dets: Array<Det & { file: string }> = files.flatMap((f) => (JSON.parse(fs.readFileSync(f, "utf8")).details as Det[]).map((x) => ({ ...x, file: f.split("/").pop() ?? f })));
const FIELDS = new Set(["website", "organiser", "venue", "cfs_url", "cfs_deadline", "start_date", "end_date"]);
/** Dates that passed the checks, per edition, with their page (S-local-93b: set on the edition when it has none). */
const datesFor = new Map<string, { start?: string; end?: string; item: string }>();

const password = `${createHash("sha256").update("secura-p3-db-tests:approver").digest("hex").slice(0, 24)}Aa1!`;
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false } });
const { error: signErr } = await db.auth.signInWithPassword({ email: "p3-test-approver@flytbase.com", password });
if (signErr) throw signErr;
(globalThis as { __SEED_CLIENT__?: unknown }).__SEED_CLIENT__ = db;

const { readSnapshot } = await import("@/modules/extraction/server");
const { checkQuote } = await import("@/modules/extraction");
const { checkDetail } = await import("@/modules/events");

const texts = new Map<string, string | null>();
async function textOf(id: string): Promise<string | null> {
  if (texts.has(id)) return texts.get(id) ?? null;
  const { data: it, error } = await db.from("source_item").select("snapshot_path").eq("id", id).maybeSingle();
  if (error) throw new Error(`page ${id}: ${error.message}`);
  const t = it ? ((await readSnapshot(db as never, it.snapshot_path ?? null)) ?? "") : null;
  texts.set(id, t);
  return t;
}
const editionOf = new Map<string, string | null>();
async function resolveEvent(ev: NonNullable<Det["event"]>, item: string, text: string, report: string[]): Promise<string | null> {
  const key = `${ev.series}:${ev.year}`;
  if (editionOf.has(key)) return editionOf.get(key) ?? null;
  const { data: eds, error } = await db.from("event_edition").select("id, year, start_date").eq("series_id", ev.series);
  if (error) throw new Error(`editions of ${ev.series}: ${error.message}`);
  const hit = (eds ?? []).find((e) => e.year === ev.year || (e.start_date ?? "").startsWith(String(ev.year)));
  if (hit) { editionOf.set(key, hit.id); return hit.id; }
  if (!WRITE) { report.push(`new edition: "${ev.name}" ${ev.year} from page ${item}`); editionOf.set(key, null); return null; }
  // The series is known: the edition is added to that series (create_edition) from a mention of the event name on
  // the page, never through name matching (which made a second series when the page wrote the name differently).
  const named = checkQuote({ pageText: text, quote: ev.name });
  if (!named.found) { report.push(`SKIP edition "${ev.name}" ${ev.year}: the event name is not on page ${item}`); editionOf.set(key, null); return null; }
  const { data: m, error: mErr } = await db.rpc("add_mention", { p_entity_kind: "event", p_raw_text: text.slice(named.start, named.end), p_source_item_id: item, p_context: { year: ev.year } } as never);
  const mention = (m as Array<{ mention_id: string }> | null)?.[0]?.mention_id;
  if (mErr || !mention) { report.push(`SKIP edition "${ev.name}" ${ev.year}: mention: ${mErr?.message ?? "no row"}`); editionOf.set(key, null); return null; }
  const { data: newId, error: cErr } = await db.rpc("create_edition", { p_series_id: ev.series, p_edition_label: String(ev.year), p_year: ev.year, p_mention_id: mention } as never);
  if (cErr || !newId) { report.push(`SKIP edition "${ev.name}" ${ev.year}: create_edition: ${cErr?.message ?? "no id"}`); editionOf.set(key, null); return null; }
  report.push(`ADDED edition ${ev.year} of series ${ev.series} from page ${item}`);
  editionOf.set(key, newId as unknown as string);
  return newId as unknown as string;
}

// FlytBase / NestGen is us: never a research row (owner, memory "FlytBase is us").
const OURS = /nestgen|flytbase/i;
const seriesNameOf = new Map<string, string>();
async function isOurs(f: Det): Promise<boolean> {
  if (f.event) return OURS.test(f.event.name);
  if (!f.edition) return false;
  if (!seriesNameOf.has(f.edition)) {
    const { data, error } = await db.from("event_edition").select("event_series(name)").eq("id", f.edition).maybeSingle();
    if (error) throw new Error(`edition ${f.edition}: ${error.message}`);
    seriesNameOf.set(f.edition, (data?.event_series as { name?: string } | null)?.name ?? "");
  }
  return OURS.test(seriesNameOf.get(f.edition) ?? "");
}

const urls = new Map<string, string>();
async function urlOf(id: string): Promise<string> {
  if (!urls.has(id)) {
    const { data, error } = await db.from("source_item").select("url").eq("id", id).maybeSingle();
    if (error) throw new Error(`page ${id}: ${error.message}`);
    urls.set(id, data?.url ?? "");
  }
  return urls.get(id) ?? "";
}
async function organiserAccount(name: string): Promise<string | null> {
  const { data, error } = await db.from("account").select("id").ilike("canonical_name", name.replace(/[%_]/g, "\\$&")).is("merged_into_id", null).limit(2);
  if (error) throw new Error(`account ${name}: ${error.message}`);
  return data?.length === 1 ? (data[0]?.id ?? null) : null;
}

const report: string[] = [];
let ok = 0, skipped = 0, written = 0, linked = 0;
for (const d of dets) {
  const tag = `${d.file} ${d.field} "${String(d.value).slice(0, 70)}"`;
  if (!FIELDS.has(d.field)) { report.push(`SKIP ${tag}: unknown field`); skipped++; continue; }
  if (await isOurs(d)) { report.push(`SKIP ${tag}: our own event (FlytBase / NestGen)`); skipped++; continue; }
  const text = await textOf(d.item);
  if (text === null) { report.push(`SKIP ${tag}: page ${d.item} not saved`); skipped++; continue; }
  if (!checkQuote({ pageText: text, quote: d.words }).found) { report.push(`SKIP ${tag}: words not on page ${d.item}: "${d.words.slice(0, 90)}"`); skipped++; continue; }
  const c = checkDetail({ field: d.field as never, value: d.value, words: d.words, pageUrl: await urlOf(d.item) });
  if (!c.ok) { report.push(`SKIP ${tag}: ${c.reason} (page ${await urlOf(d.item)}): "${d.words.slice(0, 90)}"`); skipped++; continue; }
  // A website should be the event's own site, not a news post, press release or file (owner, 19 Nov 2026: ISC West).
  if (d.field === "website" && /(\/news\/|\/nieuws\/|\/aktuelles\/|\/actualites?\/|\/noticias?\/|\/press|\/presse|\/blog\/|\/article|\/\d{4}\/\d{2}\/|\.pdf($|\?)|\.docx?($|\?)|web\.archive\.org)/i.test(d.value))
    report.push(`NOTE ${tag}: looks like a news, press or file address, not the event's own site; check it`);
  const editionId = d.edition ?? (d.event ? await resolveEvent(d.event, d.item, text, report) : null);
  if (!editionId) { if (WRITE) skipped++; else ok++; continue; }
  ok++;
  const orgAccount = d.field === "organiser" ? await organiserAccount(d.value.trim()) : null;
  if (orgAccount) { linked++; report.push(`LINK organiser "${d.value}" → account ${orgAccount}`); }
  if (d.field === "start_date" || d.field === "end_date") {
    const cur = datesFor.get(editionId) ?? { item: d.item };
    if (d.field === "start_date") { cur.start = d.value; cur.item = d.item; } else cur.end = d.value;
    datesFor.set(editionId, cur);
  }
  if (!WRITE) continue;
  const { error } = await db.rpc("add_edition_detail" as never, {
    p_edition_id: editionId, p_field: d.field, p_value: d.value, p_source_item_id: d.item, p_words: d.words,
    p_organiser_account_id: orgAccount, p_review_status: "kept", // owner, 23 Nov 2026: written kept
  } as never);
  if (error) { report.push(`FAIL ${tag}: ${error.message}`); skipped++; continue; }
  written++;
}
// S-local-93b: an edition with no date takes the dates research proved (set_edition_dates, the page as lineage). An
// edition that already has a date keeps it; a different researched date is reported for a person to check.
let datesSet = 0, conflicts = 0;
for (const [editionId, dt] of datesFor) {
  if (!dt.start) { report.push(`DATES edition ${editionId}: end date ${dt.end} without a start date, not set`); continue; }
  if (dt.end && dt.end < dt.start) { report.push(`DATES edition ${editionId}: end ${dt.end} before start ${dt.start}, not set`); continue; }
  const { data: e, error } = await db.from("event_edition").select("start_date, end_date, edition_label").eq("id", editionId).single();
  if (error) throw new Error(`edition ${editionId}: ${error.message}`);
  if (e.start_date) {
    if (e.start_date !== dt.start || (dt.end && e.end_date && e.end_date !== dt.end)) { conflicts++; report.push(`CONFLICT ${e.edition_label}: app has ${e.start_date}${e.end_date ? `–${e.end_date}` : ""}, page ${dt.item} says ${dt.start}${dt.end ? `–${dt.end}` : ""}; left as is`); }
    continue;
  }
  if (!WRITE) { datesSet++; report.push(`DATES ${e.edition_label}: would set ${dt.start}${dt.end ? `–${dt.end}` : ""}`); continue; }
  const r = await db.rpc("set_edition_dates" as never, { p_edition_id: editionId, p_start: dt.start, p_end: dt.end ?? null, p_source_item_id: dt.item } as never);
  if (r.error) { report.push(`FAIL dates ${e.edition_label}: ${r.error.message}`); continue; }
  datesSet++;
  report.push(`DATES ${e.edition_label}: set ${dt.start}${dt.end ? `–${dt.end}` : ""}`);
}
console.log(report.join("\n"));
console.log(`\nDates: ${datesSet} editions ${WRITE ? "dated" : "would be dated"} · ${conflicts} differ from the app's date (left as is)`);
console.log(`\n${dets.length} details · ${ok} pass the checks · ${linked} organisers linked to an account · ${skipped} skipped${WRITE ? ` · ${written} written Pending review` : " · dry run (add --write)"}`);
process.exit(0);
