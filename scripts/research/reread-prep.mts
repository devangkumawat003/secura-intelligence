/**
 * Second read, step 1 (owner, 4 Nov 2026; plan ~/.claude/plans/okay-so-all-the-wobbly-pancake.md). Read-only: writes
 * nothing to the database. For every page any research source of one country saved:
 *   <out>/pages/<id>.txt   the saved text (one file per page, for one reader agent per page)
 *   <out>/pages.jsonl      page facts: url, title, dates, language, tier, origin, linked accounts, names on the page
 *   <out>/answers.jsonl    the suggestions the app's reader already made on the page, with their status
 *   <out>/hits.tsv         keyword tags per page (drone, dock, vendor, event, stage), kept for the report only
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/reread-prep.mts be <out dir>
 */
import fs from "node:fs";
import path from "node:path";
import { jobDb } from "@/modules/collectors/server/db";
import { readSnapshot } from "@/modules/extraction/server";
import { mentionsDock } from "@/modules/extraction/rules/dock-words";
import { NATIVE_KEYWORDS, VENDOR_WORDS, DOCK_ONLY_AIRCRAFT } from "@/modules/collectors/rules/keywords";

const cc = (process.argv[2] ?? "").toLowerCase();
const out = process.argv[3];
if (!/^[a-z]{2}$/.test(cc) || !out) throw new Error("usage: reread-prep.mts <cc> <out dir>");
fs.mkdirSync(path.join(out, "pages"), { recursive: true });
const db = jobDb();

async function all<T>(q: (f: number, t: number) => PromiseLike<{ data: T[] | null; error: unknown }>): Promise<T[]> {
  const rows: T[] = [];
  for (let f = 0; ; f += 1000) {
    const { data, error } = await q(f, f + 999);
    if (error) throw error;
    rows.push(...(data ?? []));
    if ((data ?? []).length < 1000) break;
  }
  return rows;
}

// Same feed choice as export-be.mts: research sources of the country, plus any feed set to the country.
const feeds = await all<{ id: string; name: string; source_url: string | null }>((f, t) =>
  db.from("feed").select("id, name, source_url").or(`source_url.like.research:${cc}:%,country.eq.${cc.toUpperCase()}`).range(f, t));
const feedsOf = new Map<string, string[]>();
for (let i = 0; i < feeds.length; i += 50) {
  const chunk = feeds.slice(i, i + 50);
  const hits = await all<{ feed_id: string; source_item_id: string }>((f, t) =>
    db.from("feed_hit").select("feed_id, source_item_id").in("feed_id", chunk.map((x) => x.id)).range(f, t));
  for (const h of hits) {
    const name = feeds.find((x) => x.id === h.feed_id);
    const label = name?.source_url?.replace(`research:${cc}:`, "") ?? name?.name ?? h.feed_id;
    feedsOf.set(h.source_item_id, [...new Set([...(feedsOf.get(h.source_item_id) ?? []), label])]);
  }
}
const ids = [...feedsOf.keys()];
console.log(`${feeds.length} sources, ${ids.length} pages`);

type Item = { id: string; url: string; title: string | null; publish_date: string | null; fetched_at: string | null; language: string | null; tier: string | null; snapshot_path: string | null; origin_item_id: string | null; supersedes_item_id: string | null };
const items: Item[] = [];
const answers: Record<string, unknown>[] = [];
const mentions: { source_item_id: string | null; raw_text: string; entity_kind: string; resolution: string; resolved_account_id: string | null }[] = [];
for (let i = 0; i < ids.length; i += 150) {
  const chunk = ids.slice(i, i + 150);
  items.push(...(await all<Item>((f, t) => db.from("source_item").select("id, url, title, publish_date, fetched_at, language, tier, snapshot_path, origin_item_id, supersedes_item_id").in("id", chunk).range(f, t))));
  answers.push(...(await all<Record<string, unknown>>((f, t) => db.from("research_answer").select("id, source_item_id, question, field, value, words, status, account_id, mention_id, origin, reason, verifier_verdict").in("source_item_id", chunk).range(f, t))));
  mentions.push(...(await all<(typeof mentions)[number]>((f, t) => db.from("mention").select("source_item_id, raw_text, entity_kind, resolution, resolved_account_id").in("source_item_id", chunk).range(f, t))));
}
const accIds = [...new Set(mentions.map((m) => m.resolved_account_id).filter((x): x is string => !!x))];
const accName = new Map<string, string>();
for (let i = 0; i < accIds.length; i += 150) {
  const rows = await all<{ id: string; canonical_name: string }>((f, t) => db.from("account").select("id, canonical_name").in("id", accIds.slice(i, i + 150)).range(f, t));
  rows.forEach((a) => accName.set(a.id, a.canonical_name));
}
const supersededBy = new Map<string, string>();
items.forEach((it) => { if (it.supersedes_item_id) supersededBy.set(it.supersedes_item_id, it.id); });

// Keyword tags (report only; they never decide what is read).
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const wordsRe = (list: readonly string[]) => new RegExp(`(?<![\\p{L}\\d])(?:${list.map(esc).join("|")})(?![\\p{L}\\d])`, "giu");
const langs = ["en", "nl", "fr", "de"] as const;
const DRONE = wordsRe([...new Set(langs.flatMap((l) => NATIVE_KEYWORDS[l]?.drone ?? [])), "RPAS", "drone-team", "droneteam", "dronepiloot", "télépilote"]);
const COMPETITORS = ["Parrot", "Autel", "Teledyne", "FLIR", "Quantum Systems", "Wingtra", "senseFly", "Skeye", "SkeyDrone", "Sabca", "DroneSense", "Dedrone", "FlightHub", "Hoverfly", "Elistair", "Azur Drones", "Percepto", "Airobotics", "Sky-Watch", "Freefly", "Yuneec", "Acecore", "Nokia", "Citymesh", "Skydio", "Flock", "BRINC", "Axon", "Aeromon", "Unifly", "Droneport", "Drone4D", "Safety Drones"];
const VENDOR = wordsRe([...VENDOR_WORDS, ...DOCK_ONLY_AIRCRAFT, ...COMPETITORS, "Mavic", "Matrice", "Phantom", "Inspire", "Zenmuse"]);
const EVENT = /\b(studiedag|studienamiddag|congres|congrès|colloque|journée d['’]étude|symposium|seminar|séminaire|webinar|conferentie|conférence|conference|beurs|salon|vakbeurs|kongress|summit|expo|keynote|spreker|sprekers|orateur|intervenant|panel|DroneVision|Drone Days|Dronedays|Milipol|Interschutz|Amsterdam Drone Week|Xponential|World Police Summit|Eurosatory|BeUAS|NestGen)\b/gi;
const STAGE = /\b(proefproject|pilootproject|test(?:fase|periode)?|projet[- ]pilote|phase de test|essai|aanbesteding|overheidsopdracht|marché public|gunning|attribution|aangekocht|aankoop|acquisition|achat|in gebruik|opérationnel|operationeel|ingezet|uitbreiding|extension|stopgezet|arrêté|plans? to|will deploy|zal|va|pilot|tender|deployed|operational)\b/gi;
const count = (re: RegExp, text: string) => { re.lastIndex = 0; return [...text.matchAll(re)].length; };

const pagesOut: string[] = [];
const tsv: string[] = ["id\tdrone\tdock\tvendor\tevent\tstage\tchars\turl"];
let n = 0, empty = 0;
for (const it of items) {
  n++;
  const file = path.join(out, "pages", `${it.id}.txt`);
  let text = fs.existsSync(file) ? fs.readFileSync(file, "utf8") : "";
  // Storage downloads fail now and then under load: an empty file is fetched again, up to 4 tries with a pause.
  for (let attempt = 0; !text && it.snapshot_path && attempt < 4; attempt++) {
    if (attempt) await new Promise((r) => setTimeout(r, 1500 * attempt));
    text = (await readSnapshot(db, it.snapshot_path)) ?? "";
  }
  fs.writeFileSync(file, text);
  if (!text.trim()) empty++;
  const ms = mentions.filter((m) => m.source_item_id === it.id);
  const dockLines = text.split(/\n+/).filter((l) => mentionsDock(l)).length;
  pagesOut.push(JSON.stringify({
    id: it.id, url: it.url, title: it.title, publish_date: it.publish_date, fetched_at: it.fetched_at, language: it.language, tier: it.tier,
    origin_id: it.origin_item_id ?? it.id, superseded_by: supersededBy.get(it.id) ?? null, feeds: feedsOf.get(it.id) ?? [], chars: text.length,
    wayback: /web\.archive\.org/.test(it.url) || /Wayback Machine copy/.test(it.title ?? ""),
    accounts: [...new Set(ms.map((m) => m.resolved_account_id).filter((x): x is string => !!x))].map((id) => ({ id, name: accName.get(id) ?? null })),
    names: ms.map((m) => ({ text: m.raw_text, kind: m.entity_kind, resolution: m.resolution })),
  }));
  tsv.push([it.id, count(DRONE, text), dockLines, count(VENDOR, text), count(EVENT, text), count(STAGE, text), text.length, it.url].join("\t"));
  if (n % 200 === 0) console.log(`  ${n}/${items.length}`);
}
fs.writeFileSync(path.join(out, "pages.jsonl"), pagesOut.join("\n") + "\n");
fs.writeFileSync(path.join(out, "answers.jsonl"), answers.map((a) => JSON.stringify(a)).join("\n") + "\n");
fs.writeFileSync(path.join(out, "hits.tsv"), tsv.join("\n") + "\n");
console.log({ pages: items.length, emptyText: empty, answers: answers.length, mentions: mentions.length });
