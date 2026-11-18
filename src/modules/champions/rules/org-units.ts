/**
 * Org chart units (board V9_AccContacts, owner 18 Nov 2026). The database has no unit or
 * reports-to field, so a contact's unit comes only from the words of their own title:
 *   (a) leadership: the title starts with a top-rank word (Chief Commissioner, Commissaire général…);
 *   (b) a place: a town or region of the account's country written in the title (the place as written);
 *   (c) a function: Logistics and procurement, Dispatch or IT, from a small multilingual keyword list.
 * The first that applies wins, in that order. No title, or none of these → no unit (listed, not drawn).
 * Pure: no I/O. Table-driven test in org-units.test.ts.
 */

export type OrgFunction = "logistics" | "dispatch" | "it";

/** Unit names shown for a function (board V9_AccContacts). */
export const ORG_FUNCTION_WORDS: Record<OrgFunction, string> = {
  logistics: "Logistics and procurement",
  dispatch: "Dispatch",
  it: "IT",
};
const FUNCTION_ORDER: OrgFunction[] = ["logistics", "dispatch", "it"];

export type OrgUnit =
  | { kind: "leadership"; key: "leadership" }
  | { kind: "place"; key: string; label: string }
  | { kind: "function"; key: OrgFunction; label: string };

/** Top-rank words, folded (no accents, lower case). Only at the start of the title, so "Consultante Bureau Chef de Corps" is not leadership. */
const TOP_RANKS = [
  "commissioner general",
  "commissaire general",
  "commissaire generale",
  "commissaris-generaal",
  "commissaris generaal",
  "chief commissioner",
  "chief constable",
  "chief fire officer",
  "director general",
  "director-general",
  "directeur general",
  "directeur-general",
  "directrice generale",
  "directeur-generaal",
  "directeur generaal",
  "generaldirektor",
  "polizeiprasident",
  "landespolizeiprasident",
  "politidirektor",
  "rikspolitisjef",
  "rikspolischef",
  "korpschef",
  "chef de corps",
];

type Keyword = { text: string; whole: boolean };
const kw = (text: string, whole = false): Keyword => ({ text, whole });

/** Function keywords, folded. `whole` = the word on its own; otherwise a word that starts with it ("logisti" → logistique, logistiek, logistics). */
const FUNCTION_KEYWORDS: Record<OrgFunction, Keyword[]> = {
  logistics: [
    kw("logisti"),
    kw("marches publics"),
    kw("marche public"),
    kw("procurement"),
    kw("inkoop"),
    kw("aankoop"),
    kw("supply"),
    kw("beschaffung"),
    kw("innkjop"),
    kw("upphandling"),
  ],
  dispatch: [
    kw("dispatch"),
    kw("calltaker"),
    kw("call taker"),
    kw("call-taker"),
    kw("meldkamer"),
    kw("noodcentrale"),
    kw("leitstelle"),
    kw("101", true),
    kw("112", true),
  ],
  it: [kw("it", true), kw("ict"), kw("cio", true), kw("informatique"), kw("informatica"), kw("informatik"), kw("computer")],
};

const EXTRA: Record<string, string> = { ø: "o", æ: "ae", œ: "oe", ß: "ss", đ: "d", ł: "l", ı: "i" };
const isWordChar = (c: string | undefined) => c !== undefined && /[\p{L}\p{N}]/u.test(c);

/** Folds a text (no accents, lower case, curly quotes straight) and keeps, per folded char, the index of its original char. */
function fold(text: string): { folded: string; from: number[] } {
  let folded = "";
  const from: number[] = [];
  let i = 0;
  for (const ch of text) {
    const lower = ch.toLowerCase();
    const base = EXTRA[lower] ?? lower.normalize("NFD").replace(/\p{M}/gu, "").replace(/[‘’]/g, "'");
    for (const b of base) {
      folded += b;
      from.push(i);
    }
    i += ch.length;
  }
  return { folded, from };
}
const foldText = (t: string) => fold(t).folded.replace(/\s+/g, " ").trim();

/** Every start index of `needle` in `hay` with a word boundary before (and after, when `whole`). */
function findWord(hay: string, needle: string, whole: boolean): number[] {
  const out: number[] = [];
  if (!needle) return out;
  for (let at = hay.indexOf(needle); at !== -1; at = hay.indexOf(needle, at + 1)) {
    if (isWordChar(hay[at - 1])) continue;
    if (whole && isWordChar(hay[at + needle.length])) continue;
    out.push(at);
  }
  return out;
}

/** Places to look for: folded, at least 3 letters, deduplicated, never a place the account's own name holds. */
export function placeKeys(places: readonly string[], accountName?: string | null): string[] {
  const own = accountName ? fold(accountName).folded : "";
  const keys = new Set<string>();
  for (const p of places) {
    const k = foldText(p);
    if (k.length < 3) continue;
    if (own && findWord(own, k, true).length) continue;
    keys.add(k);
  }
  return [...keys];
}

/**
 * The unit for one title. `places` are the town and region names known for the account's country;
 * pass them through `placeKeys` once when grouping many titles.
 */
export function orgUnitOf(title: string | null | undefined, places: readonly string[], accountName?: string | null, prepared = false): OrgUnit | null {
  if (!title || !title.trim()) return null;
  const { folded, from } = fold(title);
  const start = folded.search(/\S/);
  const head = folded.slice(start).replace(/\s+/g, " ");
  if (TOP_RANKS.some((r) => head.startsWith(r) && !isWordChar(head[r.length]))) return { kind: "leadership", key: "leadership" };

  // A place: the longest match wins ("West-Vlaanderen" over "Vlaanderen"), then the earliest.
  let best: { key: string; at: number } | null = null;
  for (const key of prepared ? places : placeKeys(places, accountName)) {
    for (const at of findWord(folded, key, true)) {
      if (!best || key.length > best.key.length || (key.length === best.key.length && at < best.at)) best = { key, at };
    }
  }
  if (best) {
    const a = from[best.at] ?? 0;
    const lastFrom = from[best.at + best.key.length - 1] ?? a;
    const end = lastFrom + ([...title.slice(lastFrom)][0]?.length ?? 1);
    return { kind: "place", key: best.key, label: title.slice(a, end) };
  }

  // A function: the keyword that comes first in the title.
  let fn: { key: OrgFunction; at: number } | null = null;
  for (const key of FUNCTION_ORDER) {
    for (const k of FUNCTION_KEYWORDS[key]) {
      const at = findWord(folded, k.text, k.whole)[0];
      if (at !== undefined && (!fn || at < fn.at)) fn = { key, at };
    }
  }
  return fn ? { kind: "function", key: fn.key, label: ORG_FUNCTION_WORDS[fn.key] } : null;
}

export type OrgContact = { name: string; title: string | null; status: string | null };
export type OrgUnitGroup<T> = { unit: Exclude<OrgUnit, { kind: "leadership" }>; contacts: T[]; total: number; more: number };
export type OrgChart<T> = { leadership: T[]; units: OrgUnitGroup<T>[]; placed: number; unplaced: number };

const STATUS_RANK: Record<string, number> = { champion: 0, decision_maker: 1, drone_advocate: 2 };
const rank = (c: OrgContact) => STATUS_RANK[c.status ?? ""] ?? 3;
const byStatusThenName = (a: OrgContact, b: OrgContact) => rank(a) - rank(b) || a.name.localeCompare(b.name);

/**
 * Groups contacts into the chart: leadership under the account, then one group per unit.
 * Place units first (those holding a Champion or Decision maker first, then by size, then name),
 * then functions in a fixed order. Each unit shows at most `cap` contacts (Champion first), the rest
 * are counted in `more`. `unplaced` = contacts with no unit in their title.
 */
export function groupOrgUnits<T extends OrgContact>(contacts: readonly T[], places: readonly string[], accountName?: string | null, cap = 12): OrgChart<T> {
  const keys = placeKeys(places, accountName);
  const leadership: T[] = [];
  const groups = new Map<string, { unit: Exclude<OrgUnit, { kind: "leadership" }>; all: T[] }>();
  let unplaced = 0;
  for (const c of contacts) {
    const unit = orgUnitOf(c.title, keys, accountName, true);
    if (!unit) {
      unplaced++;
      continue;
    }
    if (unit.kind === "leadership") {
      leadership.push(c);
      continue;
    }
    const id = `${unit.kind}:${unit.key}`;
    const g = groups.get(id);
    if (g) g.all.push(c);
    else groups.set(id, { unit, all: [c] });
  }
  const strong = (all: T[]) => all.some((c) => rank(c) <= 1);
  const list = [...groups.values()].sort((a, b) => {
    if (a.unit.kind !== b.unit.kind) return a.unit.kind === "place" ? -1 : 1;
    if (a.unit.kind === "function" && b.unit.kind === "function") return FUNCTION_ORDER.indexOf(a.unit.key) - FUNCTION_ORDER.indexOf(b.unit.key);
    return Number(strong(b.all)) - Number(strong(a.all)) || b.all.length - a.all.length || a.unit.label.localeCompare(b.unit.label);
  });
  const units = list.map(({ unit, all }) => {
    const sorted = [...all].sort(byStatusThenName);
    return { unit, contacts: sorted.slice(0, cap), total: sorted.length, more: Math.max(0, sorted.length - cap) };
  });
  leadership.sort(byStatusThenName);
  return { leadership, units, placed: contacts.length - unplaced, unplaced };
}
