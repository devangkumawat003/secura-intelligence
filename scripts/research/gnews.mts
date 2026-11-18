/**
 * Google News for every agency of a country (owner decision 16, 3 Nov 2026), on the app's own watch queries
 * (templateQueriesFor: names × native drone/dock words). Each agency is one run of the given research feed; each
 * result is opened in full (openAndSave: our fetch → Firecrawl → Wayback) with the agency as hint; the reader proposes.
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/gnews.mts <cc> <slug> <from> <to>
 * QUERY_LANG=de: build the queries in that language for a country the app's list does not map yet (Liechtenstein,
 *   6 Nov 2026: LI is not in COUNTRY_LANGUAGE, so it would fall back to English; owner approval of `LI: "de"` pending).
 */
import fs from "node:fs";
import { jobDb, sleep } from "@/modules/collectors/server/db";
import { openAndSave, type SaveContext } from "@/modules/collectors/server/save";
import { newsSearch as appNewsSearch, resolveGoogleNewsLink } from "@/modules/collectors/server/google-news";
import { parseFeedItems } from "@/modules/collectors/rules/google-news";
import { keywordOverride, templateQueriesFor } from "@/modules/collectors/server/watches";
import { placeOf, accountWatchQueries } from "@/modules/collectors/rules/queries";
import { keywordsFor, languageForAgency } from "@/modules/collectors/rules/keywords";
const [cc = "be", slug = "gnews-a", fromS = "0", toS = "9999"] = process.argv.slice(2);
const db = jobDb();
const { data: feed } = await db.from("feed").select("id").eq("source_url", `research:${cc}:${slug}`).single();
const { data: accounts } = await db.from("account").select("id, canonical_name, native_name, country_code, domain").eq("country_code", cc.toUpperCase()).is("merged_into_id", null).in("kind", ["agency", "parent_body"]).order("canonical_name");
const only = process.env.ONLY;
// Country fix (Finland, 6 Nov 2026): ONLY_IDS_FILE=<file with one account id per line> runs just those agencies
// (FI: the 146 non-municipality accounts first; the 292 municipalities later, on a 16 GB laptop).
if (process.env.ONLY_IDS_FILE) {
  const ids = new Set(fs.readFileSync(process.env.ONLY_IDS_FILE, "utf8").split("\n").map((l) => l.trim()).filter(Boolean));
  accounts?.splice(0, accounts.length, ...accounts.filter((x) => ids.has(x.id)));
}
// SKIP_LOGS=a.log,b.log: skip agencies a finished run already searched (lines "<name>: N results · …"), to resume after a failure.
const skip = new Set((process.env.SKIP_LOGS ?? "").split(",").filter(Boolean).flatMap((f) => (fs.existsSync(f) ? fs.readFileSync(f, "utf8").split("\n") : [])).map((l) => /^(.+?): \d+ results ·/.exec(l)?.[1]).filter((x): x is string => !!x));
const langs = process.env.LANGS ? process.env.LANGS.split(",") : null; // e.g. LANGS=fr,de: only agencies searched in those languages
const override = await keywordOverride(db);
const MAX_QUERIES = 3, MAX_SAVES = 4;
// Country fix (Iceland, 6 Nov 2026): Google News has no Icelandic edition (hl=is / gl=IS return nothing), but its US
// English edition indexes Icelandic pages. NEWS_EDITION="hl=en-US&gl=US&ceid=US:en" sends every query to that edition.
const edition = process.env.NEWS_EDITION;
async function newsSearch(query: string, language: string, country: string | null) {
  if (!edition) return appNewsSearch(query, language, country);
  const res = await fetch(`https://news.google.com/rss/search?q=${encodeURIComponent(query)}&${edition}`);
  if (res.status === 429) throw new Error("Google News answered 429 too many requests");
  return parseFeedItems(await res.text());
}
const nativeWords = (process.env.NATIVE_WORDS ?? "").split(",").map((w) => w.trim()).filter(Boolean);
const nativeLang = process.env.NATIVE_LANG ?? cc.toLowerCase();
for (const a of (accounts ?? []).filter((x) => !skip.has(x.canonical_name)).filter((x) => (!only || x.canonical_name.includes(only)) && (!langs || langs.includes(languageForAgency(x.country_code, x.native_name)))).slice(Number(fromS), Number(toS))) {
  const begin = await db.rpc("feed_run_begin", { p_feed_id: feed!.id });
  const runId = begin.data?.[0]?.run_id;
  if (!runId) { console.log(`${a.canonical_name}: could not start (${begin.data?.[0]?.outcome ?? begin.error?.message})`); continue; }
  // The broad "name × drone words" queries first (one bracket group), then the dock and vendor ones.
  const all = process.env.QUERY_LANG
    ? accountWatchQueries({ names: [a.canonical_name, a.native_name].filter((n): n is string => !!n), country: a.country_code, language: process.env.QUERY_LANG, domain: a.domain, keywordOverride: override })
    : await templateQueriesFor(db, a, override);
  const isPlace = (q: { query: string }) => !q.query.startsWith('"') && !/^site:/.test(q.query);
  const broad = (q: { query: string }) => (q.query.match(/\(/g) ?? []).length === 1 && !/DJI/.test(q.query);
  let qs = [...all.filter(isPlace), ...all.filter((q) => !isPlace(q) && broad(q)), ...all.filter((q) => !isPlace(q) && !broad(q))].slice(0, MAX_QUERIES);
  // Country fix (Iceland, 6 Nov 2026): the app has no word list for a language yet (IS falls back to English), so
  // NATIVE_WORDS=w1,w2,… and NATIVE_LANG=xx add one native query per agency, "<native name>" (w1 OR w2 …), searched first.
  // NATIVE_NAME_SUB=from=>to rewrites the formal name to the one the press uses (IS: "Lögreglustjórinn á …" → "Lögreglan á …").
  const [subFrom, subTo] = (process.env.NATIVE_NAME_SUB ?? "").split("=>");
  const pressName = a.native_name && subFrom ? a.native_name.replace(subFrom, subTo ?? "") : a.native_name;
  if (nativeWords.length && pressName) qs = [{ query: `"${pressName}" (${nativeWords.join(" OR ")})`, language: nativeLang, country: cc.toUpperCase() } as (typeof qs)[number], ...qs].slice(0, MAX_QUERIES);
  const ctx: SaveContext = { db, feedId: feed!.id, runId, accountHintId: a.id, accountHintName: a.canonical_name, language: qs[0]?.language ?? "nl", country: cc.toUpperCase(), tier: "strong", isPrimaryPublisher: false, judge: false, autoRead: process.env.AUTO_READ !== "0" };
  let found = 0, saved = 0, props = 0; const seen = new Set<string>(); const out: string[] = []; let error: string | undefined;
  try {
    for (const q of qs) {
      if (saved >= MAX_SAVES) break;
      const items = await newsSearch(q.query, q.language, q.country);
      found += items.length;
      for (const it of items) {
        if (saved >= MAX_SAVES || seen.has(it.link)) continue;
        // Only headlines with a drone, dock or DJI word are opened (Google returns any article about the place).
        const kw = keywordsFor(q.language);
        const words = [...kw.drone, ...kw.dock, ...nativeWords, "drone", "dji"].map((w) => w.toLowerCase());
        if (!words.some((w) => it.title.toLowerCase().includes(w))) continue;
        // …and the agency's place (Google returns drone news from anywhere in the country).
        const placeWords = [a.canonical_name, a.native_name ?? ""].map(placeOf).join(" ").toLowerCase().split(/[^a-zà-ÿ]+/).filter((w) => w.length >= 4 && !["zone", "police", "politie", "capitale", "centre", "noord", "zuid", "oost", "west", "regio", "region"].includes(w));
        // Country fix (Greece/Bulgaria, 12 Nov 2026): PLACE_UNICODE=1 keeps Greek and Cyrillic letters in the place words
        // (the a-z split drops them, so no Greek headline ever passed), compares without accents, matches on a stem
        // (first PLACE_STEM letters, default 5: Greek and Bulgarian names change their endings), and skips PLACE_STOP words.
        if (process.env.PLACE_UNICODE === "1") {
          const fold = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/ς/g, "σ");
          const stop = new Set((process.env.PLACE_STOP ?? "").split(",").map((w) => fold(w.trim())).filter(Boolean));
          const stem = Number(process.env.PLACE_STEM ?? "5");
          const pw = [a.native_name ?? ""].map(placeOf).join(" ").split(/[^\p{L}]+/u).map(fold).filter((w) => w.length >= 4 && !stop.has(w)).map((w) => w.slice(0, Math.max(stem, 4)));
          if (pw.length && !pw.some((w) => fold(it.title).includes(w))) continue;
        } else
        if (placeWords.length && !placeWords.some((w) => it.title.toLowerCase().includes(w))) continue;
        seen.add(it.link);
        const url = await resolveGoogleNewsLink(it.link).catch(() => null);
        if (!url) continue;
        const o = await openAndSave(ctx, url);
        if (o.kind === "saved" && o.created) { saved++; props += o.proposals; out.push(`${o.wordSort}: ${(o.title ?? url).slice(0, 70)}`); }
        await sleep(700);
      }
      await sleep(1500);
    }
  } catch (e) { error = e instanceof Error ? e.message : String(e); }
  await db.rpc("feed_run_finish", { p_run_id: runId, p_status: error ? "failed" : "succeeded", p_rows_in: found, p_rows_out: saved, p_error: error, p_strikes: 0, p_last_reasons: [] });
  console.log(`${a.canonical_name}: ${found} results · ${saved} new pages · ${props} suggestions${error ? " · ERROR " + error : ""}${out.length ? "\n   " + out.join("\n   ") : ""}`);
  if (error && /429/.test(error)) { console.log("Google News answered 429: stopping this worker."); break; }
}
