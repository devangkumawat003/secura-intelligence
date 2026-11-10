/**
 * Champion records (owner, 4 Nov 2026): Firecrawl web search for each person's exact name with drone / DFR / dock words
 * and talk words, in the person's language and English. Twin of people-voice.mts (Google News). One run of the
 * research:be:people-voice feed per person (zero hits recorded). LinkedIn results are dropped (the owner does LinkedIn
 * by hand). Results go to <out.jsonl> for triage; nothing is saved, linked or created here.
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/people-web.mts <people.json> <out.jsonl>
 */
import fs from "node:fs";
import { jobDb, sleep } from "@/modules/collectors/server/db";
import { firecrawlConfig, webSearch } from "@/modules/collectors/server/firecrawl";
const [peopleFile = "", out = "./people-web.jsonl"] = process.argv.slice(2);
const db = jobDb();
const fc = firecrawlConfig();
if (!fc) throw new Error("Firecrawl is not configured");
const CC = (process.env.COUNTRY ?? "be").toLowerCase();
const { data: feed } = await db.from("feed").select("id").eq("source_url", `research:${CC}:people-voice`).single();
const people: { name: string; agency: string; title: string; lang: string; en?: boolean }[] = JSON.parse(fs.readFileSync(peopleFile, "utf8"));
const WORDS: Record<string, string> = {
  de: '(Drohne OR Drohnen OR Drohnenstation OR "Drone in a Box" OR Vortrag OR Fachtagung OR Kongress)',
  sv: '(drönare OR drönarstation OR "drone in a box" OR föredrag OR konferens)',
  da: '(drone OR droner OR dronestation OR "drone in a box" OR oplæg OR konference)',
  fi: '(drooni OR droonit OR lennokki OR dronetelakka OR seminaari OR konferenssi)',
  is: '(dróni OR drónar OR drónastöð OR ráðstefna OR málþing)',
  it: '(drone OR droni OR "drone in a box" OR convegno OR conferenza)',
  nl: '(drone OR drones OR dronebox OR "drone-in-a-box" OR droneteam OR UAS OR spreker OR studiedag OR congres)',
  fr: '(drone OR drones OR "drone-in-a-box" OR "cellule drone" OR UAS OR orateur OR colloque OR conférence)',
  no: '(drone OR droner OR dronestasjon OR dronehangar OR "drone-in-a-box" OR DFR OR foredrag OR konferanse OR seminar)',
  pl: '(dron OR drony OR dronów OR "stacja dokująca" OR "DJI Dock" OR BSP OR "bezzałogowy" OR konferencja OR wykład)',
  es: '(dron OR drones OR "drone in a box" OR "estación de drones" OR "DJI Dock" OR UAS OR RPAS OR jornada OR congreso OR ponencia)',
  ca: '(dron OR drons OR "estació de drons" OR "DJI Dock" OR UAS OR jornada OR congrés OR ponència)',
  en: '(drone OR drones OR "drone in a box" OR UAS OR DFR OR speaker OR conference OR webinar OR panel)',
};
const seen = new Set<string>();
let credits = 0;
for (const p of people) {
  const begin = await db.rpc("feed_run_begin", { p_feed_id: feed!.id });
  const runId = begin.data?.[0]?.run_id;
  let found = 0; let error: string | undefined;
  try {
    for (const lang of [p.lang, ...(p.en === false ? [] : ["en"])]) { // en: false skips the English search (a local chief rarely appears in English)
      const key = `${p.name}|${lang}`;
      if (seen.has(key)) continue;
      seen.add(key);
      const q = `"${p.name}" ${WORDS[lang] ?? WORDS.en} -site:linkedin.com`;
      const r = await webSearch(fc, { query: q, country: CC.toUpperCase(), limit: 10 });
      credits += r.credits;
      const items = r.results.filter((i) => !/linkedin\.com/i.test(i.url));
      found += items.length;
      fs.appendFileSync(out, JSON.stringify({ ...p, q, qlang: lang, items }) + "\n");
      await sleep(1200);
    }
  } catch (e) { error = e instanceof Error ? e.message : String(e); }
  if (runId) await db.rpc("feed_run_finish", { p_run_id: runId, p_status: error ? "failed" : "succeeded", p_rows_in: found, p_rows_out: 0, p_error: error, p_strikes: 0, p_last_reasons: [] });
  console.log(`${p.name} (${p.agency}): ${found}${error ? " ERROR " + error : ""}`);
  if (error && /429|402/.test(error)) break;
}
console.log({ credits });
