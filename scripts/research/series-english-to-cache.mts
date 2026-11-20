/**
 * English for every event series name, into the S-local-70 English cache (owner, 18 Nov 2026: "english names i prefer";
 * plan change the same day: keep the original names, screens show the English first and the original under it).
 * The series names are NOT changed. Reads docs/research/logs/events-2026-11-18/series-english-names.tsv and builds
 * save_text_translations rows keyed by the series name as it is in the database:
 *   official / translation          → { original: name, english: proposed name, is_english: false }
 *   already English / proper name   → { original: name, english: null,          is_english: true }
 *   merge duplicate                 → skipped (removed by merge-event-series.mts)
 * A series whose database name changed since the list was made (e.g. INTERPOL, renamed by the merge script) is
 * printed; if its new name is the proposed English name it is saved as already English.
 * Signs in as the delegated approver (save_text_translations needs evidence.write). Dry run by default; --write saves.
 * If text_translation does not exist yet, the script prints the rows and says S-local-70 must be applied first.
 *   npx tsx --env-file=.env.local scripts/research/series-english-to-cache.mts [--write]
 */
import fs from "node:fs";
import { createHash } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

const WRITE = process.argv.includes("--write");
const TSV = "docs/research/logs/events-2026-11-18/series-english-names.tsv";
const MODEL = "research-names-v1 (official name or translation, 18 Nov 2026)";
const say = (s: string) => console.log(s);
// Same key as src/modules/extraction/rules/text-key.ts normalizeForKey + server/text-translations.ts textHash.
const normalizeForKey = (t: string) => t.normalize("NFKC").replace(/\s+/g, " ").trim();
const textHash = (t: string) => createHash("sha256").update(normalizeForKey(t)).digest("hex");
const unesc = (s: string) => s.replace(/\\n/g, "\n").replace(/\\t/g, "\t");

const password = `${createHash("sha256").update("secura-p3-db-tests:approver").digest("hex").slice(0, 24)}Aa1!`;
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false } });
const { error: signErr } = await db.auth.signInWithPassword({ email: "p3-test-approver@flytbase.com", password });
if (signErr) throw signErr;

type Row = { id: string; current: string; proposed: string; source: string; country: string };
const list: Row[] = fs.readFileSync(TSV, "utf8").split("\n").slice(1).filter((l) => l.trim()).map((l) => {
  const [id = "", current = "", proposed = "", source = "", country = ""] = l.split("\t");
  return { id, current: unesc(current), proposed: unesc(proposed), source, country };
});

const names = new Map<string, string>();
for (let from = 0; ; from += 1000) {
  const { data, error } = await db.from("event_series").select("id, name").order("id").range(from, from + 999);
  if (error) throw new Error(`event_series: ${error.message}`);
  for (const s of data ?? []) names.set(s.id, s.name);
  if ((data ?? []).length < 1000) break;
}

type Out = { hash: string; original: string; english: string | null; is_english: boolean };
const rows = new Map<string, Out>();
let translated = 0, english = 0, skippedDup = 0, gone = 0, changed = 0;
for (const r of list) {
  if (r.source === "merge duplicate") { skippedDup++; continue; }
  const name = names.get(r.id);
  if (name === undefined) { gone++; say(`SKIP series no longer in the database: ${r.id} "${r.current}"`); continue; }
  const isEnglish = r.source === "already English" || r.source === "proper name (kept)";
  if (name !== r.current) {
    changed++;
    if (name === r.proposed) { say(`NOTE ${r.id}: already renamed to "${name}"; saved as already English`); rows.set(textHash(name), { hash: textHash(name), original: normalizeForKey(name), english: null, is_english: true }); english++; continue; }
    say(`SKIP ${r.id}: database name "${name}" ≠ list "${r.current}"`);
    continue;
  }
  const hash = textHash(name);
  const out: Out = isEnglish ? { hash, original: normalizeForKey(name), english: null, is_english: true } : { hash, original: normalizeForKey(name), english: r.proposed, is_english: false };
  const prev = rows.get(hash);
  if (prev && prev.english !== out.english) say(`NOTE same text, two Englishes: "${out.original}" → "${prev.english}" kept, "${out.english}" dropped`);
  if (prev) continue;
  rows.set(hash, out);
  if (isEnglish) english++; else translated++;
  say(isEnglish ? `english  [${r.country}] "${out.original}"` : `translate [${r.country}] (${r.source}) "${out.original}" → "${r.proposed}"`);
}

// Does the cache exist yet (S-local-70)?
const probe = await db.from("text_translation").select("text_hash", { count: "exact", head: true });
const tableReady = !probe.error;
let already = 0;
if (tableReady) {
  const hashes = [...rows.keys()];
  for (let i = 0; i < hashes.length; i += 200) {
    const { data } = await db.from("text_translation").select("text_hash, english, is_english").in("text_hash", hashes.slice(i, i + 200));
    for (const h of data ?? []) { already++; const o = rows.get(h.text_hash); if (o && (o.english !== h.english || o.is_english !== h.is_english)) say(`REPLACE cached "${o.original}": "${h.english ?? "(English)"}" → "${o.english ?? "(English)"}"`); }
  }
}
say("");
say(`${rows.size} rows: ${translated} translated, ${english} already English; merge duplicates skipped ${skippedDup}; gone ${gone}; renamed since the list ${changed}; already in the cache ${already}`);
if (!tableReady) { say(`text_translation is not readable (${probe.error?.message}): S-local-70 must be applied first. Nothing saved.`); process.exit(0); }
if (!WRITE) { say("Dry run: nothing saved. Run with --write to save."); process.exit(0); }
const all = [...rows.values()];
let saved = 0;
for (let i = 0; i < all.length; i += 200) {
  const { data, error } = await db.rpc("save_text_translations", { p_rows: all.slice(i, i + 200), p_model: MODEL });
  if (error) { say(`FAIL batch ${i / 200 + 1}: ${error.message}`); continue; }
  saved += Number(data ?? 0);
}
say(`saved ${saved}`);
process.exit(0);
