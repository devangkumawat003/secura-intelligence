// Read-only: which saved Belgian procurement/decision records mention a DJI Dock (or a dock-only DJI aircraft)?
import fs from "node:fs";
import { jobDb } from "@/modules/collectors/server/db";
import { readSnapshot } from "@/modules/extraction/server";
const db = jobDb();
const SLUGS = ["procurement", "councils", "councils-2", "council-pdfs", "lokaal-beslist", "deliberations", "frameworks", "approvals", "approvals-wal", "rooftops", "rooftops-wal", "insurance", "software", "budgets-plans", "funding", "bosa", "dji-dealers", "agency-sites", "fire-zones", "fire-councils"];
const RE = /(raamovereenkomst|raamcontract|aankoopcentrale|opdrachtencentrale|accord-cadre|centrale d.achats?|toetreding|adh[eé]sion|afroep|PZA\/20)[^\n]{0,200}(dron|DIAB|in-a-box|RPAS|remote piloted|UAS)|(dron|DIAB|in-a-box|RPAS|remote piloted)[^\n]{0,200}(raamovereenkomst|raamcontract|aankoopcentrale|accord-cadre|centrale d.achats?|toetreding|adh[eé]sion|afroep)/i;
const { data: feeds } = await db.from("feed").select("id").or(`source_url.in.(${SLUGS.map((s) => `research:be:${s}`).join(",")}),and(kind.eq.register,country.eq.BE)`);
const ids = new Set<string>();
for (const f of feeds ?? []) for (let o = 0; ; o += 1000) { const { data } = await db.from("feed_hit").select("source_item_id").eq("feed_id", f.id).range(o, o + 999); (data ?? []).forEach((h) => ids.add(h.source_item_id)); if ((data ?? []).length < 1000) break; }
const list = [...ids]; const out: string[] = [];
for (let i = 0; i < list.length; i += 100) {
  const { data } = await db.from("source_item").select("id, url, title, publish_date, snapshot_path").in("id", list.slice(i, i + 100));
  for (const s of data ?? []) {
    const text = (await readSnapshot(db, s.snapshot_path)) ?? "";
    const lines = text.split(/\n+/).filter((l) => RE.test(l));
    if (lines.length) out.push(`## ${s.publish_date ?? "?"} | ${s.title?.slice(0, 110)}\n${s.url}\n[${s.id}]\n${lines.slice(0, 3).map((l) => "  > " + l.slice(0, 300)).join("\n")}`);
  }
}
fs.writeFileSync("docs/research/logs/runs/framework-mentions.txt", out.join("\n\n"));
console.log(`${list.length} records checked, ${out.length} mention a drone framework or joining one`);
