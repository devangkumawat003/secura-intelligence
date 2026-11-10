/**
 * Events research Step 3 (owner, 3 Nov 2026; plan ~/.claude/plans/belgium-events-speakers-relationship-map.md):
 * for every Belgian agency (all tiers; Tier 1 → 2 → 3 → not scored), Google News for the agency's names with event words
 * (NL/FR/DE/EN) and DFR / dock words. Each agency is one run of the research feed (zero hits recorded). Results are only
 * collected to <out.jsonl> for a person to triage; nothing is saved, linked or created here.
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/events-reverse.mts <cc> <slug> <out.jsonl> [from] [to]
 */
import fs from "node:fs";
import { jobDb, sleep } from "@/modules/collectors/server/db";
import { newsSearch } from "@/modules/collectors/server/google-news";
const [cc = "be", slug = "events", out = "./events-reverse.jsonl", fromS = "0", toS = "9999"] = process.argv.slice(2);
const db = jobDb();
const { data: feed } = await db.from("feed").select("id").eq("source_url", `research:${cc}:${slug}`).single();
const { data: accounts } = await db.from("account").select("id, canonical_name, native_name, region").eq("country_code", cc.toUpperCase()).is("merged_into_id", null).in("kind", ["agency", "parent_body"]);
const { data: prof } = await db.from("account_dfr_profile").select("account_id, tier");
const tier = new Map((prof ?? []).map((p) => [p.account_id, p.tier]));
const order = (a: { id: string }) => tier.get(a.id) ?? 9;
const list = (accounts ?? []).sort((a, b) => order(a) - order(b) || a.canonical_name.localeCompare(b.canonical_name)).slice(Number(fromS), Number(toS));
const EVENT: Record<string, string> = {
  nl: "(congres OR studiedag OR spreker OR beurs OR symposium OR conferentie)",
  fr: "(colloque OR congrès OR conférence OR orateur OR salon OR \"journée d'étude\")",
  de: "(Kongress OR Fachtagung OR Konferenz OR Messe OR Referent)",
  en: "(conference OR summit OR speaker OR panel OR expo OR keynote)",
};
const DRONE = "(drone OR drones OR dock OR \"drone in a box\" OR \"first responder\")";
// Short, distinctive name forms: the zone number in brackets is dropped; the native name is used when it differs.
const names = (a: { canonical_name: string; native_name: string | null }) => [...new Set([a.native_name, a.canonical_name].filter((x): x is string => !!x).map((n) => n.replace(/\s*\(\d{4}\)\s*/g, " ").trim()))].slice(0, 2);
for (const a of list) {
  const r = (a.region ?? "").toLowerCase();
  const lang = /wallon|wallo|liège|namur|hainaut|luxembourg|brabant wallon/.test(r) ? "fr" : /german|duits|eupen|ostbelgien/.test(r) ? "de" : /brussel|bruxelles/.test(r) ? "fr" : "nl";
  const qs: { q: string; lang: string }[] = [];
  for (const n of names(a)) { qs.push({ q: `"${n}" ${EVENT[lang] ?? EVENT.nl} ${DRONE}`, lang: EVENT[lang] ? lang : "nl" }); }
  qs.push({ q: `"${names(a)[0]}" ${EVENT.en} ${DRONE}`, lang: "en" });
  const begin = await db.rpc("feed_run_begin", { p_feed_id: feed!.id });
  const runId = begin.data?.[0]?.run_id;
  let found = 0; let error: string | undefined;
  try {
    for (const { q, lang: l } of qs.slice(0, 3)) {
      const items = await newsSearch(q, l, cc.toUpperCase());
      found += items.length;
      fs.appendFileSync(out, JSON.stringify({ account: a.canonical_name, accountId: a.id, tier: tier.get(a.id) ?? null, q, lang: l, items: items.map((i) => ({ title: i.title, link: i.link, source: i.sourceName, date: i.publishedAt?.slice(0, 10) })) }) + "\n");
      await sleep(2500);
    }
  } catch (e) { error = e instanceof Error ? e.message : String(e); }
  if (runId) await db.rpc("feed_run_finish", { p_run_id: runId, p_status: error ? "failed" : "succeeded", p_rows_in: found, p_rows_out: 0, p_error: error, p_strikes: 0, p_last_reasons: [] });
  console.log(`${a.canonical_name} [T${tier.get(a.id) ?? "-"}]: ${found} results${error ? " · ERROR " + error : ""}`);
  if (error && /429/.test(error)) { console.log("Google News answered 429: stopping."); break; }
}
