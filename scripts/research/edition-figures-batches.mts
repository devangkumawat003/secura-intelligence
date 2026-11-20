/**
 * Read-only: splits every event series into N research batches for the size-figures pass (owner, 19 Nov 2026).
 * Each series carries its editions (id, year, label, city, country) and the candidate lines from
 * edition-figures-scan.mts. Writes <dir>/batch-<n>.json.
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/edition-figures-batches.mts <candidates.json> <dir> [N]
 */
import fs from "node:fs";
import { jobDb } from "@/modules/collectors/server/db";
const [candFile = "", dir = ".", nArg = "3"] = process.argv.slice(2);
const N = Number(nArg);
const db = jobDb();
const cand = JSON.parse(fs.readFileSync(candFile, "utf8")) as { edition: string; pages: { item: string; url: string; lines: string[] }[] }[];
const byEdition = new Map(cand.map((c) => [c.edition, c.pages]));
const series: { id: string; name: string; aliases: string[] | null; usual_country_code: string | null; usual_city: string | null }[] = [];
for (let f = 0; ; f += 1000) { const { data } = await db.from("event_series").select("id, name, aliases, usual_country_code, usual_city").order("name").range(f, f + 999); series.push(...((data ?? []) as never[])); if ((data ?? []).length < 1000) break; }
const eds: { id: string; series_id: string; year: number | null; edition_label: string | null; city: string | null; country_code: string | null; start_date: string | null }[] = [];
for (let f = 0; ; f += 1000) { const { data } = await db.from("event_edition").select("id, series_id, year, edition_label, city, country_code, start_date").range(f, f + 999); eds.push(...((data ?? []) as never[])); if ((data ?? []).length < 1000) break; }
const rows = series.map((s) => {
  const mine = eds.filter((e) => e.series_id === s.id).sort((a, b) => (a.year ?? 0) - (b.year ?? 0));
  return { series: s.id, name: s.name, aliases: s.aliases ?? [], country: s.usual_country_code ?? mine.find((e) => e.country_code)?.country_code ?? null, city: s.usual_city ?? mine.find((e) => e.city)?.city ?? null,
    editions: mine.map((e) => ({ edition: e.id, year: e.year, label: e.edition_label, start: e.start_date, candidates: byEdition.get(e.id) ?? [] })) };
}).filter((r) => r.editions.length);
// spread series with candidates evenly; round-robin by country so each batch has a mix
rows.sort((a, b) => (a.country ?? "ZZ").localeCompare(b.country ?? "ZZ") || a.name.localeCompare(b.name));
const batches: typeof rows[] = Array.from({ length: N }, () => []);
rows.forEach((r, i) => batches[i % N]!.push(r)); // i % N < N
fs.mkdirSync(dir, { recursive: true });
batches.forEach((b, i) => fs.writeFileSync(`${dir}/batch-${i + 1}.json`, JSON.stringify(b, null, 1)));
console.log(batches.map((b, i) => `batch-${i + 1}: ${b.length} series, ${b.reduce((a, r) => a + r.editions.length, 0)} editions, ${b.filter((r) => r.editions.some((e) => e.candidates.length)).length} with candidates`).join("\n"));
process.exit(0);
