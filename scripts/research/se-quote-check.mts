/**
 * Read-only quote check (layer 6): is each quote on its saved page? Normalised as the app does for AI quotes
 * (NFKC, straight quotes, collapsed whitespace, joined hyphenation, case-folded). No writes.
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/se-quote-check.mts <checks.json>
 * checks.json: [{ "id": "<full source_item id>", "quote": "…", "label": "…" }, …]
 */
import fs from "node:fs";
import { jobDb } from "@/modules/collectors/server/db";
import { readSnapshot } from "@/modules/extraction/server";
const db = jobDb();
const checks = JSON.parse(fs.readFileSync(process.argv[2] ?? "", "utf8")) as { id: string; quote: string; label?: string }[];
const norm = (s: string) =>
  s.normalize("NFKC").replace(/[‘’‚‛]/g, "'").replace(/[“”„‟«»]/g, '"')
    .replace(/-\s*\n\s*/g, "").replace(/­/g, "").replace(/\s+/g, " ").toLowerCase().trim();
const cache = new Map<string, string>();
let miss = 0;
for (const c of checks) {
  let text = cache.get(c.id);
  if (text === undefined) {
    const { data } = await db.from("source_item").select("snapshot_path").eq("id", c.id).maybeSingle();
    text = data ? norm((await readSnapshot(db, data.snapshot_path)) ?? "") : "";
    cache.set(c.id, text);
  }
  const ok = text.length > 0 && text.includes(norm(c.quote));
  if (!ok) miss++;
  console.log(`${ok ? "FOUND" : "MISS "} ${c.id.slice(0, 8)} ${c.label ?? ""} :: ${c.quote.slice(0, 90)}`);
}
console.log(`${checks.length - miss}/${checks.length} found`);
