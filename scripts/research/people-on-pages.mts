/**
 * Read-only champion check (owner, 5 Nov 2026: "do champion research on them"). For each person in <people.json>, find the
 * saved pages of one country's feeds (feed country = <cc>) that name them (full name, or surname next to the first name),
 * and keep the sentences that hold the name, plus whether a drone word is within ~300 characters. Writes nothing.
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/people-on-pages.mts <cc> <people.json> <out.json>
 */
import fs from "node:fs";
import { jobDb } from "@/modules/collectors/server/db";
import { readSnapshot } from "@/modules/extraction/server";
const [cc = "", file = "", out = ""] = process.argv.slice(2);
const db = jobDb();
const people = JSON.parse(fs.readFileSync(file, "utf8")) as { name: string; agency: string; title: string; group: string }[];
const DRONE = /dron|droon|lennok|drohn|\buas\b|rpas|\buav\b|dock|drone-in-a-box|\bdfr\b|\bbsp\b|bezza/i;
const { data: feeds } = await db.from("feed").select("id").eq("country", cc.toUpperCase());
const fids = (feeds ?? []).map((f) => f.id);
const itemIds = new Set<string>();
for (let i = 0; i < fids.length; i += 50) for (let f = 0; ; f += 1000) { const { data } = await db.from("feed_hit").select("source_item_id").in("feed_id", fids.slice(i, i + 50)).range(f, f + 999); for (const r of data ?? []) itemIds.add(r.source_item_id); if (!data || data.length < 1000) break; }
const ids = [...itemIds];
console.error(`pages: ${ids.length}`);
const fold = (s: string) => s.normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/ø/g, "o").replace(/æ/g, "ae").replace(/å/g, "a").replace(/Ø/g, "O").toLowerCase();
const res: Record<string, { page: string; url: string; title: string; date: string | null; drone: boolean; words: string }[]> = {};
for (let i = 0; i < ids.length; i += 100) {
  const { data } = await db.from("source_item").select("id, url, title, publish_date, snapshot_path").in("id", ids.slice(i, i + 100));
  for (const it of data ?? []) {
    if (!it.snapshot_path) continue;
    const text = (await readSnapshot(db, it.snapshot_path).catch(() => null)) ?? "";
    const ft = fold(text);
    for (const p of people) {
      const parts = fold(p.name).split(/\s+/); const first = parts[0]!, last = parts[parts.length - 1]!;
      let at = ft.indexOf(fold(p.name));
      if (at < 0) { const re = new RegExp(`${first}[\\w\\s.-]{0,25}${last}`); const m = re.exec(ft); at = m ? m.index : -1; }
      if (at < 0) continue;
      const win = text.slice(Math.max(0, at - 300), at + 300).replace(/\s+/g, " ");
      (res[p.name] ??= []).push({ page: it.id, url: it.url, title: it.title ?? "", date: it.publish_date, drone: DRONE.test(win), words: win });
    }
  }
}
fs.writeFileSync(out, JSON.stringify(res, null, 1));
for (const p of people) { const r = res[p.name] ?? []; console.log(`${p.name} | ${p.agency} | pages ${r.length} | drone ${r.filter((x) => x.drone).length}`); }
