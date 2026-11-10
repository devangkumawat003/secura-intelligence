/**
 * Market research sweeps (owner decision 16, 3 Nov 2026): one source at a time, through the app's own path.
 *
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/sweep.ts <command> …
 *
 *   feed   <cc> <slug> "<name>" [--tier primary|strong|weak] [--note "…"]   make (or find) the source's saved search
 *   search <cc> <slug> "<query>" [--lang nl] [--engine web|news] [--recent] [--limit 10]
 *   save   <cc> <slug> <url> [<url> …] [--lang nl] [--account <account id>]
 *   show   <cc> <item id> [grep words]                                        print a saved page (or only lines with the words)
 *   feeds  <cc>                                                              the source register with runs and hits
 *
 * Every source is a `feed` (topic, "Research <CC> · <name>", source_url research:<cc>:<slug>). Every search and every
 * save is a run of that feed (`feed_run_begin` / `feed_run_finish`: rows_in = results, rows_out = pages saved), so a
 * source that found nothing still shows a run with 0. The search's words are kept on the feed (`feed_query`, origin
 * manual, Google News only: the scheduler re-runs those every 90 days) and, with every result address, in docs/research/logs/<cc>-searches.jsonl. Pages go through `openAndSave`
 * (our fetch, Firecrawl fallback, the reader proposes; never a fact). Nothing here writes an account, person or claim.
 */
import fs from "node:fs";
import path from "node:path";
import { jobDb, sleep } from "@/modules/collectors/server/db";
import { openAndSave, type SaveContext, type SaveOutcome } from "@/modules/collectors/server/save";
import { firecrawlConfig, webSearch } from "@/modules/collectors/server/firecrawl";
import { newsSearch, resolveGoogleNewsLink } from "@/modules/collectors/server/google-news";
import { readSnapshot } from "@/modules/extraction/server";

type Tier = "primary" | "strong" | "weak";
const db = jobDb();

function flag(args: string[], name: string): string | null {
  const i = args.indexOf(`--${name}`);
  if (i < 0) return null;
  const v = args[i + 1];
  args.splice(i, v && !v.startsWith("--") ? 2 : 1);
  return v && !v.startsWith("--") ? v : "true";
}

function log(cc: string, row: Record<string, unknown>) {
  const dir = path.join(process.cwd(), "docs/research/logs");
  fs.mkdirSync(dir, { recursive: true });
  fs.appendFileSync(path.join(dir, `${cc.toLowerCase()}-searches.jsonl`), JSON.stringify({ at: new Date().toISOString(), ...row }) + "\n");
}

const sourceUrl = (cc: string, slug: string) => `research:${cc.toLowerCase()}:${slug}`;

async function findFeed(cc: string, slug: string): Promise<{ id: string; name: string; note: string | null; language: string | null }> {
  const { data } = await db.from("feed").select("id, name, note, language").eq("kind", "topic").eq("source_url", sourceUrl(cc, slug)).maybeSingle();
  if (!data) throw new Error(`No research source "${slug}" for ${cc}. Make it first: feed ${cc} ${slug} "<name>"`);
  return data;
}

function tierOf(note: string | null): Tier {
  const m = note?.match(/\[tier:(primary|strong|weak)\]/);
  return (m?.[1] as Tier | undefined) ?? "strong";
}

async function ensureFeed(cc: string, slug: string, name: string, tier: Tier, note: string | null) {
  const { data: existing } = await db.from("feed").select("id").eq("kind", "topic").eq("source_url", sourceUrl(cc, slug)).maybeSingle();
  if (existing) return existing.id;
  const { data, error } = await db.rpc("create_feed", {
    p_kind: "topic",
    p_lane: "news",
    p_name: `Research ${cc.toUpperCase()} · ${name}`,
    p_country: cc.toUpperCase(),
    p_enabled: true,
    p_source_url: sourceUrl(cc, slug),
    p_cadence_days: 90,
    p_budget_run: 200,
    p_budget_month: 2000,
    p_note: `${note ?? "Market research source (owner decision 16)."} [tier:${tier}]`,
  });
  if (error || !data) throw new Error(`create_feed: ${error?.message ?? "no id"}`);
  return data;
}

async function begin(feedId: string): Promise<string> {
  const r = await db.rpc("feed_run_begin", { p_feed_id: feedId });
  const c = r.data?.[0];
  if (r.error || !c?.run_id) throw new Error(`feed_run_begin: ${r.error?.message ?? c?.outcome ?? "no run"}`);
  return c.run_id;
}

async function finish(runId: string, status: "succeeded" | "failed", rowsIn: number, rowsOut: number, costUsd: number, error?: string) {
  const { error: e } = await db.rpc("feed_run_finish", { p_run_id: runId, p_status: status, p_rows_in: rowsIn, p_rows_out: rowsOut, p_cost_usd: costUsd, p_error: error, p_strikes: 0, p_last_reasons: [] });
  if (e) throw new Error(`feed_run_finish: ${e.message}`);
}

async function addQuery(feedId: string, query: string, language: string, country: string) {
  const { data: qs } = await db.from("feed_query").select("query, language, country").eq("feed_id", feedId).is("retired_at", null);
  const rows = (qs ?? []).map((q) => ({ query: q.query, language: q.language, country: q.country }));
  if (rows.some((q) => q.query === query && q.language === language)) return;
  rows.push({ query, language, country });
  const { error } = await db.rpc("set_feed_queries", { p_feed_id: feedId, p_queries: rows, p_origin: "manual" });
  if (error) console.warn(`  (query not kept on the feed: ${error.message})`);
}

async function cmdSearch(cc: string, slug: string, query: string, args: string[]) {
  const feed = await findFeed(cc, slug);
  const lang = flag(args, "lang") ?? feed.language ?? "en";
  const engine = flag(args, "engine") ?? "web";
  const recent = flag(args, "recent") === "true";
  const limit = Number(flag(args, "limit") ?? 10);
  const runId = await begin(feed.id);
  try {
    let results: { url: string; title: string | null; note: string | null }[] = [];
    let costUsd = 0;
    if (engine === "news") {
      const items = await newsSearch(query, lang, cc.toUpperCase());
      for (const it of items.slice(0, limit)) {
        const url = await resolveGoogleNewsLink(it.link).catch(() => null);
        results.push({ url: url ?? it.link, title: it.title, note: [it.sourceName, it.publishedAt?.slice(0, 10)].filter(Boolean).join(", ") || null });
        await sleep(300);
      }
    } else {
      const fc = firecrawlConfig();
      if (!fc) throw new Error("FIRECRAWL_API_KEY is not set");
      const r = await webSearch(fc, { query, lang, country: cc.toUpperCase(), limit, recent });
      results = r.results.map((x) => ({ url: x.url, title: x.title, note: x.description }));
      costUsd = r.costUsd;
    }
    // Only Google News words go on the feed: the scheduler re-runs them (every 90 days). Web-search words live in the log.
    if (engine === "news") await addQuery(feed.id, query, lang, cc.toUpperCase());
    await finish(runId, "succeeded", results.length, 0, costUsd);
    log(cc, { feed: slug, kind: "search", engine, lang, query, results: results.map((r) => r.url), count: results.length });
    console.log(`${feed.name} · ${engine} · "${query}" (${lang}) → ${results.length} results`);
    results.forEach((r, i) => console.log(`${String(i + 1).padStart(2)}. ${r.title ?? "(no title)"}\n    ${r.url}${r.note ? `\n    ${r.note.slice(0, 220).replace(/\s+/g, " ")}` : ""}`));
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    await finish(runId, "failed", 0, 0, 0, msg);
    log(cc, { feed: slug, kind: "search", engine, lang, query, error: msg });
    throw err;
  }
}

function describe(o: SaveOutcome): string {
  if (o.kind === "saved") return `${o.created ? "SAVED" : "same page"} · ${o.wordSort}${o.readable ? "" : " · unreadable"} · ${o.proposals} suggestions${o.parkedNames.length ? ` · parked under: ${o.parkedNames.join(", ")}` : ""} · ${o.title ?? ""} [${o.itemId}]`;
  if (o.kind === "known") return `already saved [${o.itemId}]`;
  return `${o.kind.toUpperCase()}: ${o.reason}`;
}

async function cmdSave(cc: string, slug: string, urls: string[], args: string[]) {
  const feed = await findFeed(cc, slug);
  const lang = flag(args, "lang") ?? feed.language ?? "en";
  const accountId = flag(args, "account");
  let hintName: string | null = null;
  if (accountId) hintName = (await db.from("account").select("canonical_name").eq("id", accountId).maybeSingle()).data?.canonical_name ?? null;
  const runId = await begin(feed.id);
  const tier = tierOf(feed.note);
  const ctx: SaveContext = { db, feedId: feed.id, runId, accountHintId: accountId, accountHintName: hintName, language: lang, country: cc.toUpperCase(), tier, isPrimaryPublisher: false, judge: false, autoRead: process.env.AUTO_READ !== "0" };
  let saved = 0;
  let cost = 0;
  const failures: string[] = [];
  for (const url of urls) {
    // A zone's own page on the shared Belgian police host (politie.be/<zone no.>/…) is about that zone, whose universe
    // name carries the zone number ("Police zone Westkust (5461)"). The page is also filed under the zone's watch feed
    // with the zone as hint (exactly what the research agent does), so it shows on the account. A hint is never a link.
    const zone = !accountId ? /^https?:\/\/(?:www\.)?(?:politie|police|polizei)\.be\/(\d{4})\//.exec(url)?.[1] : null;
    let zoneAccount: { id: string; canonical_name: string } | null = null;
    if (zone) {
      const { data: acc } = await db.from("account").select("id, canonical_name").eq("country_code", "BE").is("merged_into_id", null).ilike("canonical_name", `%(${zone})%`).limit(2);
      if (acc?.length === 1 && acc[0]) zoneAccount = acc[0];
    }
    const o = await openAndSave(ctx, url).catch((err) => ({ kind: "failed" as const, reason: err instanceof Error ? err.message : String(err) }));
    if (o.kind === "saved" && o.created) saved += 1;
    if (zoneAccount && (o.kind === "saved" || o.kind === "known")) {
      const watch = await db.rpc("create_feed", { p_kind: "account_watch", p_lane: "news", p_name: `Watch: ${zoneAccount.canonical_name}`, p_account_id: zoneAccount.id, p_country: "BE", p_enabled: false });
      if (watch.data) await db.rpc("record_feed_hit", { p_feed_id: watch.data, p_source_item_id: o.itemId, p_account_hint_id: zoneAccount.id, p_word_sort: o.kind === "saved" ? o.wordSort : "maybe" });
      console.log(`  → filed under ${zoneAccount.canonical_name}`);
    }
    if (o.kind === "saved") cost += o.costUsd;
    if (o.kind === "failed" || o.kind === "refused") failures.push(`${url}: ${o.reason}`);
    log(cc, { feed: slug, kind: "save", url, outcome: o.kind, itemId: "itemId" in o ? o.itemId : null, proposals: o.kind === "saved" ? o.proposals : null, parked: o.kind === "saved" ? o.parkedNames : null, reason: "reason" in o ? o.reason : null });
    console.log(`- ${url}\n  ${describe(o)}`);
  }
  await finish(runId, failures.length && saved === 0 ? "failed" : "succeeded", urls.length, saved, cost, failures.length ? failures.join(" | ").slice(0, 2000) : undefined);
}

async function cmdFeeds(cc: string) {
  const { data: feeds } = await db.from("feed").select("id, name, source_url, note").eq("kind", "topic").like("source_url", `research:${cc.toLowerCase()}:%`).order("created_at");
  for (const f of feeds ?? []) {
    const { data: runs } = await db.from("job_run").select("rows_in, rows_out, status").eq("feed_id", f.id);
    const { count: hits } = await db.from("feed_hit").select("id", { count: "exact", head: true }).eq("feed_id", f.id);
    const { count: q } = await db.from("feed_query").select("id", { count: "exact", head: true }).eq("feed_id", f.id).is("retired_at", null);
    const r = runs ?? [];
    console.log(`${f.source_url?.split(":")[2]?.padEnd(16)} ${f.name.padEnd(48)} runs ${String(r.length).padStart(3)} · searches ${String(q ?? 0).padStart(3)} · results ${String(r.reduce((s, x) => s + (x.rows_in ?? 0), 0)).padStart(4)} · pages ${String(hits ?? 0).padStart(3)} · failed ${r.filter((x) => x.status === "failed").length}`);
  }
}

async function main() {
  const args = process.argv.slice(2);
  const [cmd, cc, slug, ...rest] = args;
  if (!cmd || !cc) throw new Error("usage: sweep.ts <feed|search|save|feeds> <cc> …");
  if (cmd === "feeds") return cmdFeeds(cc);
  if (cmd === "show") {
    const { data } = await db.from("source_item").select("title, url, publish_date, snapshot_path").eq("id", slug ?? "").maybeSingle();
    if (!data) throw new Error("unknown page id");
    const text = (await readSnapshot(db, data.snapshot_path)) ?? "";
    console.log(`${data.title}\n${data.url}\npublished ${data.publish_date ?? "?"} · ${text.length} chars\n`);
    const words = rest.map((w) => w.toLowerCase());
    console.log(words.length ? text.split(/\n+/).filter((l) => words.some((w) => l.toLowerCase().includes(w))).join("\n") : text);
    return;
  }
  if (!slug) throw new Error("give the source slug");
  if (cmd === "feed") {
    const tier = (flag(rest, "tier") ?? "strong") as Tier;
    const note = flag(rest, "note");
    const name = rest[0];
    if (!name) throw new Error('give the source name: feed <cc> <slug> "<name>"');
    console.log(await ensureFeed(cc, slug, name, tier, note));
    return;
  }
  if (cmd === "search") {
    const q = rest.shift();
    if (!q) throw new Error("give the search words");
    return cmdSearch(cc, slug, q, rest);
  }
  if (cmd === "save") {
    const opts = [...rest];
    const lang = flag(opts, "lang");
    const account = flag(opts, "account");
    const urls = opts.filter((u) => /^https?:\/\//.test(u));
    return cmdSave(cc, slug, urls, [...(lang ? ["--lang", lang] : []), ...(account ? ["--account", account] : [])]);
  }
  throw new Error(`unknown command ${cmd}`);
}

main().then(
  () => process.exit(0),
  (err) => {
    console.error(err instanceof Error ? err.message : err);
    process.exit(1);
  },
);
