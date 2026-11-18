import { foldName } from "@/shared/name-fold";
import { addMonths } from "@/shared/time";
import type { ClaimType, DatePrecision } from "./vocab";
import { KNOWN_DOCK_VENDORS } from "./dock-vendor";

/**
 * Rule 9.4 v3 (remediation plan Phase 3 item 1, 19 Nov 2026): when a new proof joins an existing fact instead of
 * creating a new one. Pure; the write path (`server/write/steps.ts`) reads the candidates and calls these.
 *
 * Undated proof (the page states no date for the fact): it joins only an existing fact that
 * - has no stated date either (a dated fact never takes an undated proof silently),
 * - says the same thing (`sameFactValue`: dock maker, model and site; tender reference, else title; grant programme;
 *   initiative title; waiver reference; role title; a stage fact's stage is matched by the query),
 * - and has a proof page seen within `undatedJoinMonths` of this proof's page (publish date, else the day it was saved).
 * Otherwise a new fact is created, so a 2026 page about a pilot never joins a 2021 pilot.
 *
 * Dated proof (owner decision 25, docks and stages only): it joins a fact stated in the same month (`datedTwinWindow`).
 * A year-only date never joins (every fact that year would match); a fact whose own date is year-only never takes one.
 * Docks also need the same maker (`dockVendorKey`: "DJI Enterprise" = "DJI"), the same model when both name one and the
 * same site, where a dock with no site joins only a dock with no site.
 */

export const DEFAULT_FACT_JOIN_PARAMS = { undatedJoinMonths: 12 };
export type FactJoinParams = typeof DEFAULT_FACT_JOIN_PARAMS;

type Value = Record<string, unknown> | null | undefined;

const text = (v: Value, k: string): string => {
  const x = v && typeof v === "object" ? v[k] : undefined;
  return typeof x === "string" ? foldName(x) : typeof x === "number" ? String(x) : "";
};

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

/** The model key of a dock: folded, a leading maker dropped, "dock3" → "dock 3". */
export function dockModelKey(model: unknown): string {
  return (typeof model === "string" ? foldName(model) : "")
    .replace(/^dji /, "")
    .replace(/\b(dock|matrice)(\d)/g, "$1 $2")
    .trim();
}

/** Docks are the same maker only with the same maker key (a DJI dock is not a dock of unknown maker). */
export const sameDockVendor = (a: Value | unknown, b: Value): boolean => dockVendorKey((a as Value)?.vendor) === dockVendorKey(b?.vendor);

/** Same site: both name none, or both name the same place (folded). A dock with no site never joins a named site. */
export const sameDockSite = (a: Value | unknown, b: Value): boolean => text(a as Value, "site") === text(b, "site");

/** Same model: one or both name none, or both name the same model. */
export function sameDockModel(a: Value | unknown, b: Value): boolean {
  const x = dockModelKey((a as Value)?.model);
  const y = dockModelKey(b?.model);
  return !x || !y || x === y;
}

/** Same count: one or both give none, or both give the same number. */
function sameCount(a: Value, b: Value): boolean {
  const x = text(a, "count");
  const y = text(b, "count");
  return !x || !y || x === y;
}

/** Both set and equal (folded). */
const bothSame = (a: Value, b: Value, k: string) => !!text(a, k) && text(a, k) === text(b, k);

/**
 * True when an existing fact's value and the new proof's value are the same fact of `claimType` (the stage of a
 * stage fact, the account and the person are matched by the query).
 */
export function sameFactValue(claimType: ClaimType, existing: Value | unknown, value: Value): boolean {
  const e = existing as Value;
  switch (claimType) {
    case "stage":
      return true;
    case "dock_deployment":
      return sameDockVendor(e, value) && sameDockModel(e, value) && sameDockSite(e, value) && sameCount(e, value);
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

/** Rule 9.4 v3: may an undated proof seen on `proofDay` join this existing fact? */
export function undatedJoinDecision(
  claimType: ClaimType,
  value: Value,
  proofDay: string | null,
  candidate: UndatedCandidate,
  params: FactJoinParams = DEFAULT_FACT_JOIN_PARAMS,
): JoinDecision {
  if (candidate.eventDate) return { join: false, why: "dated" };
  if (!sameFactValue(claimType, candidate.value, value)) return { join: false, why: "different" };
  if (!proofDay || candidate.proofDays.length === 0) return { join: false, why: "no_day" };
  return candidate.proofDays.some((d) => withinMonths(d, proofDay, params.undatedJoinMonths)) ? { join: true } : { join: false, why: "far_apart" };
}

/** The first and last day of the stated date's month; null for a year-only date (it never joins). */
export function datedTwinWindow(eventDate: string, precision: DatePrecision): { from: string; to: string } | null {
  if (precision === "year") return null;
  const [y = "1970", m = "01"] = eventDate.split("-");
  const last = new Date(Date.UTC(Number(y), Number(m), 0)).getUTCDate();
  return { from: `${y}-${m}-01`, to: `${y}-${m}-${String(last).padStart(2, "0")}` };
}

/** Rule 9.4 v2/v3: may a dated proof join this fact found in its month? */
export function datedTwinMatches(
  claimType: ClaimType,
  value: Value,
  candidate: { value: unknown; datePrecision: DatePrecision | null },
): boolean {
  if (candidate.datePrecision === "year" || !candidate.datePrecision) return false;
  if (claimType !== "dock_deployment") return true;
  const c = candidate.value as Value;
  return sameDockVendor(c, value) && sameDockModel(c, value) && sameDockSite(c, value);
}
