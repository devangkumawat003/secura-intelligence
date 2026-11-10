// Read-only (COUNTRY=no for Norway; default be): for every person employed at an account in the country, find saved pages where the name appears near event words.
import fs from "node:fs";
import { jobDb } from "@/modules/collectors/server/db";
import { readSnapshot } from "@/modules/extraction/server";
const db = jobDb();
const EVENT = /spreker|sprekers|keynote|panel|studiedag|congres|symposium|seminar|webinar|conferentie|conference|intervenant|orateur|colloque|salon|beurs|summit|workshop|presentatie|présentation|vortrag|Referent|Tagung|Messe/i;
const { data: acc } = await db.from("account").select("id, canonical_name").eq("country_code", (process.env.COUNTRY ?? "be").toUpperCase()).is("merged_into_id", null);
const accName = new Map((acc ?? []).map((a) => [a.id, a.canonical_name]));
const emp: { person_id: string; account_id: string }[] = [];
const ids = [...accName.keys()];
for (let i = 0; i < ids.length; i += 100) { const { data } = await db.from("employment").select("person_id, account_id").in("account_id", ids.slice(i, i + 100)); emp.push(...(data ?? [])); }
const pids = [...new Set(emp.map((e) => e.person_id))];
const people: { id: string; full_name: string }[] = [];
for (let i = 0; i < pids.length; i += 100) { const { data } = await db.from("person").select("id, full_name").in("id", pids.slice(i, i + 100)); people.push(...(data ?? [])); }
const named = people.filter((p) => p.full_name && p.full_name.trim().split(/\s+/).length >= 2);
const res = named.map((p) => ({ p, re: new RegExp(p.full_name.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\s+/g, "\\s+"), "i") }));
const { data: feeds } = await db.from("feed").select("id").or(`source_url.like.research:${(process.env.COUNTRY ?? "be").toLowerCase()}:%,country.eq.${(process.env.COUNTRY ?? "be").toUpperCase()}`);
const items = new Set<string>();
for (const f of feeds ?? []) for (let o = 0; ; o += 1000) { const { data } = await db.from("feed_hit").select("source_item_id").eq("feed_id", f.id).range(o, o + 999); (data ?? []).forEach((h) => items.add(h.source_item_id)); if ((data ?? []).length < 1000) break; }
const hits: string[] = []; const list = [...items]; const found = new Set<string>();
for (let i = 0; i < list.length; i += 100) {
  const { data } = await db.from("source_item").select("id, url, title, publish_date, snapshot_path").in("id", list.slice(i, i + 100));
  for (const s of data ?? []) {
    const text = (await readSnapshot(db, s.snapshot_path)) ?? "";
    if (!EVENT.test(text) && !EVENT.test(s.title ?? "")) continue;
    for (const { p, re } of res) {
      const m = re.exec(text); if (!m) continue;
      const near = text.slice(Math.max(0, m.index - 400), m.index + 400);
      if (!EVENT.test(near)) continue;
      found.add(p.id);
      const emps = emp.filter((e) => e.person_id === p.id).map((e) => accName.get(e.account_id)).join("; ");
      hits.push(`${p.full_name} (${emps}) | ${s.publish_date ?? "?"} | ${s.title?.slice(0, 90)} | ${s.url}\n  > ${near.replace(/\s+/g, " ").slice(250, 550)}`);
    }
  }
}
fs.writeFileSync(`docs/research/logs/runs/${(process.env.COUNTRY ?? "be").toLowerCase() === "be" ? "" : (process.env.COUNTRY ?? "").toLowerCase() + "-"}people-at-events.txt`, hits.join("\n\n"));
console.log(`${named.length} named people, ${list.length} pages checked, ${found.size} people found near event words, ${hits.length} mentions`);
