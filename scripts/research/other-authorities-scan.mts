// Read-only: which saved Belgian pages name a non-police, non-fire public body near a drone or dock word?
// Brief: docs/research/be/prompts/other-authorities.md, step 4 (rescan before searching the web).
//   npx tsx --env-file=.env.local scripts/research/other-authorities-scan.mts
import fs from "node:fs";
import { jobDb } from "@/modules/collectors/server/db";
import { readSnapshot } from "@/modules/extraction/server";
const db = jobDb();

const DRONE = /(dron|drohne|DIAB|in-a-box|dronehaven|docking|station d.accueil|dockingstation|RPAS|UAS\b|UAV|Matrice|M4TD|M3TD|Dock ?[123]\b|Mavic)/i;
const BODIES: Record<string, RegExp> = {
  prisons: /(gevangenis|prison|penitentia|p[eé]nitentiaire|Justitie|SPF Justice|FOD Justitie|Haren|EPI\b|Gefängnis)/i,
  "civil-protection": /(Civiele Bescherming|Protection civile|Zivilschutz|Crisn[eé]e|Brasschaat|civil protection)/i,
  crisis: /(Crisiscentrum|Centre de crise|NCCN|Krisenzentrum|gouverneur|governor|noodplanning|planification d.urgence|plan d.urgence)/i,
  "sar-coast": /(MRCC|Kustwacht|garde c[oô]ti[eè]re|coast ?guard|MDK|Maritieme Dienstverlening|Scheepvaartpolitie|police de la navigation|Loodswezen|reddingsdienst|sauvetage|search and rescue|waterredding)/i,
  ems: /(Rode Kruis|Croix-Rouge|Red Cross|HC112|noodcentrale|centre 112|ambulance|MUG\b|SMUR)/i,
  customs: /(douane|Douane|Zoll|customs|AAD&A|accijnzen|accises)/i,
  ports: /(Port of Antwerp|Port of Antwerp-Bruges|Havenbedrijf|North Sea Port|Port de Li[eè]ge|Port of Brussels|Port de Bruxelles|Haven van Brussel|Port of Limburg|havenkapitein|D-Hive)/i,
  airports: /(Brussels Airport|Li[eè]ge Airport|Charleroi|Brussels South|Ostend-Bruges|Oostende-Brugge|Antwerp Airport|luchthaven|a[eé]roport)/i,
  regional: /(Natuur en Bos|Vlaamse Waterweg|SPW\b|Service public de Wallonie|Wegen en Verkeer|Brussel Mobiliteit|Bruxelles Mobilit|Vlaamse Milieumaatschappij|VMM\b|Agentschap)/i,
  infrastructure: /(Infrabel|Elia\b|Fluxys|De Watergroep|SWDE|Vivaqua|Aquafin|NMBS|SNCB|Fluvius|ORES\b)/i,
};

const { data: feeds } = await db.from("feed").select("id").eq("country", "BE");
const ids = new Set<string>();
for (const f of feeds ?? []) for (let o = 0; ; o += 1000) {
  const { data } = await db.from("feed_hit").select("source_item_id").eq("feed_id", f.id).range(o, o + 999);
  (data ?? []).forEach((h) => ids.add(h.source_item_id));
  if ((data ?? []).length < 1000) break;
}
const list = [...ids];
const out: Record<string, string[]> = Object.fromEntries(Object.keys(BODIES).map((k) => [k, []]));
for (let i = 0; i < list.length; i += 100) {
  const { data } = await db.from("source_item").select("id, url, title, publish_date, snapshot_path").in("id", list.slice(i, i + 100));
  for (const s of data ?? []) {
    const text = (await readSnapshot(db, s.snapshot_path)) ?? "";
    const lines = text.split(/\n+/);
    for (const [group, re] of Object.entries(BODIES)) {
      const hits = lines.filter((l) => re.test(l) && DRONE.test(l));
      if (hits.length) out[group]!.push(`## ${s.publish_date ?? "?"} | ${s.title?.slice(0, 110)}\n${s.url}\n[${s.id}]\n${hits.slice(0, 3).map((l) => "  > " + l.slice(0, 300)).join("\n")}`);
    }
  }
}
fs.mkdirSync("docs/research/logs/runs", { recursive: true });
for (const [group, rows] of Object.entries(out)) fs.writeFileSync(`docs/research/logs/runs/other-${group}.txt`, rows.join("\n\n"));
console.log(`${list.length} pages checked`);
for (const [group, rows] of Object.entries(out)) console.log(`${group}: ${rows.length} pages`);
