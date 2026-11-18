/**
 * Re-sort the pages sorted as noise with word sort v2 (remediation plan Phase 4 item 3, S-local-75): the page's own
 * language (else every language's words), dock products alone, drone tender codes (CPV 35613xxx) always relevant.
 * A page that is no longer noise goes back into the reader queue (v_ai_reader_queue drops its pre-read 'noise' skip).
 *
 *   npx tsx --env-file=.env.local scripts/dev/resort-noise.mts              dry run: counts what would change
 *   RESORT_CONFIRM=yes npx tsx --env-file=.env.local scripts/dev/resort-noise.mts --write
 *
 * Reads with the service role; writes only through resort_page_triage (audited, word sort only, never a person's
 * status). Re-runnable: pages already at v2 are skipped.
 */
import { createClient } from "@supabase/supabase-js";
import { WORD_SORT_VERSION, wordSort } from "../../src/modules/collectors/rules/word-sort";

const write = process.argv.includes("--write");
if (write && process.env.RESORT_CONFIRM !== "yes") throw new Error("Set RESORT_CONFIRM=yes to write the re-sort.");
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "", process.env.SUPABASE_SERVICE_ROLE_KEY ?? "", { auth: { persistSession: false } });

type Page = { id: string; language: string | null; snapshot_path: string | null; title: string | null };

async function noisePages(): Promise<string[]> {
  const ids: string[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await db.from("page_triage").select("source_item_id").eq("word_sort", "noise").lt("sort_rule_version", WORD_SORT_VERSION).order("source_item_id").range(from, from + 999);
    if (error) throw new Error(`page_triage: ${error.message}`);
    ids.push(...(data ?? []).map((r) => r.source_item_id as string));
    if (!data || data.length < 1000) return ids;
  }
}

async function chunked<T>(ids: string[], size: number, f: (part: string[]) => Promise<T[]>): Promise<T[]> {
  const out: T[] = [];
  for (let i = 0; i < ids.length; i += size) out.push(...(await f(ids.slice(i, i + size))));
  return out;
}

const ids = await noisePages();
console.log(`noise pages at word sort v1: ${ids.length}`);
const pages = await chunked(ids, 200, async (part) => {
  const { data, error } = await db.from("source_item").select("id, language, snapshot_path, title").in("id", part);
  if (error) throw new Error(`source_item: ${error.message}`);
  return (data ?? []) as Page[];
});
const records = new Map<string, { register: string; cpv: string[] }>();
for (const r of await chunked(ids, 200, async (part) => {
  const { data } = await db.from("register_record").select("source_item_id, register, cpv_codes").in("source_item_id", part);
  return (data ?? []) as { source_item_id: string; register: string; cpv_codes: string[] | null }[];
}))
  records.set(r.source_item_id, { register: r.register, cpv: r.cpv_codes ?? [] });
// The feed language (v1 used it alone; v2 keeps it next to the page's language).
const feedLang = new Map<string, string | null>();
for (const h of await chunked(ids, 200, async (part) => {
  const { data } = await db.from("feed_hit").select("source_item_id, found_at, feed:feed_id(language)").in("source_item_id", part).order("found_at");
  return (data ?? []) as unknown as { source_item_id: string; feed: { language: string | null } | null }[];
}))
  if (!feedLang.has(h.source_item_id)) feedLang.set(h.source_item_id, h.feed?.language ?? null);

type Change = { id: string; word_sort: "relevant" | "maybe" | "noise"; kind: string };
const changes: Change[] = [];
/** Still noise under v2: stamped v2 too, so a re-run skips them. */
const stillNoise: string[] = [];
const kinds = new Map<string, number>();
let unreadable = 0;
let i = 0;
async function one(p: Page) {
  if (!p.snapshot_path) {
    unreadable += 1;
    return;
  }
  const file = (await db.storage.from("snapshots").download(p.snapshot_path)).data;
  if (!file) {
    unreadable += 1;
    return;
  }
  const text = await file.text();
  const rec = records.get(p.id);
  const fl = feedLang.get(p.id) ?? null;
  const s = wordSort(text, rec ? null : p.language ? [p.language, fl] : null, null, { cpvCodes: rec?.cpv ?? null });
  if (s.sort === "noise") {
    stillNoise.push(p.id);
    return;
  }
  const kind = rec
    ? s.cpvHit
      ? `register ${rec.register}: drone tender code`
      : s.productHits.length
        ? `register ${rec.register}: dock product`
        : `register ${rec.register}: drone words`
    : s.productHits.length && !s.droneHits.length
      ? "dock product page"
      : p.language
        ? `${s.sort} story (page language ${p.language})`
        : `${s.sort} story (no page language)`;
  const k = rec ? kind : kind.replace(/ \(.*\)$/, "") + (p.language && fl && p.language.slice(0, 2) !== fl.slice(0, 2) ? " in another language than its feed" : p.language ? "" : " with no page language");
  kinds.set(k, (kinds.get(k) ?? 0) + 1);
  changes.push({ id: p.id, word_sort: s.sort, kind: k });
}
const queue = [...pages];
await Promise.all(
  Array.from({ length: 8 }, async () => {
    for (let p = queue.shift(); p; p = queue.shift()) {
      await one(p);
      if (++i % 1000 === 0) console.log(`  … ${i} of ${pages.length}`);
    }
  }),
);

console.log(`\nwould leave noise: ${changes.length} of ${pages.length} (${unreadable} had no saved text)`);
for (const [k, n] of [...kinds].sort((a, b) => b[1] - a[1])) console.log(`  ${String(n).padStart(5)}  ${k}`);
const bySort = changes.reduce<Record<string, number>>((m, c) => ((m[c.word_sort] = (m[c.word_sort] ?? 0) + 1), m), {});
console.log("  by new sort:", bySort);

if (!write) {
  console.log("\nDry run. Write with RESORT_CONFIRM=yes … --write");
} else {
  let changed = 0;
  const all = [...changes.map(({ id, word_sort }) => ({ id, word_sort })), ...stillNoise.map((id) => ({ id, word_sort: "noise" as const }))];
  for (let k = 0; k < all.length; k += 500) {
    const part = all.slice(k, k + 500);
    const { data, error } = await db.rpc("resort_page_triage", { p_items: part, p_rule_version: WORD_SORT_VERSION, p_reason: "Phase 4 item 3: re-sort noise pages with the page's own language, dock products and drone tender codes" });
    if (error) throw new Error(`resort_page_triage: ${error.message}`);
    changed += Number(data ?? 0);
  }
  console.log(`\nre-sorted ${changed} pages to word sort v${WORD_SORT_VERSION}`);
}
