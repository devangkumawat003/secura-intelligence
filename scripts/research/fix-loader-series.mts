/**
 * 19 Nov 2026: the edition loaders added editions through name matching, which made a second series when a page wrote
 * the event's name differently ("Intertraffic Amsterdam" for Intertraffic). This moves each such edition to the series
 * the research meant (the "event.series" in the figures/details files). When the right series already has an edition of
 * that year, the rows on the extra edition (mentions, figures, details, appearances, presences) move onto it.
 * Nothing is deleted: the emptied editions and series stay until the owner agrees to remove them. Dry run by default.
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/fix-loader-series.mts [--write]
 */
import { jobDb } from "@/modules/collectors/server/db";
const db = jobDb();
const WRITE = process.argv.includes("--write");
// [right series, extra series made by the loader, label]
const PAIRS: [string, string, string][] = [
  ["2ce5223a-3e49-401b-85d7-595ef9e23a7b", "753557f4-150e-4a13-8902-4d17a69ce155", "WMRC"],
  ["8b66b000-9e30-4ced-9dff-543a5eab256e", "dc88937a-517b-4eda-a0db-08c32856bad1", "Salon des maires"],
  ["ce7001df-b191-4995-bd78-bc7ca7e03772", "70a25ff5-b948-4363-bddf-909c45ecda4f", "Congresul Primarilor"],
  ["7011a83d-6ec4-4051-a3f7-8a6378b3f54b", "db786f08-28d6-4f66-be31-177ca8bdad70", "LIMA"],
  ["a1ae2077-95e0-4d79-ad09-c17e22350473", "30c34632-3e57-410c-af2f-9c821c170270", "Intertraffic"],
  ["8c38b3be-182c-4d48-aad5-f9417ed6a7f5", "a6826a1c-e8c7-4560-bce9-1a63df3a24bc", "Future Forces Forum"],
  ["d0bdffeb-772f-4c62-b30f-56207aae0226", "c2d5249d-a9eb-4a8a-beab-d0b5f55bb458", "NADMEX"],
];
const CHILD: [string, string][] = [["mention", "resolved_edition_id"], ["event_edition_figure", "edition_id"], ["event_edition_detail", "edition_id"], ["event_appearance", "edition_id"], ["event_presence", "edition_id"], ["event_participation", "edition_id"]];
for (const [keep, extra, label] of PAIRS) {
  const [{ data: ks }, { data: xs }] = await Promise.all([db.from("event_series").select("name").eq("id", keep).maybeSingle(), db.from("event_series").select("name").eq("id", extra).maybeSingle()]);
  if (!ks || !xs) { console.log(`SKIP ${label}: series missing (right ${!!ks}, extra ${!!xs})`); continue; }
  console.log(`== ${label}: "${xs.name}" → "${ks.name}"`);
  const { data: kEd } = await db.from("event_edition").select("id, year").eq("series_id", keep);
  const { data: xEd } = await db.from("event_edition").select("id, year").eq("series_id", extra);
  for (const e of xEd ?? []) {
    const target = (kEd ?? []).find((k) => k.year === e.year);
    if (!target) {
      console.log(`  move edition ${e.year} (${e.id.slice(0, 8)}) to the right series`);
      if (WRITE) { const r = await db.from("event_edition").update({ series_id: keep } as never).eq("id", e.id); if (r.error) console.log(`  FAIL: ${r.error.message}`); }
      continue;
    }
    console.log(`  rows of edition ${e.year} (${e.id.slice(0, 8)}) → edition ${target.id.slice(0, 8)}`);
    for (const [t, col] of CHILD) {
      const { data: rows } = await db.from(t as never).select("id").eq(col, e.id);
      for (const r of (rows ?? []) as { id: string }[]) {
        if (!WRITE) continue;
        const u = await db.from(t as never).update({ [col]: target.id } as never).eq("id", r.id);
        if (u.error) console.log(`    ${t} ${r.id}: ${u.error.code === "23505" ? "already on the right edition (left where it is)" : u.error.message}`);
      }
      if ((rows ?? []).length) console.log(`    ${t}: ${(rows ?? []).length}`);
    }
  }
}
process.exit(0);
