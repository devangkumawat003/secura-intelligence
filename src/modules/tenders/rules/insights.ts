import { laneOf } from "./lane";
import { TENDER_LANES, type DockVendor, type DockWords, type TenderLane, type TenderLifecycle } from "./vocab";

/**
 * The strip above the Tenders board: what to act on, not counts for their
 * own sake (owner decision 13). Pure; the caller passes every tender row.
 */
export type InsightRow = {
  id: string;
  lifecycle: TenderLifecycle | null;
  deadlineAt: string | null;
  buyerName: string;
  accountId: string | null;
  country: string | null;
  bidStage: string | null;
  supplierNames: readonly string[];
  dockWords: readonly DockWords[];
  awardedOn: string | null;
  publishedOn: string | null;
  firstSeenAt: string;
};

export type SupplierWins = { supplier: string; wins: number; countries: string[]; dockVendors: DockVendor[] };

export type TenderInsights = {
  byLane: Record<TenderLane, number>;
  /** Open tenders with no bid yet, or a bid still Undecided. */
  needsDecision: number;
  /** Buyers no person has matched to an account yet (distinct names). */
  newBuyers: number;
  newThisWeek: number;
  /** Awards in the last 12 months by winning supplier, most wins first. */
  suppliers: SupplierWins[];
  /** Notices naming a dock, by maker. */
  docksNamed: Partial<Record<DockVendor, number>>;
};

const DAY = 86_400_000;
const norm = (s: string) => s.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().replace(/\s+/g, " ").trim();

export function tenderInsights(rows: readonly InsightRow[], now: Date): TenderInsights {
  const byLane = Object.fromEntries(TENDER_LANES.map((l) => [l, 0])) as Record<TenderLane, number>;
  let needsDecision = 0;
  let newThisWeek = 0;
  const buyers = new Set<string>();
  const suppliers = new Map<string, SupplierWins>();
  const docksNamed: Partial<Record<DockVendor, number>> = {};
  const yearAgo = now.getTime() - 365 * DAY;
  const weekAgo = now.getTime() - 7 * DAY;

  for (const r of rows) {
    const lane = laneOf(r, now);
    byLane[lane] += 1;
    if ((lane === "open" || lane === "closing_soon") && (r.bidStage === null || r.bidStage === "undecided")) needsDecision += 1;
    if (!r.accountId) buyers.add(norm(r.buyerName));
    if (new Date(r.firstSeenAt).getTime() >= weekAgo) newThisWeek += 1;
    for (const d of r.dockWords) docksNamed[d.vendor] = (docksNamed[d.vendor] ?? 0) + 1;
    const when = r.awardedOn ?? r.publishedOn;
    if (lane === "awarded" && when && new Date(when).getTime() >= yearAgo) {
      const once = new Map(r.supplierNames.map((s) => s.trim()).filter(Boolean).map((s) => [norm(s), s] as const));
      for (const [key, name] of once) {
        const s = suppliers.get(key) ?? { supplier: name, wins: 0, countries: [], dockVendors: [] };
        s.wins += 1;
        if (r.country && !s.countries.includes(r.country)) s.countries.push(r.country);
        for (const d of r.dockWords) if (!s.dockVendors.includes(d.vendor)) s.dockVendors.push(d.vendor);
        suppliers.set(key, s);
      }
    }
  }
  return {
    byLane,
    needsDecision,
    newBuyers: buyers.size,
    newThisWeek,
    suppliers: [...suppliers.values()].sort((a, b) => b.wins - a.wins || a.supplier.localeCompare(b.supplier)),
    docksNamed,
  };
}
