// Read-only (batch rest, 18 Nov 2026): partner rows for the batch, event series in the app that look like
// ME / Africa / APAC shows, and a scan of saved event pages (items in the events and partner JSON files) for batch names.
//   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs docs/research/logs/partners-2026-11-18/rest/scan.mts
import fs from "node:fs";
import { jobDb } from "@/modules/collectors/server/db";
const db = jobDb();
const { readSnapshot } = await import("@/modules/extraction/server");

const batch = fs.readFileSync("docs/research/partners/batch-rest.tsv", "utf8").trim().split("\n").slice(1).map((l) => l.split("\t")[0]!.trim());
const { data: pr } = await db.from("partner").select("id, account_id, account:account!partner_account_id_fkey(canonical_name, country_code, website)").limit(1000);
const rows = (pr ?? []) as unknown as Array<{ account_id: string; account: { canonical_name: string; country_code: string | null; website: string | null } | null }>;
console.log("== partner rows");
for (const n of batch) {
  const hit = rows.filter((r) => (r.account?.canonical_name ?? "").toLowerCase() === n.toLowerCase());
  console.log(`${n}\t${hit.length}\t${hit.map((h) => `${h.account?.country_code ?? ""} ${h.account?.website ?? ""} ${h.account_id}`).join(" | ")}`);
}
console.log("== series");
const { data: ser } = await db.from("event_series").select("id, name, usual_country_code").limit(5000);
const re = /intersec|asial|police summit|isnr|gitex|idex|umex|drone|uav|unmanned|securex|aerospace|avalon|commuav|milipol|defen[cs]e|expo|middle east|africa|asia|saudi|dubai|xperience/i;
for (const s of ser ?? []) if (re.test(s.name) && !["BE","NL","DE","FR","IT","ES","PL","SE","NO","DK","FI","GB","IE","CH","AT","PT"].includes(s.usual_country_code ?? "")) console.log(`${s.name}\t${s.usual_country_code}\t${s.id}`);

if (process.argv.includes("--pages")) {
  const ids = new Set<string>();
  const files = [...fs.readdirSync("docs/research/logs/events-2026-11-18").filter((f) => f.endsWith(".json")).map((f) => `docs/research/logs/events-2026-11-18/${f}`),
    ...fs.readdirSync("docs/research/partners").filter((f) => f.endsWith(".json")).map((f) => `docs/research/partners/${f}`)];
  for (const f of files) {
    const walk = (o: unknown): void => {
      if (Array.isArray(o)) { o.forEach(walk); return; }
      if (o && typeof o === "object") for (const [k, v] of Object.entries(o)) {
        if ((k === "item" || k === "otherItems" || k === "items" || k === "page" || k === "pages") ) for (const m of JSON.stringify(v).matchAll(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/g)) ids.add(m[0]);
        walk(v);
      }
    };
    try { walk(JSON.parse(fs.readFileSync(f, "utf8"))); } catch { /* not JSON */ }
  }
  console.log(`== pages: ${ids.size} ids`);
  const pats: Array<[string, RegExp]> = [
    ["AIGC", /\bAIGC\b/], ["AISC", /\bAISC\b/], ["ASY Electronics", /ASY Electronics/i], ["Advanced Media", /Advanced Media/i], ["Aerodyne", /Aerodyne/i], ["Aeronex", /Aero ?Nex\b/i], ["Drone Centre", /The Drone Centre/i],
    ["Atinum", /Atinum/i], ["Basserah", /Basserah/i], ["ByteHeavy", /Byte ?Heavy/i], ["ComStar", /Com ?Star\b/i], ["DroneHub", /Drone ?Hub/i], ["EE Group", /\bEE Group/i],
    ["FEDS", /\bFEDS\b/], ["FS Systems", /FS Systems/i], ["Glider", /Glider[- ]Aerial/i], ["GoUAV", /Go ?UAV/i], ["Halo Robotics", /Halo Robotics/i], ["Hennies", /Hennies/i],
    ["Hexafactory", /Hexa ?factory/i], ["Hover UAV", /Hover ?UAV/i], ["IoT squared", /IoT ?squared/i], ["Neurosight", /Neurosight/i], ["NineTenths", /Nine ?Tenths/i],
    ["Ripper", /Ripper Corp|Ripper Group/i], ["SCG", /\bSCG\b/], ["Saudi Sicli", /Sicli/i], ["Sensorem", /Sensorem/i], ["Solectric", /Solectric/i], ["Sorabot", /Sorabot/i],
    ["Systronics", /Systronics/i], ["VHWare", /VH ?Ware/i], ["D1 store", /D1 ?Store/i], ["DC Geomatics", /DC Geomatics/i], ["Dijital Drones", /Dijital Drone/i],
    ["Fusion Integrated", /Fusion Integrated/i], ["HDRT", /\bHDRT\b/], ["Ibn Firnas", /Ibn Firnas/i], ["Integrated Aerosystems", /Integrated Aero ?systems/i], ["Nesma", /\bNesma\b/i],
    ["Ohio Drone Repair", /Ohio Drone/i], ["SSASS", /SSASS/i], ["Sirisoft", /Sirisoft/i], ["Skyller", /Skyller/i], ["TerraDrone", /Terra ?Drone/i], ["Wisemate", /Wise ?mate/i], ["Yarra Drones", /Yarra Drone/i],
  ];
  let n = 0;
  for (const id of ids) {
    n++;
    const { data: it } = await db.from("source_item").select("url, snapshot_path").eq("id", id).maybeSingle();
    if (!it) continue;
    const text = (await readSnapshot(db as never, it.snapshot_path ?? null)) ?? "";
    for (const [name, p] of pats) {
      const m = p.exec(text);
      if (m) console.log(`HIT ${name}\t${id}\t${it.url}\t…${text.slice(Math.max(0, m.index - 80), m.index + 120).replace(/\s+/g, " ")}…`);
    }
  }
  console.log(`scanned ${n}`);
}
process.exit(0);
