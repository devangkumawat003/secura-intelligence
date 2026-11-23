import { isDockServiceCompany, productOf } from "@/shared/dock-models";
import { isUnknownDockVendor } from "./dock-vendor";
import { dockSiteRelation, type DockJoinContext } from "./fact-join";
import type { Confidence } from "./vocab";

/**
 * Dock summary for one account (owner, 23 Nov 2026: "a unified view like Dock Radar 2"): how many docks, which
 * models, at which sites. One pure rule for the Accounts list, the account record and every table that shows
 * "Dock at account". Ported from Dock Radar 2.0's counting (`minD` / `docksH`, DESIGN-SYSTEM.md):
 *
 * - **Models** are the canonical product names from `shared/dock-models` ("DJI DJI Dock 3", "DJI DOCK4" and
 *   "DJI Dock1 med en DJI M30T Dock Version" read as DJI Dock 3, DJI Dock 4, DJI Dock). A dock aircraft names its
 *   dock. A vendor that is a service company (Citymesh…) is the operator, never the maker.
 * - **Sites** are grouped by rule 9.4 v4 (`dockSiteRelation`: "Den Helder" and "de Kooy Sluis in Den Helder" are
 *   one place). Words that name no place ("the capital", "selected police buildings", the agency's own name) are
 *   not a site: the fact counts at account level ("Site not named").
 * - **Count**: a site's docks are the largest count any of its facts states (two articles about the same dock are
 *   one dock); a site with no count counts 1 and makes the total a minimum ("4+"). Facts with no site add only
 *   what their own count says beyond the sites' sum.
 * - Facts whose sources disagree never count; they only raise `disputed`. Merged facts (`value.merged_into`) are
 *   skipped: their proof lives on the fact they joined.
 */

export type DockFactInput = {
  value: unknown;
  confidence: Confidence;
  /** Known date of the fact (stated, else seen), ISO; newest first sorting only. */
  knownDate?: string | null;
};

export type DockSite = {
  name: string;
  docks: number;
  atLeast: boolean;
  models: string[];
  newestDate: string | null;
};

export type DockSummary = {
  /** Total docks, or null when the account has no countable dock fact. */
  docks: number | null;
  /** True when some site or fact gives no count, so the total is a minimum ("N+"). */
  atLeast: boolean;
  /** Canonical model names, DJI first then A–Z. Empty when no fact names the maker. */
  models: string[];
  /** Named sites, most docks first; unnamed sites last. */
  sites: DockSite[];
  /** Service companies named as the vendor (they run the docks; they don't make them). */
  operators: string[];
  /** Some dock fact has sources that disagree. */
  disputed: boolean;
  /** Newest known date across the counted facts. */
  newestDate: string | null;
};

type Parsed = { vendor: string; model: string | null; count: number | null; site: string | null; date: string | null };

const str = (v: unknown): string | null => (typeof v === "string" && v.trim() ? v.trim() : null);

function parse(value: unknown, date: string | null): Parsed | null {
  if (!value || typeof value !== "object") return null;
  const v = value as Record<string, unknown>;
  if (str(v.merged_into)) return null;
  const vendor = str(v.vendor);
  if (!vendor) return null;
  const count = typeof v.count === "number" && Number.isFinite(v.count) && v.count > 0 ? Math.floor(v.count) : null;
  return { vendor, model: str(v.model), count, site: str(v.site), date };
}

/** The canonical model a fact names, or null when it names no maker (vendor Unknown or a service company). */
export function dockModelOf(vendor: string, model: string | null): string | null {
  const product = productOf([vendor, model].filter(Boolean).join(" "));
  if (product) {
    if (product.kind === "dji_dock" || product.kind === "other_dock") return product.name;
    if (product.kind === "dji_dock_aircraft" && product.dock) return product.dock;
  }
  if (isUnknownDockVendor(vendor) || isDockServiceCompany(vendor)) return null;
  // A named maker outside the product list: its own name ("DBOX"), with the DJI family when DJI is the maker.
  return /^dji$/i.test(vendor) ? "DJI Dock" : vendor;
}

/** Words that describe a place without naming it ("the capital", "selected police buildings", "sull'intera regione"). */
const VAGUE_SITE = /^(the|a|an|some|several|various|selected|all|its|their|whole|entire|multiple|in tutta|toute?s? les|alle|todas? las|todos? los)\b|^(sull|nell)'/i;

/**
 * A site names a place: not vague words, and rule 9.4 v4's site words (`dockSiteRelation`: stop words, generic
 * words like "police building", the agency's own name) leave something.
 */
export function isNamedSite(site: string, ctx: DockJoinContext = {}): boolean {
  const t = site.trim();
  if (t.length < 3 || VAGUE_SITE.test(t)) return false;
  return dockSiteRelation({ site: t }, { site: t }, ctx) !== "none";
}

/** Groups site spellings that rule 9.4 v4 calls the same place. Returns spelling → group label. */
function siteGroups(names: string[], ctx: DockJoinContext): Map<string, string> {
  const uniq = [...new Set(names)];
  const parent = uniq.map((_, i) => i);
  const find = (i: number): number => (parent[i] === i ? i : (parent[i] = find(parent[i]!)));
  for (let i = 0; i < uniq.length; i++)
    for (let j = i + 1; j < uniq.length; j++)
      if (dockSiteRelation({ site: uniq[i] }, { site: uniq[j] }, ctx) === "same") parent[find(i)] = find(j);
  const members = new Map<number, string[]>();
  uniq.forEach((n, i) => members.set(find(i), [...(members.get(find(i)) ?? []), n]));
  const out = new Map<string, string>();
  for (const group of members.values()) {
    // Label: the most often written spelling, else the shortest, else A–Z.
    const freq = (n: string) => names.filter((x) => x === n).length;
    const label = [...group].sort((x, y) => freq(y) - freq(x) || x.length - y.length || x.localeCompare(y))[0]!;
    for (const n of group) out.set(n, label);
  }
  return out;
}

const newest = (dates: (string | null | undefined)[]): string | null =>
  dates.filter((d): d is string => Boolean(d)).sort().at(-1) ?? null;

const modelOrder = (a: string, b: string) => Number(!a.startsWith("DJI")) - Number(!b.startsWith("DJI")) || a.localeCompare(b, "en", { numeric: true });

export function dockSummary(facts: readonly DockFactInput[], ctx: DockJoinContext = {}): DockSummary {
  const disputed = facts.some((f) => f.confidence === "sources_disagree");
  const live = facts
    .filter((f) => f.confidence !== "sources_disagree")
    .map((f) => parse(f.value, f.knownDate ?? null))
    .filter((p): p is Parsed => p !== null);
  if (live.length === 0) return { docks: null, atLeast: false, models: [], sites: [], operators: [], disputed, newestDate: null };

  const models = [...new Set(live.map((p) => dockModelOf(p.vendor, p.model)).filter((m): m is string => m !== null))].sort(modelOrder);
  const operators = [...new Set(live.filter((p) => isDockServiceCompany(p.vendor)).map((p) => p.vendor))].sort();

  const named = (p: Parsed) => Boolean(p.site && isNamedSite(p.site, ctx));
  const sited = live.filter(named);
  const unsited = live.filter((p) => !named(p));
  const labels = siteGroups(sited.map((p) => p.site as string), ctx);
  const bySite = new Map<string, Parsed[]>();
  for (const p of sited) {
    const label = labels.get(p.site as string) ?? (p.site as string);
    bySite.set(label, [...(bySite.get(label) ?? []), p]);
  }
  const sites: DockSite[] = [...bySite.entries()]
    .map(([name, ps]) => {
      const counts = ps.map((p) => p.count).filter((c): c is number => c !== null);
      return {
        name,
        docks: counts.length ? Math.max(...counts) : 1,
        atLeast: counts.length === 0,
        models: [...new Set(ps.map((p) => dockModelOf(p.vendor, p.model)).filter((m): m is string => m !== null))].sort(modelOrder),
        newestDate: newest(ps.map((p) => p.date)),
      };
    })
    .sort((a, b) => b.docks - a.docks || a.name.localeCompare(b.name));

  const sitedSum = sites.reduce((n, s) => n + s.docks, 0);
  const unsitedCounts = unsited.map((p) => p.count).filter((c): c is number => c !== null);
  const unsitedMax = unsitedCounts.length ? Math.max(...unsitedCounts) : null;
  let docks: number;
  let atLeast: boolean;
  if (sites.length === 0) {
    docks = unsitedMax ?? 1;
    atLeast = unsitedMax === null;
  } else if (unsitedMax !== null && unsitedMax >= sitedSum) {
    docks = unsitedMax;
    atLeast = false;
  } else {
    docks = sitedSum;
    atLeast = sites.some((s) => s.atLeast);
  }
  return { docks, atLeast, models, sites, operators, disputed, newestDate: newest(live.map((p) => p.date)) };
}

/** "4", "4+" or null: the Docks cell's text. */
export const docksText = (s: Pick<DockSummary, "docks" | "atLeast">): string | null =>
  s.docks === null ? null : `${s.docks.toLocaleString("en-GB")}${s.atLeast ? "+" : ""}`;
