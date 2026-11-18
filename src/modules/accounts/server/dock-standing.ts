import { COMPETITOR_DOCK_VENDORS, DEFAULT_LEAD_PARAMS, isDockVendor } from "@/modules/leads";
import { isUnknownDockVendor, type Confidence } from "@/modules/claims";
import type { DockStanding } from "./types";

export type DockClaimLike = { vendor: string | null; confidence: Confidence };

/**
 * The "DJI Dock" chip on the account page (Owner decision 2, rule 9.12).
 * Confirmed DJI → positive; DJI not yet confirmed → neutral; only
 * competitor docks → prospect; other vendors → neutral; none → no evidence.
 * Contradicted claims never count as dock evidence.
 */
export function dockStanding(
  claims: readonly DockClaimLike[],
  dockVendors: readonly string[] = DEFAULT_LEAD_PARAMS.dockVendors,
): DockStanding {
  const live = claims.filter(
    (c): c is { vendor: string; confidence: Confidence } =>
      c.vendor !== null && c.vendor.trim() !== "" && c.confidence !== "sources_disagree",
  );
  const dji = live.filter((c) => isDockVendor(c.vendor, dockVendors));
  if (dji.some((c) => c.confidence === "verified")) {
    return { kind: "dji_confirmed", label: "DJI Dock ✓ Confirmed" };
  }
  if (dji.length > 0) {
    const best = dji.some((c) => c.confidence === "likely") ? "Likely" : "Unverified";
    return { kind: "dji_unconfirmed", label: `DJI Dock · ${best}` };
  }
  const competitors = unique(
    live
      .map((c) => COMPETITOR_DOCK_VENDORS.find((v) => isDockVendor(c.vendor, [v])))
      .filter((v): v is (typeof COMPETITOR_DOCK_VENDORS)[number] => v !== undefined),
  );
  if (competitors.length > 0) {
    return { kind: "competitor", label: `Competitor dock (${competitors.join(", ")}) — prospect` };
  }
  const named = live.filter((c) => !isUnknownDockVendor(c.vendor));
  if (named.length > 0) {
    return { kind: "other_vendor", label: `Dock: ${unique(named.map((c) => c.vendor.trim())).join(", ")} — not DJI` };
  }
  // A proven drone-in-a-box whose page doesn't say who makes it (owner, 3 Nov 2026).
  if (live.length > 0) return { kind: "other_vendor", label: "Dock · Vendor unknown" };
  return { kind: "none", label: "No dock proof yet" };
}

function unique<T>(items: T[]): T[] {
  return [...new Set(items)];
}

export type DockVendorSummary = { vendor: string; confidence: Confidence };

const CONFIDENCE_RANK: Record<Confidence, number> = { verified: 3, likely: 2, single_weak_source: 1, sources_disagree: 0 };

/**
 * "Dock vendor" at a glance (owner, 3 Nov 2026): each vendor of the account's
 * live dock facts once, at its best confidence. DJI (the lead vendors) first,
 * other named vendors A–Z, Unknown last; contradicted facts never count.
 */
export function dockVendors(
  claims: readonly DockClaimLike[],
  dockVendorList: readonly string[] = DEFAULT_LEAD_PARAMS.dockVendors,
): DockVendorSummary[] {
  const best = new Map<string, DockVendorSummary>();
  for (const c of claims) {
    if (!c.vendor || !c.vendor.trim() || c.confidence === "sources_disagree") continue;
    const vendor = isUnknownDockVendor(c.vendor) ? "Unknown" : c.vendor.trim();
    const key = vendor.toLowerCase();
    const seen = best.get(key);
    if (!seen || CONFIDENCE_RANK[c.confidence] > CONFIDENCE_RANK[seen.confidence]) best.set(key, { vendor: seen?.vendor ?? vendor, confidence: c.confidence });
  }
  const group = (v: DockVendorSummary) => (isDockVendor(v.vendor, dockVendorList) ? 0 : isUnknownDockVendor(v.vendor) ? 2 : 1);
  return [...best.values()].sort((a, b) => group(a) - group(b) || a.vendor.localeCompare(b.vendor));
}
