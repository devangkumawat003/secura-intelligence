/**
 * Buying-committee thought leadership (owner, 3 Nov 2026): Google News for each person's exact name with the dock / DFR /
 * drone words (every alias, NL/FR/EN; memory dock-aliases). One run of the research feed per person (zero hits recorded).
 * Results go to <out.jsonl> for a person to triage; nothing is saved, linked or created here.
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/people-voice.mts <people.json> <out.jsonl>
 */
import fs from "node:fs";
import { jobDb, sleep } from "@/modules/collectors/server/db";
import { newsSearch } from "@/modules/collectors/server/google-news";
const [peopleFile = "", out = "./people-voice.jsonl"] = process.argv.slice(2);
const db = jobDb();
const CC = (process.env.COUNTRY ?? "be").toLowerCase();
const { data: feed } = await db.from("feed").select("id").eq("source_url", `research:${CC}:people-voice`).single();
const people: { name: string; agency: string; title: string; lang: string; group: string }[] = JSON.parse(fs.readFileSync(peopleFile, "utf8"));
const WORDS: Record<string, string> = {
  de: '(Drohne OR Drohnen OR Drohnenstation OR "Drone in a Box" OR Dockingstation OR UAS OR Drohneneinheit OR Fachtagung OR Kongress OR Vortrag)',
  sv: '(drönare OR drönarna OR drönarstation OR "drone in a box" OR UAS OR konferens OR seminarium OR föredrag)',
  da: '(drone OR droner OR dronestation OR "drone in a box" OR UAS OR konference OR seminar OR oplæg)',
  fi: '(drooni OR droonit OR lennokki OR dronetelakka OR "drone in a box" OR UAS OR seminaari OR konferenssi)',
  is: '(dróni OR drónar OR drónastöð OR drónahýsi OR "drone in a box" OR ráðstefna OR málþing)',
  it: '(drone OR droni OR "drone in a box" OR "stazione drone" OR UAS OR convegno OR conferenza)',
  pl: '(dron OR drony OR dronów OR "stacja dokująca" OR "DJI Dock" OR BSP OR "bezzałogowy" OR konferencja OR wykład)',
  es: '(dron OR drones OR "drone in a box" OR "estación de drones" OR "DJI Dock" OR UAS OR RPAS OR jornada OR congreso OR ponencia)',
  ca: '(dron OR drons OR "estació de drons" OR "DJI Dock" OR UAS OR jornada OR congrés OR ponència)',
  en: '(drone OR drones OR "drone in a box" OR dock OR DFR OR "drone as first responder" OR conference OR panel OR webinar)',
  nl: '(drone OR drones OR "drone-in-a-box" OR dronebox OR dronedock OR dronehaven OR dronenetwerk OR "autonome drone" OR DFR OR "first responder" OR dock OR congres OR studiedag OR spreker)',
  no: '(drone OR droner OR dronen OR dronestasjon OR dronehangar OR droneboks OR "drone-in-a-box" OR "droner som første respons" OR DFR OR konferanse OR seminar OR foredrag)',
  fr: '(drone OR drones OR "drone-in-a-box" OR "station d\'accueil" OR "drone autonome" OR DFR OR "premier intervenant" OR colloque OR conférence OR orateur)',
};
for (const p of people) {
  const begin = await db.rpc("feed_run_begin", { p_feed_id: feed!.id });
  const runId = begin.data?.[0]?.run_id;
  let found = 0; let error: string | undefined;
  try {
    for (const lang of [...new Set([p.lang, "en"])]) { // an English-language person is searched once
      const q = lang === "en" ? `"${p.name}" (drone OR "drone in a box" OR dock OR DFR OR conference OR panel OR webinar)` : `"${p.name}" ${WORDS[p.lang] ?? WORDS.en}`;
      const items = await newsSearch(q, lang, CC.toUpperCase());
      found += items.length;
      fs.appendFileSync(out, JSON.stringify({ ...p, q, qlang: lang, items: items.map((i) => ({ title: i.title, link: i.link, source: i.sourceName, date: i.publishedAt?.slice(0, 10) })) }) + "\n");
      await sleep(2500);
    }
  } catch (e) { error = e instanceof Error ? e.message : String(e); }
  if (runId) await db.rpc("feed_run_finish", { p_run_id: runId, p_status: error ? "failed" : "succeeded", p_rows_in: found, p_rows_out: 0, p_error: error, p_strikes: 0, p_last_reasons: [] });
  console.log(`${p.name} (${p.agency}): ${found}${error ? " ERROR " + error : ""}`);
  if (error && /429/.test(error)) break;
}
