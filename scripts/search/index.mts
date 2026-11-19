/**
 * The search index (owner decision 22, S-local-50): index the database for the Researcher.
 *
 *   npm run index                          the app's data (every kind but saved pages), from where each one stopped
 *   npm run index -- --kind page           saved pages too: only when asked (owner, 18 Nov 2026: pages fill the database)
 *   npm run index -- --kind page,claim     some kinds
 *   npm run index -- --country BE          one country's accounts, pages, tenders and country facts (cursor untouched)
 *   npm run index -- --kind page --batches 1   stop after one batch of 100 per kind (a timing test)
 *   npm run index -- --full                from the start (unchanged rows are still skipped by their hash); for claims
 *                                          and suggestions it also removes chunks whose row is gone or archived
 *   npm run index -- --embed-pending       fill vectors for chunks stored without one
 *   npm run index -- --stats               chunks per kind
 *
 * Needs the embedder (EMBED_BASE_URL, EMBED_MODEL; `ollama serve` + `ollama pull bge-m3`) for meaning search;
 * without it the chunks are stored for keyword search and `--embed-pending` adds vectors later.
 */
import { embedPending, indexStats, runSearchIndex } from "@/modules/search/server";
import { SEARCH_KINDS, type SearchKind } from "@/modules/search";
import { createAdminClient } from "@/shared/supabase/admin";

function flag(name: string): string | null {
  const i = process.argv.indexOf(`--${name}`);
  if (i < 0) return null;
  const v = process.argv[i + 1];
  return v && !v.startsWith("--") ? v : "true";
}
const stamp = () => new Date().toISOString().slice(11, 19);
const log = (m: string) => console.log(`${stamp()} ${m}`);

if (flag("stats")) {
  for (const s of await indexStats(createAdminClient())) console.log(`${s.kind.padEnd(13)} ${String(s.chunks).padStart(7)} chunks${s.unembedded ? `, ${s.unembedded} without vectors` : ""}`);
  process.exit(0);
}
if (flag("embed-pending")) {
  const n = await embedPending(createAdminClient(), { limit: 1_000_000, log });
  log(`embedded ${n} chunks`);
  process.exit(0);
}
const kinds = flag("kind")?.split(",").map((k) => k.trim()).filter((k): k is SearchKind => (SEARCH_KINDS as readonly string[]).includes(k));
const r = await runSearchIndex({ kinds, country: flag("country")?.toUpperCase() ?? null, full: flag("full") === "true", maxBatches: flag("batches") ? Number(flag("batches")) : undefined, log });
log(`${r.outcome}: ${r.message}`);
process.exit(r.outcome === "failed" ? 1 : 0);
