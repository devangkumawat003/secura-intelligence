import { productsIn, type DockProduct } from "@/shared/dock-models";
import { foldName } from "@/shared/name-fold";
import { addMonths } from "@/shared/time";
import type { ClaimType, DatePrecision } from "./vocab";
import { KNOWN_DOCK_VENDORS } from "./dock-vendor";

/**
 * Rule 9.4 v3 (remediation plan Phase 3 item 1, 19 Nov 2026): when a new proof joins an existing fact instead of
 * creating a new one. Pure; the write path (`server/write/steps.ts`) reads the candidates and calls these.
 *
 * Undated proof (the page states no date for the fact): it joins only an existing fact that
 * - has no stated date either (a dated fact never takes an undated proof silently; docks: see v4 below),
 * - says the same thing (`sameFactValue`: the same dock; tender reference, else title; grant programme;
 *   initiative title; waiver reference; role title; a stage fact's stage is matched by the query),
 * - and has a proof page seen within `undatedJoinMonths` of this proof's page (publish date, else the day it was saved).
 * Otherwise a new fact is created, so a 2026 page about a pilot never joins a 2021 pilot.
 *
 * Dated proof (owner decision 25, docks and stages only): it joins a fact stated in the same month (`datedTwinWindow`).
 * A year-only date never joins (every fact that year would match); a fact whose own date is year-only never takes one.
 *
 * Docks, rule 9.4 v4 (owner, 19 Nov 2026: v3 split the same dock over spelling): `sameDock` decides, from the maker
 * key, the dock model key (`dockModelKey`, the one product list; an aircraft is no model) and the site's place words
 * (`dockSiteRelation`; the generic words are `rule_version 'claim_key'` v2 params). The count never decides. An
 * undated dock proof also joins a DATED dock fact of the same dock (a dock described again without a date is the same
 * dock), and a dock named by its place or dock model ignores the window (`strongDockMatch`). Stages keep v3.
 */

/**
 * Words that carry no place in a dock's site, in the languages we hold (articles, prepositions). Folded, whole words.
 * `rule_version 'claim_key'` v2 `siteStopWords`.
 */
export const DEFAULT_SITE_STOP_WORDS: readonly string[] = [
  // en
  "the", "a", "an", "of", "at", "in", "on", "near", "by", "and", "to",
  // nl
  "de", "het", "een", "van", "op", "te", "bij", "en", "aan",
  // fr
  "la", "le", "les", "l", "des", "du", "d", "sur", "aux", "au", "et", "pres",
  // de
  "der", "die", "das", "den", "dem", "im", "am", "auf", "zu", "zum", "zur", "von", "und",
  // es / pt / it
  "el", "los", "las", "del", "al", "y", "di", "da", "dei", "della", "delle", "dello", "sull", "sulla", "sulle", "nel", "nella",
  "il", "lo", "gli", "e", "do", "dos", "na", "no", "nos", "em", "per",
  // nordic / pl / cs
  "det", "og", "pa", "ved", "i", "w", "we", "z", "przy", "u", "v", "ve",
];

/**
 * Words that, on their own, name no particular place: buildings, stations, "the capital", "the whole region", "the
 * port area". A site made only of these words (and the agency's own name) is no site for matching (owner, 19 Nov
 * 2026: "selected police buildings", "the capital", "diferentes puntos del municipio", "sull'intera regione",
 * "brannstasjoner", "recinto portuario", "OSP Bodzanowice", "Puerto de Barcelona"). Folded, whole words.
 * `rule_version 'claim_key'` v2 `genericSiteWords`.
 */
export const DEFAULT_GENERIC_SITE_WORDS: readonly string[] = [
  // agencies and buildings
  "police", "politie", "polizei", "policja", "poliisi", "polis", "politi", "policia", "polizia", "fire", "brandweer", "feuerwehr",
  "building", "buildings", "byggnad", "rakennus", "rakennuksen", "paarakennuksen", "katolle", "roof", "rooftop", "rooftops", "dak",
  "station", "stations", "brannstasjon", "brannstasjoner", "brannstasjonene", "brandstation", "feuerwache", "feuerwachen",
  "kazerne", "brandweerkazerne", "kazernes", "caserne", "casernes", "post", "posten", "headquarters", "hq", "centrala", "base", "bases",
  "osp", "np", "site", "sites", "location", "locations", "locatie", "locaties", "point", "points", "punto", "puntos",
  // "several / selected / different / whole"
  "selected", "several", "various", "multiple", "different", "diferentes", "distintos", "varios", "varias", "verschillende",
  "strategic", "strategische", "strategically", "entire", "whole", "all", "intera", "intero", "tutta", "tutto", "toda", "todo",
  "across", "throughout", "ganze", "gesamten",
  // areas
  "capital", "hovedstaden", "city", "town", "municipality", "municipio", "municipal", "gemeente", "commune", "kommune", "kommunen",
  "region", "regione", "regio", "province", "provincia", "provincie", "county", "district", "area", "zone", "territory", "territorio",
  "country", "national", "land",
  // ports
  "port", "puerto", "porto", "haven", "hafen", "harbour", "harbor", "recinto", "portuario", "portuaria", "portuale",
];

export type FactJoinParams = {
  undatedJoinMonths: number;
  /** v2: words that carry no place (articles, prepositions). */
  siteStopWords: readonly string[];
  /** v2: words that alone name no particular place. */
  genericSiteWords: readonly string[];
};
export const DEFAULT_FACT_JOIN_PARAMS: FactJoinParams = {
  undatedJoinMonths: 12,
  siteStopWords: DEFAULT_SITE_STOP_WORDS,
  genericSiteWords: DEFAULT_GENERIC_SITE_WORDS,
};

const wordList = (x: unknown): string[] | null =>
  Array.isArray(x) && x.every((w) => typeof w === "string") ? x.map((w: string) => foldName(w)).filter(Boolean) : null;

/** `rule_version 'claim_key'` params (v1: undatedJoinMonths only; v2 adds the site words); defaults for what is missing. */
export function parseFactJoinParams(params: unknown): FactJoinParams {
  const p = (params && typeof params === "object" ? params : {}) as Record<string, unknown>;
  const m = p.undatedJoinMonths;
  return {
    undatedJoinMonths: typeof m === "number" && Number.isInteger(m) && m > 0 && m <= 120 ? m : DEFAULT_FACT_JOIN_PARAMS.undatedJoinMonths,
    siteStopWords: wordList(p.siteStopWords) ?? DEFAULT_FACT_JOIN_PARAMS.siteStopWords,
    genericSiteWords: wordList(p.genericSiteWords) ?? DEFAULT_FACT_JOIN_PARAMS.genericSiteWords,
  };
}

/**
 * What the dock rule needs besides the two values: the params and the agency's own names (a site that only repeats
 * the agency's name, "Calabria" for Calabria Region, "Dendermonde" for Police zone Dendermonde, is no site).
 */
export type DockJoinContext = { params?: FactJoinParams; agencyNames?: readonly string[] };

type Value = Record<string, unknown> | null | undefined;

const text = (v: Value, k: string): string => {
  const x = v && typeof v === "object" ? v[k] : undefined;
  return typeof x === "string" ? foldName(x) : typeof x === "number" ? String(x) : "";
};
const raw = (v: Value | unknown, k: string): unknown => (v && typeof v === "object" ? (v as Record<string, unknown>)[k] : undefined);

const VENDOR_KEYS = KNOWN_DOCK_VENDORS.map((v) => ({ key: foldName(v), re: new RegExp(`(^| )${foldName(v)}( |$)`) }));

/**
 * The maker key of a dock: folded; a known maker named in the value is that maker ("DJI Enterprise", "SZ DJI
 * Technology Co." → "dji"); "unknown" stays its own value; "" when not given.
 */
export function dockVendorKey(vendor: unknown): string {
  const f = typeof vendor === "string" ? foldName(vendor) : "";
  if (!f) return "";
  return VENDOR_KEYS.find((k) => k.re.test(f))?.key ?? f;
}

const isDockProduct = (p: DockProduct) => p.kind === "dji_dock" || p.kind === "other_dock";
const firstDock = (model: unknown): DockProduct | null => (typeof model === "string" ? (productsIn(model).find(isDockProduct) ?? null) : null);
/** "DJI Dock 1", "Dock1", "1st generation": the first DJI Dock named as such (a bare "DJI Dock" names no generation). */
const NAMES_DOCK_ONE = /(^| )dock ?1( |$)|(^| )(1st|first) gen/;

/**
 * Rule 9.4 v4: the model key of a dock, from the one product list (`@/shared/dock-models`), only when the words name a
 * dock product: "DJI Dock 3" = "DOCK3" = "Dock 3" = "DJI DJI Dock 3" = "DJI DOCK 3 / MATRICE 4TD" → "dji dock 3";
 * "Dock1" → "dji dock 1". "" (no model) for a bare "DJI Dock" (no generation named), for an aircraft only ("DJI
 * M4TD", "Matrice 3DT", "M30 Dock Version": owner, 19 Nov 2026, an aircraft is not a dock model) and for anything
 * the list does not know.
 */
export function dockModelKey(model: unknown): string {
  const p = firstDock(model);
  // "Dock1" with no maker: the product list knows only "DJI Dock 1"; the first DJI Dock is the only "Dock 1".
  if (!p) return typeof model === "string" && NAMES_DOCK_ONE.test(foldName(model)) ? "dji dock 1" : "";
  if (p.name === "DJI Dock") return NAMES_DOCK_ONE.test(foldName(String(model))) ? "dji dock 1" : "";
  return foldName(p.name);
}

const unknownMaker = (k: string) => k === "" || k === "unknown";
/** No maker given at all, not even "Unknown", and no dock product that names one (a page's answers that name only the site). */
const noMakerGiven = (v: Value | unknown) => !dockVendorKey(raw(v, "vendor")) && !firstDock(raw(v, "model"));

/** The maker key, or the maker of the dock product the model names when the maker is not given or Unknown. */
function effectiveVendor(v: Value | unknown): string {
  const k = dockVendorKey(raw(v, "vendor"));
  if (!unknownMaker(k)) return k;
  const p = firstDock(raw(v, "model"));
  return p ? dockVendorKey(p.maker) : "unknown";
}

/** Docks are the same maker only with the same maker key (a DJI dock is not a dock of unknown maker). */
export const sameDockVendor = (a: Value | unknown, b: Value): boolean => effectiveVendor(a) === effectiveVendor(b);

/** The words of a site that name a place: folded, articles dropped, generic words and the agency's own words dropped. */
export function siteWords(site: unknown, ctx: DockJoinContext = {}): string[] {
  const p = ctx.params ?? DEFAULT_FACT_JOIN_PARAMS;
  const stop = new Set(p.siteStopWords);
  const generic = new Set(p.genericSiteWords);
  const agency = new Set((ctx.agencyNames ?? []).flatMap((n) => foldName(n).split(" ")).filter((w) => w && !stop.has(w)));
  const words = typeof site === "string" ? foldName(site).split(" ").filter(Boolean) : [];
  return words.filter((w) => !stop.has(w) && !generic.has(w) && !agency.has(w));
}

/** "NP České Švýcarsko" → "npcs": short words whole, longer words by their first letter. */
function acronym(site: unknown, ctx: DockJoinContext): string {
  const stop = new Set((ctx.params ?? DEFAULT_FACT_JOIN_PARAMS).siteStopWords);
  const words = typeof site === "string" ? foldName(site).split(" ").filter((w) => w && !stop.has(w)) : [];
  return words.length > 1 ? words.map((w) => (w.length <= 2 ? w : w[0])).join("") : "";
}

export type SiteRelation = "same" | "none" | "different";

/**
 * Rule 9.4 v4: how two dock sites relate. "none": one or both name no place (empty, generic, the agency's name);
 * "same": the place words of one are all in the other ("Kooy Sluis" ⊂ "de Kooy Sluis in Den Helder", "Vresse" ~
 * "Vresse-sur-Semois", "Feuerwache 4 - Schwabing" ~ "Schwabing"), or one is the other's initials ("NPČS");
 * "different" otherwise ("Leeds" vs "Selhurst DFR", "Feuerwache 4" vs "Feuerwache 5").
 */
export function dockSiteRelation(a: Value | unknown, b: Value | unknown, ctx: DockJoinContext = {}): SiteRelation {
  const x = siteWords(raw(a, "site"), ctx);
  const y = siteWords(raw(b, "site"), ctx);
  if (x.length === 0 || y.length === 0) return "none";
  const [small, big] = x.length <= y.length ? [x, y] : [y, x];
  if (small.every((w) => big.includes(w))) return "same";
  if ((x.length === 1 && x[0] === acronym(raw(b, "site"), ctx)) || (y.length === 1 && y[0] === acronym(raw(a, "site"), ctx))) return "same";
  return "different";
}

/** Same site: the same place, or one or both name none (an empty or generic site joins a named one). */
export const sameDockSite = (a: Value | unknown, b: Value, ctx: DockJoinContext = {}): boolean => dockSiteRelation(a, b, ctx) !== "different";

/** Same model: one or both name none, or both name the same dock model. */
export function sameDockModel(a: Value | unknown, b: Value): boolean {
  const x = dockModelKey(raw(a, "model"));
  const y = dockModelKey(raw(b, "model"));
  return !x || !y || x === y;
}

/**
 * Rule 9.4 v4 (owner, 19 Nov 2026): the same dock.
 * - Same maker (`effectiveVendor`), or no maker given on one side (not even "Unknown"): the model and site may each
 *   be missing on one side.
 * - Unknown maker vs a named maker: the same dock described without its maker only when the model is the same (both
 *   name the same dock model, or neither names one) and the site is the same (the same place, or neither names one).
 * - Different makers, dock models or places are different docks. The count never decides (a rollout changes it).
 */
export function sameDock(a: Value | unknown, b: Value, ctx: DockJoinContext = {}): boolean {
  const site = dockSiteRelation(a, b, ctx);
  if (site === "different") return false;
  const va = effectiveVendor(a);
  const vb = effectiveVendor(b);
  if (va === vb || noMakerGiven(a) || noMakerGiven(b)) return sameDockModel(a, b);
  if (unknownMaker(va) === unknownMaker(vb)) return false;
  const bothNoSite = siteWords(raw(a, "site"), ctx).length === 0 && siteWords(raw(b, "site"), ctx).length === 0;
  return dockModelKey(raw(a, "model")) === dockModelKey(raw(b, "model")) && (site === "same" || bothNoSite);
}

/**
 * Rule 9.4 v4: two values of the same dock that also name the same place (`dockSiteRelation` "same") or the same dock
 * model: the 12-month window does not apply (a dock described again later is the same dock). A dock known only by
 * its maker keeps the window (a 2020 page naming "DJI" is not the 2026 Dock 3).
 */
export function strongDockMatch(a: Value | unknown, b: Value, ctx: DockJoinContext = {}): boolean {
  if (!sameDock(a, b, ctx)) return false;
  const m = dockModelKey(raw(a, "model"));
  return dockSiteRelation(a, b, ctx) === "same" || (!!m && m === dockModelKey(raw(b, "model")));
}

/** Both set and equal (folded). */
const bothSame = (a: Value, b: Value, k: string) => !!text(a, k) && text(a, k) === text(b, k);

/**
 * True when an existing fact's value and the new proof's value are the same fact of `claimType` (the stage of a
 * stage fact, the account and the person are matched by the query).
 */
export function sameFactValue(claimType: ClaimType, existing: Value | unknown, value: Value, ctx: DockJoinContext = {}): boolean {
  const e = existing as Value;
  switch (claimType) {
    case "stage":
      return true;
    case "dock_deployment":
      return sameDock(e, value, ctx);
    case "tender":
      // The reference decides when both give one; otherwise the title.
      return text(e, "reference") && text(value, "reference") ? bothSame(e, value, "reference") : bothSame(e, value, "title");
    case "grant":
      return bothSame(e, value, "programme");
    case "initiative":
      return bothSame(e, value, "title");
    case "waiver":
      return bothSame(e, value, "reference");
    case "person_role":
      return bothSame(e, value, "roleTitle");
    default:
      // Appearances, memberships and statements: the same words only.
      return bothSame(e, value, "summary");
  }
}

/** The day a page was seen: its publish date, else the day it was saved (yyyy-mm-dd). */
export const pageSeenDay = (p: { publishDate: string | null; fetchedAt: string | null }): string | null =>
  (p.publishDate ?? p.fetchedAt)?.slice(0, 10) ?? null;

/** True when two days are at most `months` apart. */
export function withinMonths(a: string, b: string, months: number): boolean {
  const [early, late] = a <= b ? [a, b] : [b, a];
  return addMonths(new Date(`${early}T00:00:00Z`), months).getTime() >= new Date(`${late}T00:00:00Z`).getTime();
}

export type UndatedCandidate = {
  eventDate: string | null;
  value: unknown;
  /** Days the fact's supporting pages were seen (publish date, else saved). */
  proofDays: readonly string[];
};

export type JoinDecision = { join: true } | { join: false; why: "dated" | "different" | "far_apart" | "no_day" };

/** True when an undated proof may join a fact WITH a stated date: docks only (rule 9.4 v4), never stages or others. */
export const undatedJoinsDated = (claimType: ClaimType): boolean => claimType === "dock_deployment";

/**
 * Rule 9.4 v3/v4: may an undated proof seen on `proofDay` join this existing fact? A dated fact takes it only for a
 * dock (`undatedJoinsDated`); its stated date then also counts as a day of the fact for the window, and a dock named by
 * its place or dock model needs no window (`strongDockMatch`).
 */
export function undatedJoinDecision(
  claimType: ClaimType,
  value: Value,
  proofDay: string | null,
  candidate: UndatedCandidate,
  params: FactJoinParams = DEFAULT_FACT_JOIN_PARAMS,
  agencyNames: readonly string[] = [],
): JoinDecision {
  if (candidate.eventDate && !undatedJoinsDated(claimType)) return { join: false, why: "dated" };
  const ctx = { params, agencyNames };
  if (!sameFactValue(claimType, candidate.value, value, ctx)) return { join: false, why: "different" };
  if (claimType === "dock_deployment" && strongDockMatch(candidate.value as Value, value, ctx)) return { join: true };
  const days = candidate.eventDate ? [...candidate.proofDays, candidate.eventDate.slice(0, 10)] : candidate.proofDays;
  if (!proofDay || days.length === 0) return { join: false, why: "no_day" };
  return days.some((d) => withinMonths(d, proofDay, params.undatedJoinMonths)) ? { join: true } : { join: false, why: "far_apart" };
}

/** The first and last day of the stated date's month; null for a year-only date (it never joins). */
export function datedTwinWindow(eventDate: string, precision: DatePrecision): { from: string; to: string } | null {
  if (precision === "year") return null;
  const [y = "1970", m = "01"] = eventDate.split("-");
  const last = new Date(Date.UTC(Number(y), Number(m), 0)).getUTCDate();
  return { from: `${y}-${m}-01`, to: `${y}-${m}-${String(last).padStart(2, "0")}` };
}

/** Rule 9.4 v2/v3/v4: may a dated proof join this fact found in its month? Docks: the same dock (`sameDock`). */
export function datedTwinMatches(
  claimType: ClaimType,
  value: Value,
  candidate: { value: unknown; datePrecision: DatePrecision | null },
  ctx: DockJoinContext = {},
): boolean {
  if (candidate.datePrecision === "year" || !candidate.datePrecision) return false;
  if (claimType !== "dock_deployment") return true;
  return sameDock(candidate.value as Value, value, ctx);
}
