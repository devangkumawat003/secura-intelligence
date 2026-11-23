/**
 * Merge duplicate event series (owner, 18 Nov 2026: "yes do it both"). The app has no merge action for event series;
 * the research loaders created the same event twice when a page named it in another language. Dry run by default.
 * For each [keeper, duplicate]: every edition of the duplicate moves to the keeper series; when the keeper already has
 * an edition of that year, the duplicate edition's rows (appearances, presences, participations, meetings, why-go,
 * mentions) move onto the keeper's edition (a row already there is the same fact and the duplicate copy is dropped),
 * then the empty edition and the empty series are removed. Every step is printed.
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/merge-event-series.mts [--write]
 * Major events batch 11 (23 Nov 2026): `--pair <keeper id> <duplicate id> <label>` merges only that pair (the list
 * below and the renames are skipped). Edition details, sessions, figures and agenda checks now move too (they block
 * the edition's removal otherwise); the duplicate's cached synopsis is dropped like the why-go text.
 */
import { jobDb } from "@/modules/collectors/server/db";
const db = jobDb();
const WRITE = process.argv.includes("--write");
const pairAt = process.argv.indexOf("--pair");
const ONE: [string, string, string] | null = pairAt >= 0 ? [process.argv[pairAt + 1] ?? "", process.argv[pairAt + 2] ?? "", process.argv[pairAt + 3] ?? "pair"] : null;
const LISTED: [string, string, string][] = [
  ["dfd9f654-3462-45ea-9943-ea35fc5f7d63", "608bf2a6-4c64-4457-a36c-45f1f7685ecd", "IACP"],
  ["dfd9f654-3462-45ea-9943-ea35fc5f7d63", "b90a0aec-0316-47fb-b608-e81c40664605", "IACP (Bosnian name)"],
  ["4d2e6bc7-fde0-482c-a769-050ed6b1cffb", "bf842895-f31d-42de-8264-9bd51fcdce6c", "INTERPOL European Regional Conference (Macedonian name)"],
  ["4d2e6bc7-fde0-482c-a769-050ed6b1cffb", "ebde83da-fb48-4876-a060-8a7cc5bc7717", "INTERPOL European Regional Conference (Lithuanian name)"],
  ["a370104b-2620-4a8b-a612-32d2dec2f350", "6c6d4718-fc92-4b26-94f4-808f725c7dee", "EMPOWER, INTEGRATE, GROW (Macedonian name)"],
  ["769dd3ed-80bc-4ef4-b03c-aec76be3205e", "dba4c013-d2eb-418c-8052-16fe774fe4ef", "DPPI SEE regional meeting (Serbian name)"],
  ["9fd76257-c5b2-4488-b38c-6b7c1738799c", "79056d85-4744-4663-b139-ce00ed6cc3f0", "European Police Chiefs Convention"],
  ["2b4839b8-0ec6-4961-8086-36e6728bcc7e", "848db52d-0dbe-4c5d-8e72-5ed7db18656e", "NKE disaster reduction day conference"],
  ["491c701d-8f4f-4ce0-97db-e192ed45385a", "91c52c07-449d-4b1a-9117-65ee35e62f1f", "Danske Beredskaber (Årsmødet renamed Beredskabskonferencen)"],
  ["c224dd92-435b-44fc-8b14-a07a5ad088ad", "811b40db-fa07-4605-9fbb-76029d1b4845", "Drone Seminar in Mikkeli"],
  ["7a7b3c9e-fc46-4b7d-9167-82cfdbc7a405", "e634934a-2418-4a7e-9566-1dae74ba8780", "ICAR Congress (German name)"],
  // Owner, 20 Nov 2026 ("do these also"): "Milipol Paris" is the same fair as "Milipol" (Paris Nord Villepinte).
  ["c728bdeb-dbfd-45f5-988e-689657eb7d05", "1d1ccc8a-fd71-4090-94db-bbc400d11953", "Milipol (Milipol Paris)"],
];
const PAIRS: [string, string, string][] = ONE ? [ONE] : LISTED;
const CHILD: [string, string][] = [["event_appearance", "edition_id"], ["event_presence", "edition_id"], ["event_participation", "edition_id"], ["event_meeting", "edition_id"], ["mention", "resolved_edition_id"],
  ["event_edition_detail", "edition_id"], ["event_session", "edition_id"], ["event_edition_figure", "edition_id"], ["event_agenda_check", "edition_id"]];
const say = (s: string) => console.log(s);
for (const [keep, dup, label] of PAIRS) {
  const { data: ks } = await db.from("event_series").select("id, name").eq("id", keep).maybeSingle();
  const { data: ds } = await db.from("event_series").select("id, name").eq("id", dup).maybeSingle();
  if (!ks || !ds) { say(`SKIP ${label}: series missing (keeper ${!!ks}, duplicate ${!!ds})`); continue; }
  say(`== ${label}: "${ds.name}" → "${ks.name}"`);
  const { data: kEd } = await db.from("event_edition").select("id, year").eq("series_id", keep);
  const { data: dEd } = await db.from("event_edition").select("id, year, edition_label").eq("series_id", dup);
  for (const e of dEd ?? []) {
    const target = (kEd ?? []).find((k) => k.year === e.year);
    if (!target) {
      say(`  move edition ${e.year} (${e.id.slice(0, 8)}) to the keeper series`);
      if (WRITE) { const r = await db.from("event_edition").update({ series_id: keep } as never).eq("id", e.id); if (r.error) say(`  FAIL move: ${r.error.message}`); }
      continue;
    }
    say(`  merge edition ${e.year} (${e.id.slice(0, 8)}) into keeper edition ${target.id.slice(0, 8)}`);
    for (const [t, col] of CHILD) {
      const { data: rows, error } = await db.from(t as never).select("id").eq(col, e.id);
      if (error) { say(`    ${t}: ${error.message}`); continue; }
      let moved = 0, dropped = 0;
      for (const r of (rows ?? []) as { id: string }[]) {
        if (!WRITE) { moved++; continue; }
        const u = await db.from(t as never).update({ [col]: target.id } as never).eq("id", r.id);
        if (!u.error) { moved++; continue; }
        if (u.error.code === "23505") { const d = await db.from(t as never).delete().eq("id", r.id); if (!d.error) { dropped++; continue; } say(`    FAIL drop ${t} ${r.id}: ${d.error.message}`); }
        else say(`    FAIL ${t} ${r.id}: ${u.error.message}`);
      }
      if ((rows ?? []).length) say(`    ${t}: ${moved} moved${dropped ? `, ${dropped} duplicate copies dropped` : ""}`);
    }
    // event_why_go is the AI "why go" text cached per edition (derived, rebuilt by the ai-text job): the duplicate's copy is dropped.
    if (WRITE) { const w = await db.from("event_why_go" as never).delete().eq("edition_id", e.id); if (w.error) say(`    FAIL drop why-go cache: ${w.error.message}`); }
    if (WRITE) { const w = await db.from("event_synopsis" as never).delete().eq("edition_id", e.id); if (w.error) say(`    FAIL drop synopsis cache: ${w.error.message}`); }
    if (WRITE) { const d = await db.from("event_edition").delete().eq("id", e.id); say(d.error ? `  FAIL remove edition: ${d.error.message}` : `  removed empty edition ${e.id.slice(0, 8)}`); }
  }
  if (WRITE) { const d = await db.from("event_series").delete().eq("id", dup); say(d.error ? `  FAIL remove series: ${d.error.message}` : `  removed empty series "${ds.name}"`); }
}
// Owner, 18 Nov 2026: "english names i prefer" for the merged series (the official English name of the event).
const RENAME: [string, string][] = ONE ? [] : [["4d2e6bc7-fde0-482c-a769-050ed6b1cffb", "INTERPOL European Regional Conference"]];
for (const [id, name] of RENAME) {
  const { data: cur } = await db.from("event_series").select("name").eq("id", id).maybeSingle();
  say(`rename "${cur?.name}" → "${name}"`);
  if (WRITE && cur) { const r = await db.from("event_series").update({ name } as never).eq("id", id); if (r.error) say(`  FAIL rename: ${r.error.message}`); }
}
process.exit(0);
