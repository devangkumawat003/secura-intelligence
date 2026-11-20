/**
 * English names for every event series (owner, 18 Nov 2026: "english names i prefer … yes do all 1,2,3").
 * Reads docs/research/logs/events-2026-11-18/series-english-names.tsv (series_id, current name, proposed English name,
 * source, country, note). For each row whose proposed name differs from the current one:
 *   - name    := the English name
 *   - aliases := aliases + the old name (only if not already there), so the event is still found by its own name
 * The duplicates removed by merge-event-series.mts: their old names (from the list) are added to the keeper's aliases.
 * Every other field is left alone. There is no update RPC for an event series name (only set_series_segments), so this
 * runs as the service-role job client and prints every change.
 * Skipped, and printed:
 *   - the duplicates that scripts/research/merge-event-series.mts removes (they merge into their keeper);
 *   - rows whose name in the database no longer matches the list's "current name" (stale list), unless it already is the
 *     English name (then only the old name is added to aliases if missing, e.g. INTERPOL renamed by the merge script);
 *   - the pairs listed below as one event (MERGE_CANDIDATES): they are left for a merge, not renamed;
 *   - any rename that would give two remaining series the same name (case-insensitive).
 * Dry run by default.
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/rename-series-english.mts [--write]
 */
import fs from "node:fs";
import { jobDb } from "@/modules/collectors/server/db";

const db = jobDb();
const WRITE = process.argv.includes("--write");
const TSV = "docs/research/logs/events-2026-11-18/series-english-names.tsv";
const MERGE_FILE = "scripts/research/merge-event-series.mts";
// Same event saved twice (no rename; list for a merge). [keeper, duplicate, label]
const MERGE_CANDIDATES: [string, string, string][] = [
  ["019b1267", "e3e017d9", "High-level conference of Western Balkans and EU customs directors (Serbian/Montenegrin and Macedonian spellings)"],
];

const unesc = (s: string) => s.replace(/\\n/g, "\n").replace(/\\t/g, "\t");
const say = (s: string) => console.log(s);

// Duplicates removed by the merge script: the second id of each PAIRS row.
const mergeSrc = fs.readFileSync(MERGE_FILE, "utf8");
const pairBlock = mergeSrc.slice(mergeSrc.indexOf("const PAIRS"), mergeSrc.indexOf("];", mergeSrc.indexOf("const PAIRS")));
const pairs = [...pairBlock.matchAll(/\["([0-9a-f-]{36})",\s*"([0-9a-f-]{36})"/g)].map((m) => [m[1] as string, m[2] as string] as const);
const removed = new Set(pairs.map(([, d]) => d));
const keeperOf = new Map(pairs.map(([k, d]) => [d, k]));
const mergeHeld = new Set(MERGE_CANDIDATES.flatMap(([a, b]) => [a, b]));

type Row = { id: string; current: string; proposed: string; source: string; country: string };
const rows: Row[] = fs.readFileSync(TSV, "utf8").split("\n").slice(1).filter((l) => l.trim()).map((l) => {
  const [id = "", current = "", proposed = "", source = "", country = ""] = l.split("\t");
  return { id, current: unesc(current), proposed: unesc(proposed), source, country };
});

const all: { id: string; name: string; aliases: string[] }[] = [];
for (let from = 0; ; from += 1000) {
  const { data, error } = await db.from("event_series").select("id, name, aliases").order("id").range(from, from + 999);
  if (error) throw error;
  all.push(...(data ?? []));
  if ((data ?? []).length < 1000) break;
}
const byId = new Map(all.map((s) => [s.id, s]));

// Final names of every series that stays, to catch two series ending with the same name.
const finalName = new Map<string, string>();
for (const s of all) if (!removed.has(s.id)) finalName.set(s.id, s.name);
const plan: Row[] = [];
const extraAliases = new Map<string, string[]>(); // series id → old names to add to aliases
let same = 0, stale = 0, dup = 0, held = 0, missing = 0;
for (const r of rows) {
  const s = byId.get(r.id);
  if (!s && !removed.has(r.id)) { missing++; say(`SKIP missing series ${r.id} "${r.current}"`); continue; }
  if (removed.has(r.id)) {
    dup++;
    const k = keeperOf.get(r.id);
    if (k) extraAliases.set(k, [...(extraAliases.get(k) ?? []), r.current]);
    continue;
  }
  if (!s) continue;
  if (r.proposed === r.current) { same++; continue; }
  if (s.name === r.proposed) { extraAliases.set(r.id, [...(extraAliases.get(r.id) ?? []), r.current]); same++; continue; }
  if (s.name !== r.current) { stale++; say(`SKIP stale ${r.id}: database name "${s.name}" ≠ list "${r.current}"`); continue; }
  if (mergeHeld.has(r.id.slice(0, 8))) { held++; continue; }
  plan.push(r);
  finalName.set(r.id, r.proposed);
}
const seen = new Map<string, string[]>();
for (const [id, n] of finalName) { const k = n.trim().toLowerCase(); seen.set(k, [...(seen.get(k) ?? []), id]); }
const clash = new Set([...seen.values()].filter((ids) => ids.length > 1).flat());
for (const ids of [...seen.values()].filter((v) => v.length > 1)) say(`CLASH same name "${finalName.get(ids[0]!)}": ${ids.join(", ")} (not renamed)`);

let done = 0, failed = 0;
for (const r of plan) {
  if (clash.has(r.id)) continue;
  const s = byId.get(r.id)!; // present: checked above
  const aliases = s.aliases.includes(s.name) ? s.aliases : [...s.aliases, s.name];
  say(`rename ${r.id} [${r.country}] (${r.source}) "${s.name.replace(/\n/g, " ")}" → "${r.proposed}"${aliases.length > s.aliases.length ? "; alias + old name" : ""}`);
  if (WRITE) {
    const u = await db.from("event_series").update({ name: r.proposed, aliases } as never).eq("id", r.id);
    if (u.error) { failed++; say(`  FAIL: ${u.error.message}`); continue; }
  }
  done++;
}
let aliasOnly = 0;
const renamed = new Set(plan.filter((r) => !clash.has(r.id)).map((r) => r.id));
for (const [id, names] of extraAliases) {
  const s = byId.get(id);
  if (!s) { say(`SKIP aliases for missing keeper ${id}`); continue; }
  // A keeper also renamed above already has its new aliases written; read them back before adding.
  let cur = s.aliases;
  if (renamed.has(id) && !cur.includes(s.name)) cur = [...cur, s.name];
  const add = [...new Set(names)].filter((n) => n !== s.name && !cur.includes(n) && n !== finalName.get(id));
  if (!add.length) continue;
  say(`aliases ${id} "${(finalName.get(id) ?? s.name).replace(/\n/g, " ")}": + ${add.map((n) => `"${n.replace(/\n/g, " ")}"`).join(", ")}`);
  if (WRITE) {
    const u = await db.from("event_series").update({ aliases: [...cur, ...add] } as never).eq("id", id);
    if (u.error) { failed++; say(`  FAIL: ${u.error.message}`); continue; }
  }
  aliasOnly++;
}
say("");
for (const [a, b, label] of MERGE_CANDIDATES) say(`MERGE CANDIDATE (not renamed): ${a} + ${b}: ${label}`);
say(`${WRITE ? "renamed" : "would rename"} ${done}; ${WRITE ? "aliases added on" : "would add aliases on"} ${aliasOnly} more${failed ? `, ${failed} failed` : ""}; unchanged ${same}; merge duplicates skipped ${dup}; held for merge ${held}; stale ${stale}; missing ${missing}; clashes ${clash.size}`);
process.exit(0);
