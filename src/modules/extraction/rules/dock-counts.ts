import { foldChar } from "@/shared/name-fold";
import type { AnswerRow, AnswerSet } from "./answer-schema";
import { NUMBER_WORD_FORMS, numberWordValue, readsAsEnglish, valueInWords } from "./grounding";

/**
 * The dock-count rule (ported from Dock Radar 2.0's `dock_counts`, owner-approved 18 Nov 2026). Pure.
 *
 * - An explicit dock count always wins: "Eleven aircraft, nine docks" → 9 docks (11 drones).
 * - When the words show the programme is dock-based ("dock-based DFR", "docked drones", "drone-in-a-box",
 *   "launch from docking stations") and give only a drone count, docks = drones: "expanded to 26 dock-based
 *   drones" → 26.
 * - Number words are read (EN tens and "a dozen"; 1–20 in EN, NO/DA, DE, NL, ES, PT, FR as in `valueInWords`).
 * - A future, proposed or target number ("would allow … to install two docking stations") is not an installed
 *   count; a year is not a count; "DJI Dock 3" and "Matrice 4TD" are models, not counts; loading / dry / boat docks
 *   are not drone docks.
 *
 * `normaliseDockCounts` applies it to one agency's answers (only that agency's own words, so a page about several
 * agencies never lends one agency's numbers to another) before the answer check. The count it writes always comes
 * with the sentence that states it, so the value stays inside its words.
 */

const TENS: Record<string, number> = { twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };
const UNITS: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9 };
const EXTRA: Record<string, number> = { ...TENS, dozen: 12, "a dozen": 12 };

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const WORD_ALTS = [...new Set([...NUMBER_WORD_FORMS, ...Object.keys(EXTRA)])].sort((a, b) => b.length - a.length).map(esc).join("|");
const NUM = `(\\d{1,4}|(?:${Object.keys(TENS).join("|")})[- ](?:${Object.keys(UNITS).join("|")})|${WORD_ALTS})`;

const DOCK_NOUN =
  "(?:docking (?:locations|sites|stations?)|dock stations?|docks?(?![-\\p{L}\\p{N}_])|drone (?:stations?|nests?|ports?|boxes|hangars?)|" +
  "drone[- ]in[- ]a[- ]box(?:es)?|nests?|hangars?|dockingstation(?:s|en)?|dronebox(?:en|es)?|dronestations?|drohnenstation(?:en)?|" +
  "stations? d'accueil|dokker|dokkingstasjon(?:er)?|dronestasjon(?:er)?|systemes? drone[- ]in[- ]a[- ]box)";
const DRONE_NOUN = "(?:drones|aircraft|uavs|uas|quadcopters|drohnen|droner|droni)";
const STOP = "(?:with|a|an|the|of|per|from|to|and|in|at|on|by|for|or|than|more|meters|metres|km|miles|feet|sites)";
/** Up to three words (never a number) between the number and the noun: "nine rooftop docks", "11 Skydio X10 DFR drones". */
const GAP = `(?:(?!${STOP}(?![\\p{L}\\p{N}]))(?!\\d)[\\p{L}\\p{N}./+-]+\\s+){0,3}?`;
/** "DJI Dock 3", "Matrice 4TD", "M30": models, not counts. */
const MODEL_BEFORE = "(?<!dock )(?<!dock-)(?<!matrice )(?<![\\p{L}\\p{N}_.])(?<!\\bm)";
const DOCK_RE = new RegExp(`${MODEL_BEFORE}${NUM}[- ]+${GAP}${DOCK_NOUN}`, "giu");
const DRONE_RE = new RegExp(`${MODEL_BEFORE}${NUM}[- ]+${GAP}${DRONE_NOUN}(?![\\p{L}\\p{N}_])`, "giu");

/** Words that show the drones fly from docks (not a pilot carrying one to the scene). */
const DOCK_BASED =
  /dock-based|dock based|docked drones?|drone[- ]in[- ]a[- ]box|docking stations?|drone stations?|drone nests?|launch(?:es|ed)? from (?:a |its |their |permanent |rooftop )*(?:docks?|bases?|stations?|docking stations?)|dockingstations?|drohnenstation|dronestasjon|station d'accueil/i;
/** A sentence about a future, proposed or target install is not a stated installed count. */
const PLANNED =
  /\b(?:would|will|plans?|planned|planning|propos\w*|consider\w*|seek\w*|could|may|intends?|aims?|request\w*|budget\w*|grant|approve[sd]? to|to install|to buy|to purchase|target\w*|expect\w*|wants?|potential|scale|scaling|minimum|projects?|signed|pending|ambitions?|doubling|reference|benchmark|pitch|interest\w*|wird|werden|soll(?:en)?|geplant|zal|zullen|gepland|skal|planlegger|planlagt|prevoit|prevu|prevede|previst[oa]|planea|planeja)\b/i;
const NOT_DOCK = /\b(?:loading docks?|dry docks?|boat docks?|docks? and harbou?rs?|dock workers?|dockworkers?)\b/i;

/** Lower case, Latin and Greek accents dropped, punctuation kept (for the patterns; the quote stays as written). */
const lightFold = (s: string) => [...s.normalize("NFKC")].map((c) => foldChar(c.toLowerCase())).join("");

/** A number as written ("9", "nine", "twenty-five", "a dozen", "neun") → its value, else null. */
export function readCount(written: string, english = true): number | null {
  const s = lightFold(written).trim().replace(/-/g, " ");
  if (/^\d+$/.test(s)) return Number(s);
  if (EXTRA[s] !== undefined) return EXTRA[s];
  const parts = s.split(/\s+/);
  const [tens, unit] = parts;
  if (parts.length === 2 && tens && unit && TENS[tens] !== undefined && UNITS[unit] !== undefined) return TENS[tens] + UNITS[unit];
  return numberWordValue(s, english);
}

const sentences = (text: string) =>
  text
    .split(/(?<=[.!?])\s+|\n+/)
    .map((x) => x.trim())
    .filter(Boolean);

type Hit = { n: number; sentence: string };

function counts(rx: RegExp, text: string, dock: boolean): Hit[] {
  const out: Hit[] = [];
  for (const sentence of sentences(text)) {
    const s = lightFold(sentence);
    if (dock && NOT_DOCK.test(s)) continue;
    const english = readsAsEnglish(sentence);
    for (const m of s.matchAll(rx)) {
      const at = m.index ?? 0;
      const end = at + m[0].length;
      // A future / proposed / target number near the match is not an installed count.
      if (PLANNED.test(s.slice(Math.max(0, at - 70), end + 20))) continue;
      const n = readCount(m[1] ?? "", english);
      if (!n || n >= 5000 || (n >= 1900 && n <= 2100)) continue;
      // "100 dock deployment", "Dock 3 drone": a singular "dock" after a number other than one is not a count of
      // docks, unless units follow ("2 DJI Dock 3 units").
      if (dock && /dock$/i.test(m[0]) && n !== 1 && !/^\s+(?:\d+\s+)?(?:units?|stations?|systems?|enheter|einheiten)\b/i.test(s.slice(end))) continue;
      out.push({ n, sentence });
    }
  }
  return out;
}

const largest = (hits: Hit[]): Hit | null => hits.reduce<Hit | null>((best, h) => (!best || h.n > best.n ? h : best), null);

/** The largest stated, installed dock count in the words, with its sentence. */
export const statedDocks = (text: string): Hit | null => largest(counts(DOCK_RE, text, true));
/** The largest stated drone count (an expansion story states the bigger, later number). */
export const statedDrones = (text: string): Hit | null => largest(counts(DRONE_RE, text, false));
/** The sentence showing the drones fly from docks, else null. */
export const dockBasedSentence = (text: string): string | null => sentences(text).find((s) => DOCK_BASED.test(lightFold(s)) && !NOT_DOCK.test(lightFold(s))) ?? null;

export type DockCountBasis = "stated_dock_count" | "dock_based_drones" | "as_read" | "none";
export type DockCountDecision = { docks: number | null; drones: number | null; basis: DockCountBasis; quote: string | null };

/**
 * The dock count for one agency's own words. `current` is a count already read (kept when the rule finds nothing).
 * `proofText` is where to look for "dock-based" words (default: the same words).
 */
export function decideDockCount(text: string, current: number | null = null, proofText: string = text): DockCountDecision {
  const docks = statedDocks(text);
  const drones = statedDrones(text);
  if (docks) return { docks: docks.n, drones: drones?.n ?? null, basis: "stated_dock_count", quote: docks.sentence };
  if (drones && dockBasedSentence(proofText)) {
    const n = Math.max(drones.n, current ?? 0);
    return { docks: n, drones: drones.n, basis: "dock_based_drones", quote: n === drones.n ? drones.sentence : null };
  }
  return { docks: current, drones: drones?.n ?? null, basis: current ? "as_read" : "none", quote: null };
}

export type DockCountChange = { group: string; from: number | null; to: number; basis: Exclude<DockCountBasis, "as_read" | "none">; words: string };

const DOCK_FIELDS = new Set(["vendor", "model", "count", "site"]);

/** Stages that state no installed docks yet (or none any more): their counts are left as read. */
const NOT_INSTALLED_STAGES = new Set(["intent", "procurement", "ended"]);

/**
 * Applies the rule to one agency's answers: a dock group's count is replaced by the stated dock count (or, for a
 * dock-based programme with only a drone count, by that count), and a dock group with no count gets one when its
 * words state it. The new count's words are the sentence that states it, on the same page. Groups whose stage is
 * intent, procurement or ended are left alone, and so is a count whose value is not in its own words (the answer
 * check refuses it), and so is a count that is not a number. Returns a new set; the input is not changed.
 */
export function normaliseDockCounts(set: AnswerSet): { set: AnswerSet; changes: DockCountChange[] } {
  const answers: AnswerRow[] = set.answers.map((r) => ({ ...r }));
  const groupOf = (r: AnswerRow, i: number) => r.group ?? `row-${i + 1}`;
  const proofText = answers.filter((r) => r.question === "dock" || r.question === "stage").map((r) => r.words).join("\n");
  const groups = new Map<string, number[]>();
  answers.forEach((r, i) => {
    if (r.question !== "dock" || !DOCK_FIELDS.has(r.field)) return;
    const g = groupOf(r, i);
    groups.set(g, [...(groups.get(g) ?? []), i]);
  });

  const changes: DockCountChange[] = [];
  const added: AnswerRow[] = [];
  for (const [group, idx] of groups) {
    const stage = answers.find((r, i) => r.question === "stage" && groupOf(r, i) === group);
    if (stage && NOT_INSTALLED_STAGES.has(String(stage.value))) continue;
    const rows = idx.map((i) => answers[i]).filter((r): r is AnswerRow => !!r);
    const text = [...new Set(rows.map((r) => r.words))].join("\n");
    const countAt = idx.find((i) => answers[i]?.field === "count");
    const countRow = countAt === undefined ? undefined : answers[countAt];
    const current = typeof countRow?.value === "number" ? countRow.value : null;
    const d = decideDockCount(text, current, proofText);
    if (!d.docks || !d.quote || (d.basis !== "stated_dock_count" && d.basis !== "dock_based_drones") || d.docks === current) continue;
    // A count that is not a number, or whose value is not in its own words, is left for the answer check to refuse.
    if (countRow && (current === null || !valueInWords("number", current, countRow.words))) continue;
    const quote = d.quote;
    const from = rows.find((r) => sentences(r.words).includes(quote));
    if (!from) continue;
    if (countAt !== undefined && countRow) {
      answers[countAt] = { ...countRow, value: d.docks, words: quote, sourceUrl: from.sourceUrl, wordsEnglish: undefined };
    } else {
      // An ungrouped dock row gets a group so its new count belongs to the same fact.
      const g = from.group ?? `dock-${(idx[0] ?? 0) + 1}`;
      for (const i of idx) {
        const r = answers[i];
        if (r && !r.group) answers[i] = { ...r, group: g };
      }
      added.push({ question: "dock", field: "count", value: d.docks, words: quote, sourceUrl: from.sourceUrl, group: g });
    }
    changes.push({ group, from: current, to: d.docks, basis: d.basis, words: quote });
  }
  return { set: { ...set, answers: [...answers, ...added] }, changes };
}
