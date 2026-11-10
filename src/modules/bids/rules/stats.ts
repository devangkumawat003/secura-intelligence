import { BID_REASONS, isInWork, type BidReason, type BidStage, type Bidder } from "./stage";

/** Win rate, loss reasons and deadlines due for the Bids tab. Pure. */
export type BidStatInput = { stage: BidStage; bidder: Bidder | null; country: string | null; reason: BidReason | null; submissionDeadline: string | null };

export type BidStatsResult = {
  decided: number;
  won: number;
  lost: number;
  winRate: number | null;
  byBidder: { bidder: Bidder; won: number; lost: number }[];
  byCountry: { country: string; won: number; lost: number }[];
  lossReasons: { reason: BidReason; count: number }[];
  dueSoon: number;
};

const DUE_SOON_DAYS = 14;

export function bidStats(bids: readonly BidStatInput[], now: Date): BidStatsResult {
  let won = 0;
  let lost = 0;
  let decided = 0;
  let dueSoon = 0;
  const bidder = new Map<Bidder, { won: number; lost: number }>();
  const country = new Map<string, { won: number; lost: number }>();
  const reasons = new Map<BidReason, number>();
  for (const b of bids) {
    if (b.stage !== "undecided") decided += 1;
    if (isInWork(b.stage) && b.submissionDeadline) {
      const days = (new Date(b.submissionDeadline).getTime() - now.getTime()) / 86_400_000;
      if (days >= 0 && days <= DUE_SOON_DAYS) dueSoon += 1;
    }
    if (b.stage !== "won" && b.stage !== "lost") continue;
    const key = b.stage === "won" ? "won" : "lost";
    if (key === "won") won += 1;
    else lost += 1;
    if (b.bidder) {
      const x = bidder.get(b.bidder) ?? { won: 0, lost: 0 };
      x[key] += 1;
      bidder.set(b.bidder, x);
    }
    if (b.country) {
      const x = country.get(b.country) ?? { won: 0, lost: 0 };
      x[key] += 1;
      country.set(b.country, x);
    }
    if (key === "lost" && b.reason) reasons.set(b.reason, (reasons.get(b.reason) ?? 0) + 1);
  }
  return {
    decided,
    won,
    lost,
    winRate: won + lost > 0 ? won / (won + lost) : null,
    byBidder: [...bidder.entries()].map(([k, v]) => ({ bidder: k, ...v })),
    byCountry: [...country.entries()].map(([k, v]) => ({ country: k, ...v })).sort((a, b) => b.won + b.lost - (a.won + a.lost)),
    lossReasons: BID_REASONS.filter((r) => reasons.has(r)).map((r) => ({ reason: r, count: reasons.get(r) ?? 0 })).sort((a, b) => b.count - a.count),
    dueSoon,
  };
}
