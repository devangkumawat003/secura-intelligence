// Read-only: search the saved text of every Belgian research page for words (for the review session's questions).
import { jobDb } from "@/modules/collectors/server/db";
import { readSnapshot } from "@/modules/extraction/server";
const db = jobDb();
const terms = process.argv.slice(2).map((t) => new RegExp(t, "i"));
const { data: feeds } = await db.from("feed").select("id").or("source_url.like.research:be:%,country.eq.BE");
const ids = new Set<string>();
for (const f of feeds ?? []) { for (let o = 0; ; o += 1000) { const { data } = await db.from("feed_hit").select("source_item_id").eq("feed_id", f.id).range(o, o + 999); (data ?? []).forEach((h) => ids.add(h.source_item_id)); if ((data ?? []).length < 1000) break; } }
const list = [...ids];
for (let i = 0; i < list.length; i += 200) {
  const { data } = await db.from("source_item").select("id, url, title, publish_date, snapshot_path").in("id", list.slice(i, i + 200));
  for (const s of data ?? []) {
    const text = (await readSnapshot(db, s.snapshot_path)) ?? "";
    for (const re of terms) { const m = text.split(/\n+/).filter((l) => re.test(l)); if (m.length) { console.log(`\n## [${re.source}] ${s.publish_date ?? "?"} ${s.title?.slice(0, 90)}\n${s.url}`); m.slice(0, 3).forEach((l) => console.log("  > " + l.slice(0, 330))); } }
  }
}
