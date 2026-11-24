/**
 * Owner, 24 Nov 2026 ("do proper radar search on them using our local firecrawl and our radars"): the events radar's
 * own searches for named events, on demand. The weekly events radar (S-local-98) only takes High and Medium events off
 * the board; this runs the same kind of search for the events given, for every year asked:
 *   - web search (Firecrawl; point FIRECRAWL_BASE_URL at the local instance): dates and website, exhibitors, sponsors,
 *     speakers, programme, venue, plus any extra words given with --with (e.g. a company name)
 *   - news search (the radar's Google News search)
 * New pages are saved through the radar's own save path (openAndSave) under the events radar feed
 * (research:xx:events-radar), never read automatically, so a researcher reads and quotes them. Listing sites and social
 * networks are skipped, as in the events radar. Prints every saved page id.
 *   FIRECRAWL_BASE_URL=http://127.0.0.1:3012 npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs \
 *     scripts/research/event-radar-search.mts --event "Security Canada Central" --cc CA --years 2024,2025,2026,2027 [--with GardaWorld] [--per 3] [--dry]
 */
import { jobDb } from "@/modules/collectors/server/db";
import { firecrawlConfig, webSearch } from "@/modules/collectors/server/firecrawl";
import { newsSearch, openAndSave, resolveGoogleNewsLink, type SaveContext } from "@/modules/collectors/server";

const args = process.argv.slice(2);
const flag = (k: string) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : undefined; };
const events = args.flatMap((a, i) => (a === "--event" && args[i + 1] ? [args[i + 1] as string] : []));
const cc = (flag("--cc") ?? "").toUpperCase() || null;
const years = (flag("--years") ?? String(new Date().getFullYear())).split(",").map((y) => y.trim()).filter(Boolean);
const extra = args.flatMap((a, i) => (a === "--with" && args[i + 1] ? [args[i + 1] as string] : []));
const per = Number(flag("--per") ?? "3");
const DRY = args.includes("--dry");
if (!events.length) { console.error('give --event "<name>" (repeatable)'); process.exit(1); }

const fc = firecrawlConfig();
if (!fc) throw new Error("FIRECRAWL_API_KEY is not set");
console.log(`Firecrawl at ${fc.baseUrl}`);
const db = jobDb();

/** Listing sites, social networks and aggregators are never saved as an event's source (same list as the events radar). */
const NOT_A_SOURCE = /linkedin\.|facebook\.|instagram\.|x\.com|twitter\.|youtube\.|10times\.|eventbrite\.|allconferencealert|conferencealert|conferenceineurope|internationalconferencealerts|clocate\.|eventseye|showsbee|cantonfair|conferenceindex|proeventsearch|tiktok\./i;

async function feedId(): Promise<string> {
  const { data, error } = await db.from("feed").select("id").eq("source_url", "research:xx:events-radar").maybeSingle();
  if (error) throw new Error(`events radar feed: ${error.message}`);
  if (!data) throw new Error("the events radar feed (research:xx:events-radar) does not exist yet; run the radar's events lane once");
  return data.id;
}

const fid = DRY ? "" : await feedId();
const seen = new Set<string>();
const saved: Array<{ event: string; query: string; url: string; itemId: string }> = [];
const failed: string[] = [];

for (const ev of events) {
  const queries: string[] = [];
  for (const y of years) {
    const base = `"${ev}" ${y}`;
    queries.push(`${base} dates venue`, `${base} exhibitors`, `${base} sponsors`, `${base} speakers`, `${base} programme agenda`);
    for (const w of extra) queries.push(`${base} "${w}"`);
  }
  for (const w of extra) queries.push(`"${ev}" "${w}"`);
  for (const q of queries) {
    let hits: Array<{ url: string; title: string | null }> = [];
    try {
      hits = (await webSearch(fc, { query: q, country: cc, limit: 8 })).results.map((x) => ({ url: x.url, title: x.title ?? null }));
    } catch (e) { failed.push(`search "${q}": ${String(e).slice(0, 120)}`); continue; }
    const pick = hits.filter((h) => !NOT_A_SOURCE.test(h.url) && !seen.has(h.url)).slice(0, per);
    console.log(`web  ${q} → ${hits.length} hits, ${pick.length} new`);
    for (const h of pick) {
      seen.add(h.url);
      if (DRY) { console.log(`     would save ${h.url}`); continue; }
      const ctx: SaveContext = { db, feedId: fid, runId: null, accountHintId: null, accountHintName: null, language: "en", country: cc, tier: "strong", isPrimaryPublisher: false, judge: false, autoRead: false };
      const out = await openAndSave(ctx, h.url).catch((e) => ({ kind: "failed" as const, reason: String(e) }));
      if ("itemId" in out && out.itemId) { saved.push({ event: ev, query: q, url: h.url, itemId: out.itemId }); console.log(`     saved [${out.itemId}] ${h.url}`); }
      else failed.push(`save ${h.url}: ${"reason" in out ? String(out.reason).slice(0, 120) : "no item"}`);
      await new Promise((r) => setTimeout(r, 800));
    }
  }
  // News: the radar's Google News search, the event name with each extra word and on its own.
  for (const q of [`"${ev}"`, ...extra.map((w) => `"${ev}" ${w}`)]) {
    let items: Array<{ link: string; title?: string | null }> = [];
    try { items = (await newsSearch(q, "en", cc)) as Array<{ link: string; title?: string | null }>; }
    catch (e) { failed.push(`news "${q}": ${String(e).slice(0, 120)}`); continue; }
    // Google News links are redirects: decode each to the publisher's address first, as the radar does.
    const pick: Array<{ link: string }> = [];
    for (const n of items) {
      if (pick.length >= per) break;
      const real = n.link ? await resolveGoogleNewsLink(n.link).catch(() => null) : null;
      if (real && !NOT_A_SOURCE.test(real) && !seen.has(real)) pick.push({ link: real });
    }
    console.log(`news ${q} → ${items.length} items, ${pick.length} new`);
    for (const n of pick) {
      seen.add(n.link);
      if (DRY) { console.log(`     would save ${n.link}`); continue; }
      const ctx: SaveContext = { db, feedId: fid, runId: null, accountHintId: null, accountHintName: null, language: "en", country: cc, tier: "strong", isPrimaryPublisher: false, judge: false, autoRead: false };
      const out = await openAndSave(ctx, n.link).catch((e) => ({ kind: "failed" as const, reason: String(e) }));
      if ("itemId" in out && out.itemId) { saved.push({ event: ev, query: q, url: n.link, itemId: out.itemId }); console.log(`     saved [${out.itemId}] ${n.link}`); }
      else failed.push(`save ${n.link}: ${"reason" in out ? String(out.reason).slice(0, 120) : "no item"}`);
      await new Promise((r) => setTimeout(r, 800));
    }
  }
}

console.log(`\n${DRY ? "DRY RUN" : "DONE"}: ${saved.length} pages saved, ${failed.length} failures`);
for (const s of saved) console.log(`${s.itemId}\t${s.event}\t${s.url}`);
for (const f of failed) console.log(`FAILED ${f}`);
process.exit(0);
