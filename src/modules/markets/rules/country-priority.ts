/**
 * Rule 9.14 Country priority (owner decision 4, 10 Nov 2026, V7). One
 * definition: `v_country_market.computed_priority` computes the same thing in
 * SQL (parity test: tests/db/v7-markets.test.ts).
 *
 * | Priority | Rule |
 * | High   | 2 or more accounts with a Verified DJI `dock_deployment` fact, and no binding flight or procurement rule that blocks DJI docks |
 * | Medium | 1 or more accounts with a DJI dock fact, and no ban on DJI for police or fire |
 * | Low    | Everything else |
 *
 * Hand-set Verified (`confidence_override`) counts. A dock counts only at the
 * account that holds the fact (S-local-30). Cut-offs live in
 * `rule_version 'country_priority'`.
 */

export const COUNTRY_PRIORITIES = ["high", "medium", "low"] as const;
export type CountryPriority = (typeof COUNTRY_PRIORITIES)[number];

export type CountryPriorityParams = { highMinVerifiedDji: number; mediumMinDji: number };
export const DEFAULT_COUNTRY_PRIORITY_PARAMS: CountryPriorityParams = { highMinVerifiedDji: 2, mediumMinDji: 1 };

export type CountryPriorityInput = {
  /** Accounts whose strongest dock proof is a Verified DJI dock (hand-set counts). */
  djiVerified: number;
  /** Accounts with a DJI dock fact that is not Verified. */
  djiNotVerified: number;
  /** An accepted binding rule (restriction or ban) that covers police or fire. */
  bindingRule: boolean;
  /** An accepted ban that covers police or fire. */
  policeFireBan: boolean;
};

export function countryPriority(input: CountryPriorityInput, params: CountryPriorityParams = DEFAULT_COUNTRY_PRIORITY_PARAMS): CountryPriority {
  if (input.djiVerified >= params.highMinVerifiedDji && !input.bindingRule) return "high";
  if (input.djiVerified + input.djiNotVerified >= params.mediumMinDji && !input.policeFireBan) return "medium";
  return "low";
}

/** A person's value wins; the computed one stays visible next to it. */
export function effectivePriority(computed: CountryPriority, override: CountryPriority | null | undefined): CountryPriority {
  return override ?? computed;
}

export function isCountryPriority(v: unknown): v is CountryPriority {
  return typeof v === "string" && (COUNTRY_PRIORITIES as readonly string[]).includes(v);
}

/* ---------------- dock class per account (mirrors the SQL `docks` CTE) ---------------- */

export const DOCK_CLASSES = ["dji_verified", "dji_not_verified", "competitor", "maker_not_named"] as const;
export type DockClass = (typeof DOCK_CLASSES)[number];

const NOT_NAMED = new Set(["", "unknown", "not named", "unnamed"]);
const vendorKey = (vendor: string | null | undefined) => (vendor ?? "").trim().toLowerCase();

export function isDjiVendor(vendor: string | null | undefined): boolean {
  return vendorKey(vendor).startsWith("dji");
}
export function isMakerNamed(vendor: string | null | undefined): boolean {
  return !NOT_NAMED.has(vendorKey(vendor));
}
export function isCompetitorVendor(vendor: string | null | undefined): boolean {
  return isMakerNamed(vendor) && !isDjiVendor(vendor);
}

export type DockFactInput = { vendor: string | null | undefined; confidence: string; confidenceOverride?: string | null };

/**
 * Each account counts once, by its strongest proof:
 * DJI Verified > DJI not Verified > competitor > maker not named.
 */
export function dockClassOf(facts: DockFactInput[]): DockClass | null {
  if (facts.length === 0) return null;
  const eff = (f: DockFactInput) => f.confidenceOverride ?? f.confidence;
  if (facts.some((f) => isDjiVendor(f.vendor) && eff(f) === "verified")) return "dji_verified";
  if (facts.some((f) => isDjiVendor(f.vendor))) return "dji_not_verified";
  if (facts.some((f) => isCompetitorVendor(f.vendor))) return "competitor";
  return "maker_not_named";
}

/* ---------------- the "Why" line ---------------- */

export type CountryWhyInput = CountryPriorityInput & {
  djiVerifiedByHand: number;
  competitor: number;
  makerNotNamed: number;
  openDockTenders: number;
};

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** The one fact that set the computed priority (Markets › Why column). */
export function countryPriorityWhy(i: CountryWhyInput, params: CountryPriorityParams = DEFAULT_COUNTRY_PRIORITY_PARAMS): string {
  const p = countryPriority(i, params);
  const byHand = i.djiVerifiedByHand > 0 ? ` (${i.djiVerifiedByHand} set by hand)` : "";
  if (p === "high") {
    const tenders = i.openDockTenders > 0 ? `, ${plural(i.openDockTenders, "open dock tender", "open dock tenders")}` : "; no legally binding rule";
    return `${plural(i.djiVerified, "Verified DJI dock", "Verified DJI docks")}${byHand}${tenders}`;
  }
  if (p === "medium") {
    if (i.djiVerified >= params.highMinVerifiedDji && i.bindingRule) {
      return `${plural(i.djiVerified, "Verified DJI dock", "Verified DJI docks")}${byHand}; a legally binding rule limits Chinese drones`;
    }
    if (i.djiVerified > 0) {
      const rest = i.djiNotVerified > 0 ? `, ${i.djiNotVerified} not Verified yet` : "";
      return `${plural(i.djiVerified, "Verified DJI dock", "Verified DJI docks")}${byHand}${rest}`;
    }
    return i.djiNotVerified === 1 ? "1 DJI dock, not Verified yet" : `${i.djiNotVerified} DJI docks, none Verified`;
  }
  if (i.policeFireBan && i.djiVerified + i.djiNotVerified > 0) return "A ban covers police or fire";
  const parts: string[] = [];
  if (i.competitor > 0) parts.push(plural(i.competitor, "competitor dock", "competitor docks"));
  if (i.makerNotNamed > 0) parts.push(i.makerNotNamed === 1 ? "1 dock, maker not named" : `${i.makerNotNamed} docks, maker not named`);
  return parts.length ? parts.join(", ") : "No dock found";
}

/** Quick-view bucket on Markets: Low countries with no dock at all show as "No dock found". */
export function priorityBucket(priority: CountryPriority, accountsWithDock: number, overridden: boolean): CountryPriority | "no_dock" {
  if (priority === "low" && accountsWithDock === 0 && !overridden) return "no_dock";
  return priority;
}
