/**
 * Read-only (owner, 19 Nov 2026: "get the scale and footfall of those events ... every number should come from a saved
 * page"). For every event edition, reads the saved pages already tied to it (the mention that made the edition, and the
 * pages behind its appearances and presences) and prints each sentence that has a number next to a size word
 * (visitors, attendees, delegates, exhibitors, speakers, countries, floor space) in the main European languages.
 * These are candidates only: a researcher reads each one, decides the metric, the edition it is about and whether it is
 * reported, expected or a yearly claim, and copies the exact words into the figures file. Writes nothing to the database.
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/edition-figures-scan.mts <out.json>
 */
import fs from "node:fs";
import { jobDb } from "@/modules/collectors/server/db";

const [outFile = "edition-figures-candidates.json"] = process.argv.slice(2);
const db = jobDb();
const { readSnapshot } = await import("@/modules/extraction/server");

/** Size words, native first. Matched case-insensitively near a number. */
const SIZE_WORDS = [
  // English
  "visitors", "attendees", "delegates", "participants", "exhibitors", "speakers", "countries", "nations", "sqm", "m²", "m2", "square metres", "square meters", "sq ft", "square feet", "trade visitors", "professionals", "registrants", "attendance",
  // German
  "besucher", "teilnehmer", "aussteller", "referenten", "länder", "nationen", "fachbesucher",
  // French
  "visiteurs", "participants", "exposants", "intervenants", "conférenciers", "pays", "congressistes",
  // Dutch
  "bezoekers", "deelnemers", "exposanten", "standhouders", "sprekers", "landen",
  // Italian, Spanish, Portuguese
  "visitatori", "partecipanti", "espositori", "relatori", "paesi", "visitantes", "asistentes", "expositores", "ponentes", "países", "participantes",
  // Nordic
  "besøkende", "deltakere", "utstillere", "besökare", "deltagare", "utställare", "besøgende", "deltagere", "udstillere", "kävijää", "osallistujaa", "näytteilleasettajaa",
  // Central and Eastern Europe
  "uczestników", "wystawców", "zwiedzających", "prelegentów", "návštěvníků", "účastníků", "vystavovatelů", "návštevníkov", "látogató", "résztvevő", "kiállító", "vizitatori", "participanți", "expozanți", "posjetitelja", "sudionika", "izlagača", "obiskovalcev", "udeležencev", "razstavljavcev", "посетилаца", "учесника", "излагача", "учасників", "відвідувачів", "експонентів", "dalyvių", "lankytojų", "dalībnieku", "apmeklētāju", "osalejat", "külastajat", "επισκέπτες", "συμμετέχοντες", "εκθέτες", "ziyaretçi", "katılımcı", "katılımcıyı", "katılımcının", "ziyaretçiyi", "firma",
];
const WORD_RE = new RegExp(`(${SIZE_WORDS.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "iu");
const NUM_RE = /\d[\d.,\s  ]*\d|\d/u;

const editions: { id: string; series_id: string; edition_label: string | null; year: number | null; event_series: { name: string } }[] = [];
for (let f = 0; ; f += 1000) {
  const { data, error } = await db.from("event_edition").select("id, series_id, edition_label, year, event_series!inner(name)").range(f, f + 999);
  if (error) throw error;
  editions.push(...((data ?? []) as never[]));
  if ((data ?? []).length < 1000) break;
}

async function pagesOf(editionId: string): Promise<string[]> {
  const [m, a, p] = await Promise.all([
    db.from("mention").select("source_item_id").eq("resolved_edition_id", editionId),
    db.from("event_appearance").select("source_item_id").eq("edition_id", editionId).not("source_item_id", "is", null),
    db.from("event_presence").select("source_item_id").eq("edition_id", editionId),
  ]);
  return [...new Set([...(m.data ?? []), ...(a.data ?? []), ...(p.data ?? [])].map((r) => r.source_item_id as string).filter(Boolean))];
}

const textCache = new Map<string, { url: string; title: string; text: string }>();
async function page(id: string) {
  const hit = textCache.get(id);
  if (hit) return hit;
  const { data: it } = await db.from("source_item").select("url, title, snapshot_path").eq("id", id).single();
  const text = ((await readSnapshot(db as never, it?.snapshot_path ?? null)) ?? "") as string;
  const out = { url: it?.url ?? "", title: it?.title ?? "", text };
  textCache.set(id, out);
  return out;
}

/** Sentences (or lines) with a number and a size word within ~60 characters of each other. */
function candidates(text: string): string[] {
  const out = new Set<string>();
  for (const line of text.split(/\n+|(?<=[.!?])\s+(?=[A-ZÀ-Ž0-9])/u)) {
    const s = line.trim();
    if (s.length < 6 || s.length > 400) continue;
    if (!NUM_RE.test(s) || !WORD_RE.test(s)) continue;
    // a number within 60 characters of a size word, either side; skip plain years and dates
    const near = [...s.matchAll(new RegExp(WORD_RE.source, "giu"))].some((w) => {
      const win = s.slice(Math.max(0, (w.index ?? 0) - 60), (w.index ?? 0) + w[0].length + 60);
      return [...win.matchAll(/\d[\d.,  ]*\d|\d/gu)].some((n) => { const v = n[0].replace(/[^\d]/g, ""); return v.length > 0 && !/^(19|20)\d\d$/.test(v) && Number(v) >= 5; });
    });
    if (near) out.add(s);
  }
  return [...out];
}

const result: { edition: string; series: string; label: string | null; year: number | null; pages: { item: string; url: string; lines: string[] }[] }[] = [];
let withHits = 0, pagesRead = 0;
for (const e of editions) {
  const ids = await pagesOf(e.id);
  const pages: { item: string; url: string; lines: string[] }[] = [];
  for (const id of ids) {
    const p = await page(id);
    pagesRead++;
    const lines = candidates(p.text);
    if (lines.length) pages.push({ item: id, url: p.url, lines: lines.slice(0, 25) });
  }
  if (pages.length) withHits++;
  result.push({ edition: e.id, series: e.event_series.name, label: e.edition_label, year: e.year, pages });
}
fs.writeFileSync(outFile, JSON.stringify(result, null, 1));
console.log({ editions: editions.length, editionsWithCandidates: withHits, pageReads: pagesRead, distinctPages: textCache.size, out: outFile });
process.exit(0);
