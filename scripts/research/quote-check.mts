// Layer 6 check (first used for LU, 6 Nov 2026): every money band and dock-vendor quote must be on its saved page.
// npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/quote-check.mts <thresholds.json> [quotes.json]
import fs from "node:fs";
import { jobDb } from "@/modules/collectors/server/db";
import { readSnapshot } from "@/modules/extraction/server";
const db = jobDb();
const norm = (s: string) =>
  s.normalize("NFKC").replace(/[‘’‛′`´]/g, "'").replace(/[“”«»„]/g, '"')
    .replace(/[​­]/g, "").replace(/-\s*\n\s*/g, "").replace(/\s+/g, " ").replace(/" /g, '"').replace(/ "/g, '"').trim().toLowerCase();
type Row = { source_item_id: string; quote: string; segment_or_body?: string; label?: string };
const rows: Row[] = fs.readFileSync(process.argv[2]!, "utf8") ? JSON.parse(fs.readFileSync(process.argv[2]!, "utf8")) : [];
if (process.argv[3]) rows.push(...JSON.parse(fs.readFileSync(process.argv[3], "utf8")));
const cache = new Map<string, string>();
let ok = 0;
for (const r of rows) {
  if (!cache.has(r.source_item_id)) {
    const { data } = await db.from("source_item").select("snapshot_path").eq("id", r.source_item_id).maybeSingle();
    cache.set(r.source_item_id, norm((await readSnapshot(db, data?.snapshot_path ?? null)) ?? ""));
  }
  const hit = cache.get(r.source_item_id)!.includes(norm(r.quote));
  if (hit) ok++;
  console.log(`${hit ? "PASS" : "MISS ⚠"} ${r.source_item_id.slice(0, 8)} ${(r.label ?? r.segment_or_body ?? "").slice(0, 70)}`);
}
console.log(`${ok}/${rows.length} found`);
