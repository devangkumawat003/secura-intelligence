// Read-only: which saved Belgian pages record a drone purchase under €30,000 (accepted invoice / faible montant)?
import fs from "node:fs";
import { jobDb } from "@/modules/collectors/server/db";
import { readSnapshot } from "@/modules/extraction/server";
const db = jobDb();
const DRONE = /\bdron(e|es)\b|drone-in-a-box|dronebox|\bDJI\b|\bMavic\b|\bMatrice\b|\bRPAS\b|\bUAV\b|docking ?station/i;
const BUY = /aankoop|aan te kopen|aanschaf|gunning|gegund|bestelling|levering|aanvaarde factuur|opdracht|achat|acqu[ée]rir|acquisition|attribu|march[ée] public|faible montant|facture accept|bon de commande|commande|devis|offerte/i;
const SMALL = /aanvaarde factuur|facture accept[ée]e|faible montant|art(\.|ikel)?\s*92|article 92/i;
const AMT = /(?:€|EUR|euro)\s*([0-9]{1,3}(?:[ . ][0-9]{3})*(?:,[0-9]{1,2})?)|([0-9]{1,3}(?:[ . ][0-9]{3})*(?:,[0-9]{1,2})?)\s*(?:€|EUR|euro)/gi;
const num = (s: string) => Number(s.replace(/[ . ]/g, "").replace(",", "."));
const { data: feeds } = await db.from("feed").select("id, source_url, name").or("source_url.like.research:be:%,country.eq.BE");
const ids = new Map<string, string>();
for (const f of feeds ?? []) for (let o = 0; ; o += 1000) { const { data } = await db.from("feed_hit").select("source_item_id").eq("feed_id", f.id).range(o, o + 999); (data ?? []).forEach((h) => ids.set(h.source_item_id, f.source_url ?? f.name)); if ((data ?? []).length < 1000) break; }
const [SI, SN] = (process.env.SHARD ?? "0/1").split("/").map(Number) as [number, number];
const list = [...ids.keys()].sort().filter((_, k) => k % SN === SI); const out: { score: number; s: string }[] = [];
for (let i = 0; i < list.length; i += 100) {
  const { data } = await db.from("source_item").select("id, url, title, publish_date, snapshot_path").in("id", list.slice(i, i + 100));
  const texts = await Promise.all((data ?? []).map((s) => readSnapshot(db, s.snapshot_path).catch(() => null)));
  for (const [k0, s] of (data ?? []).entries()) {
    const text = texts[k0] ?? "";
    if (!DRONE.test(text) || !BUY.test(text)) continue;
    // sentences/lines that mention a drone and a purchase, with amounts
    const chunks = text.split(/(?<=[.;\n])\s+/).map((c) => c.trim()).filter((c) => c.length > 20);
    const hits: string[] = []; const small = SMALL.test(text) && DRONE.test(text) ? 1 : 0; const amts: number[] = [];
    chunks.forEach((c, k) => {
      const win = [chunks[k - 1] ?? "", c, chunks[k + 1] ?? ""].join(" ");
      if (!DRONE.test(win)) return;
      const a = [...c.matchAll(AMT)].map((m) => num(m[1] ?? m[2] ?? "")).filter((n) => n >= 300 && n < 30000);
      if ((a.length && BUY.test(win)) || SMALL.test(c)) { hits.push(c.slice(0, 350)); amts.push(...a); }
    });
    if (!hits.length) continue;
    const score = small * 2 + (amts.length ? 1 : 0);
    out.push({ score, s: `## [${score}] ${s.publish_date ?? "?"} | ${s.title?.slice(0, 120)}\n${s.url}\nfeed: ${ids.get(s.id)} · item ${s.id}\namounts<30k: ${[...new Set(amts)].join(", ") || "-"}\n${[...new Set(hits)].slice(0, 4).map((l) => "  > " + l).join("\n")}` });
  }
}
out.sort((a, b) => b.score - a.score);
fs.writeFileSync(process.argv[2] ?? "small-buys.txt", out.map((o) => o.s).join("\n\n"));
console.log(`shard ${SI}/${SN}: ${list.length} BE pages checked, ${out.length} with a drone purchase line (<€30k amount or small-purchase wording)`);
