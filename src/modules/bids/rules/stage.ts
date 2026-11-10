/**
 * Bid stages (S-local-21, owner decision 13). People set every stage; the
 * moves mirror public.bid_can_move() (parity test in tests/db). Won, Lost and
 * Withdrawn are an approver's or admin's; No bid, Lost and Withdrawn need a reason.
 */
export const BID_STAGES = ["undecided", "no_bid", "bid", "preparing", "submitted", "won", "lost", "withdrawn"] as const;
export type BidStage = (typeof BID_STAGES)[number];

export const BID_REASONS = ["not_a_fit", "no_dji_option", "too_short", "price", "partner_declined", "other"] as const;
export type BidReason = (typeof BID_REASONS)[number];

export const BIDDERS = ["secura", "partner"] as const;
export type Bidder = (typeof BIDDERS)[number];

export const BID_MOVES: Readonly<Record<BidStage, readonly BidStage[]>> = {
  undecided: ["no_bid", "bid"],
  bid: ["preparing", "submitted", "withdrawn"],
  preparing: ["submitted", "withdrawn"],
  submitted: ["won", "lost", "withdrawn"],
  no_bid: [],
  won: [],
  lost: [],
  withdrawn: [],
};

export const canMove = (from: BidStage, to: BidStage): boolean => BID_MOVES[from].includes(to);
export const needsReason = (to: BidStage): boolean => to === "no_bid" || to === "lost" || to === "withdrawn";
export const needsCloser = (to: BidStage): boolean => to === "won" || to === "lost" || to === "withdrawn";
export const isClosed = (s: BidStage): boolean => BID_MOVES[s].length === 0;
/** Still being worked on: its deadline matters. */
export const isInWork = (s: BidStage): boolean => s === "undecided" || s === "bid" || s === "preparing";
