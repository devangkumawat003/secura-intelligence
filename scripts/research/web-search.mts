/**
 * Events research (18 Nov 2026): Firecrawl web search from the command line, for when the session's WebSearch budget
 * runs out. Read-only: prints url, title and description per result. Nothing is saved; save evidence with save-web-picks.
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/web-search.mts <cc|-> "<query>" ["<query>"…]
 * Up to 10 results per query, country-scoped when <cc> is given (use "-" for no country).
 */
import { firecrawlConfig, webSearch } from "@/modules/collectors/server/firecrawl";

const [cc = "-", ...queries] = process.argv.slice(2);
const fc = firecrawlConfig();
if (!fc) throw new Error("FIRECRAWL_API_KEY is not set");
for (const q of queries) {
  console.log(`### ${q}`);
  try {
    const r = await webSearch(fc, { query: q, country: cc === "-" ? null : cc.toUpperCase(), limit: 10 });
    for (const row of r.results ?? []) console.log(`- ${row.url}\n  ${row.title ?? ""}\n  ${(row.description ?? "").slice(0, 240)}`);
  } catch (e) { console.log(`  failed: ${String(e)}`); }
  await new Promise((res) => setTimeout(res, 800));
}
process.exit(0);
