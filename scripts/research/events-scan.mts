/**
 * Events research (owner, 3 Nov 2026; plan ~/.claude/plans/belgium-events-speakers-relationship-map.md, Step 1 lane 4):
 * read-only scan of every saved page's text for named events and event words. Writes nothing to the database.
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/events-scan.mts <cache dir> <out.json>
 */
import fs from "node:fs";
import path from "node:path";
import { jobDb } from "@/modules/collectors/server/db";
import { readSnapshot } from "@/modules/extraction/server";
const [cacheDir = "./.cache-pages", out = "./events-scan.json"] = process.argv.slice(2);
fs.mkdirSync(cacheDir, { recursive: true });
const db = jobDb();
const items: { id: string; url: string; title: string | null; publish_date: string | null; snapshot_path: string | null; language: string | null }[] = [];
for (let from = 0; ; from += 1000) {
  const { data, error } = await db.from("source_item").select("id, url, title, publish_date, snapshot_path, language").order("created_at").range(from, from + 999);
  if (error) throw new Error(error.message);
  items.push(...(data ?? []));
  if (!data || data.length < 1000) break;
}
console.log(`${items.length} saved pages`);
const NAMED = ["Milipol", "Interschutz", "Enforce Tac", "GPEC", "Polizeikongress", "Police Congress", "Security & Policing", "Security and Policing", "International Security Expo", "Counter Terror Expo", "EENA", "Amsterdam Drone Week", "CEPOL", "Europol", "EASA", "IACP", "FDIC", "Xponential", "AUVSI", "Commercial UAV Expo", "DroneResponders", "Energy Drone", "World Police Summit", "Intersec", "ISNR", "Policing & Security", "Policing and Security", "Drone Days", "Dronedays", "BeUAS", "Citymesh", "Safety Drones", "Agoria", "Brandweervereniging", "Fédération royale", "Vaste Commissie", "VCLP", "Commission permanente de la police locale", "CPPL", "Politeia", "Vandenbroele", "Kluwer", "U-space", "Eurosatory", "SOFINS", "Expodrone", "Drone Summit", "DFR"];
const WORDS = /\b(studiedag|studienamiddag|studievoormiddag|congres|congrès|colloque|journée d'étude|journée d’étude|symposium|seminar|séminaire|webinar|conferentie|conférence|conference|beurs|salon|vakbeurs|fachtagung|kongress|summit|expo|keynote|spreker|sprekers|orateur|intervenant|panel|dienstreis|mission à l'étranger|buitenlandse reis|deelname aan|participation à)\b/gi;
const hits: unknown[] = [];
let n = 0;
for (const it of items) {
  n++;
  const f = path.join(cacheDir, `${it.id}.txt`);
  let text: string | null = fs.existsSync(f) ? fs.readFileSync(f, "utf8") : null;
  if (text === null) { text = (await readSnapshot(db, it.snapshot_path)) ?? ""; fs.writeFileSync(f, text); }
  if (n % 200 === 0) console.log(`  ${n}/${items.length}`);
  const named: Record<string, string[]> = {};
  for (const name of NAMED) {
    const re = new RegExp(name.replace(/[.*+?^${}()|[\]\\&]/g, (c) => (c === "&" ? "&" : "\\" + c)), "gi");
    const ctx: string[] = [];
    for (const m of text.matchAll(re)) { ctx.push(text.slice(Math.max(0, (m.index ?? 0) - 160), (m.index ?? 0) + 200).replace(/\s+/g, " ")); if (ctx.length >= 3) break; }
    if (ctx.length) named[name] = ctx;
  }
  const words = [...new Set([...text.matchAll(WORDS)].map((m) => m[0].toLowerCase()))];
  const lineHits = text.split(/\n+/).filter((l) => WORDS.test(l) && /drone|drones|dji|uav|rpas|dock/i.test(l)).slice(0, 6).map((l) => l.slice(0, 300));
  WORDS.lastIndex = 0;
  if (Object.keys(named).length || lineHits.length) hits.push({ id: it.id, url: it.url, title: it.title, date: it.publish_date, lang: it.language, named, words, lines: lineHits });
}
fs.writeFileSync(out, JSON.stringify(hits, null, 1));
console.log(`${hits.length} pages mention an event; written to ${out}`);
