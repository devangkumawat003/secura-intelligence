/**
 * Loads a country's radar sources (owner, 12 Nov 2026) from docs/research/<cc>/radar-sources.json into the app's
 * sources, through the same RPCs as Settings › Research sources (create_feed, set_feed_queries as a template).
 *
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/radar/load-country-sources.mts be [--dry]
 *
 * Refuses a file the owner has not reviewed ("reviewedBy" and "reviewedOn" set). A source whose address is already
 * a feed is left as it is. Newsroom feeds run daily and keep only items whose title has a native drone word (feed
 * name "Newsroom: …", see runner.ts); official-site searches run through Firecrawl on the schedule the file names.
 */
import fs from "node:fs";
import path from "node:path";
import { z } from "zod";
import { jobDb } from "@/modules/collectors/server/db";

const fileSchema = z.object({
  country: z.string().regex(/^[A-Z]{2}$/),
  reviewedBy: z.string().nullable(),
  reviewedOn: z.string().nullable(),
  newsroomFeeds: z.array(z.object({ name: z.string().startsWith("Newsroom: "), url: z.url(), language: z.string() })),
  officialSiteSearches: z.array(
    z.object({
      name: z.string().startsWith("Site: "),
      site: z.string(),
      language: z.string(),
      queries: z.array(z.string().min(3)).min(1),
      schedule: z.enum(["daily", "weekly", "monthly"]),
      trust: z.enum(["primary", "strong", "weak"]).default("primary"),
    }),
  ),
});

const cc = (process.argv[2] ?? "").toLowerCase();
const dry = process.argv.includes("--dry");
if (!/^[a-z]{2}$/.test(cc)) throw new Error("Usage: load-country-sources.mts <cc> [--dry]");
const file = path.join(process.cwd(), "docs/research", cc, "radar-sources.json");
const src = fileSchema.parse(JSON.parse(fs.readFileSync(file, "utf8")));
if (!dry && (!src.reviewedBy || !src.reviewedOn)) throw new Error(`${file} is not reviewed yet: the owner sets "reviewedBy" and "reviewedOn" first (or run with --dry).`);

const db = jobDb();
const { data: existing } = await db.from("feed").select("id, source_url").not("source_url", "is", null);
const have = new Map((existing ?? []).map((f) => [f.source_url, f.id]));
let created = 0;
let kept = 0;

for (const f of src.newsroomFeeds) {
  if (have.has(f.url)) {
    console.log(`kept     ${f.name} (already a source)`);
    kept += 1;
    continue;
  }
  console.log(`${dry ? "would add" : "add     "} ${f.name} · ${f.url}`);
  if (dry) continue;
  const { error } = await db.rpc("create_feed", { p_kind: "feed_url", p_lane: "news", p_name: f.name, p_language: f.language, p_country: src.country, p_source_url: f.url, p_enabled: true, p_schedule: "daily", p_level: "country", p_trust: "strong", p_note: `Radar country source (${file.replace(process.cwd() + "/", "")}, reviewed by ${src.reviewedBy} on ${src.reviewedOn}).` });
  if (error) throw new Error(`${f.name}: ${error.message}`);
  created += 1;
}

for (const s of src.officialSiteSearches) {
  const source = `radar-site:${cc}:${s.site}`;
  let feedId = have.get(source) ?? null;
  console.log(`${feedId ? "kept    " : dry ? "would add" : "add     "} ${s.name} · ${s.schedule} · ${s.queries.join(" | ")}`);
  if (dry) continue;
  if (!feedId) {
    const { data, error } = await db.rpc("create_feed", { p_kind: "site", p_lane: "agency_site", p_name: s.name, p_language: s.language, p_country: src.country, p_source_url: source, p_enabled: true, p_schedule: s.schedule, p_level: "country", p_trust: s.trust, p_note: `Radar country source (${file.replace(process.cwd() + "/", "")}, reviewed by ${src.reviewedBy} on ${src.reviewedOn}).` });
    if (error || !data) throw new Error(`${s.name}: ${error?.message ?? "no id"}`);
    feedId = data;
    created += 1;
  } else kept += 1;
  const { error: qe } = await db.rpc("set_feed_queries", { p_feed_id: feedId, p_queries: s.queries.map((q) => ({ query: q, language: s.language, country: src.country })), p_origin: "template" });
  if (qe) throw new Error(`${s.name} searches: ${qe.message}`);
}

console.log(`${src.country}: ${dry ? "dry run" : `${created} added`}, ${kept} already there.`);
