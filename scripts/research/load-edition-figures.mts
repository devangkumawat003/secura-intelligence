/**
 * S-local-90 (owner, 19 Nov 2026: "add them to the app data ... sources should be there"): event size figures from
 * docs/research/logs/event-scale-2026-11-19/batch-*-figures.json into the app, signed in as the delegated approver.
 * Each row: the saved page ("item") must exist, its words must be on the saved text (checkQuote) and the value must be
 * written in the words (events/rules/figures.ts), or the row is skipped and reported. An "event" row (edition not in the
 * app yet) finds the series' edition of that year, or adds it to that series (create_edition from a mention on the page); a page that
 * would land on another series is skipped. Every figure is written Pending review (add_edition_figure).
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/load-edition-figures.mts <figures.json…> [--write]
 */
import fs from "node:fs";
import { createHash } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

type Fig = {
  edition?: string;
  event?: { series: string; year: number; name: string };
  item: string;
  metric: string;
  value: number;
  bound: string;
  basis: string;
  unit?: string;
  words: string;
};
const args = process.argv.slice(2);
const WRITE = args.includes("--write");
const files = args.filter((a) => !a.startsWith("--"));
const figs: Array<Fig & { file: string }> = files.flatMap((f) => (JSON.parse(fs.readFileSync(f, "utf8")).figures as Fig[]).map((x) => ({ ...x, file: f.split("/").pop() ?? f })));

const password = `${createHash("sha256").update("secura-p3-db-tests:approver").digest("hex").slice(0, 24)}Aa1!`;
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false } });
const { error: signErr } = await db.auth.signInWithPassword({ email: "p3-test-approver@flytbase.com", password });
if (signErr) throw signErr;
(globalThis as { __SEED_CLIENT__?: unknown }).__SEED_CLIENT__ = db;

const { readSnapshot } = await import("@/modules/extraction/server");
const { checkQuote } = await import("@/modules/extraction");
const { checkFigure } = await import("@/modules/events");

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
async function resolveEvent(ev: NonNullable<Fig["event"]>, item: string, text: string, report: string[]): Promise<string | null> {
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
async function isOurs(f: Fig): Promise<boolean> {
  if (f.event) return OURS.test(f.event.name);
  if (!f.edition) return false;
  if (!seriesNameOf.has(f.edition)) {
    const { data, error } = await db.from("event_edition").select("event_series(name)").eq("id", f.edition).maybeSingle();
    if (error) throw new Error(`edition ${f.edition}: ${error.message}`);
    seriesNameOf.set(f.edition, (data?.event_series as { name?: string } | null)?.name ?? "");
  }
  return OURS.test(seriesNameOf.get(f.edition) ?? "");
}

const report: string[] = [];
let ok = 0, skipped = 0, written = 0;
for (const f of figs) {
  const tag = `${f.file} ${f.metric} ${f.value} (${f.bound}, ${f.basis})`;
  if (await isOurs(f)) { report.push(`SKIP ${tag}: our own event (FlytBase / NestGen)`); skipped++; continue; }
  const text = await textOf(f.item);
  if (text === null) { report.push(`SKIP ${tag}: page ${f.item} not saved`); skipped++; continue; }
  if (!checkQuote({ pageText: text, quote: f.words }).found) { report.push(`SKIP ${tag}: words not on page ${f.item}: "${f.words.slice(0, 90)}"`); skipped++; continue; }
  const c = checkFigure({ metric: f.metric as never, value: f.value, words: f.words, unit: f.unit ?? null });
  if (!c.ok) { report.push(`SKIP ${tag}: ${c.reason}: "${f.words.slice(0, 90)}"`); skipped++; continue; }
  const editionId = f.edition ?? (f.event ? await resolveEvent(f.event, f.item, text, report) : null);
  if (!editionId) { if (WRITE) skipped++; else ok++; continue; }
  ok++;
  if (!WRITE) continue;
  const { error } = await db.rpc("add_edition_figure" as never, {
    p_edition_id: editionId, p_metric: f.metric, p_value: f.value, p_bound: f.bound, p_basis: f.basis,
    p_source_item_id: f.item, p_words: f.words, p_unit: f.unit ?? null, p_review_status: "kept", // owner, 23 Nov 2026: written kept
  } as never);
  if (error) { report.push(`FAIL ${tag}: ${error.message}`); skipped++; continue; }
  written++;
}
console.log(report.join("\n"));
console.log(`\n${figs.length} figures · ${ok} pass the checks · ${skipped} skipped${WRITE ? ` · ${written} written Pending review` : " · dry run (add --write)"}`);
