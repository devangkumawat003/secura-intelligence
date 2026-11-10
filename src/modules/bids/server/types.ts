import type { BidReason, BidStage, Bidder } from "../rules/stage";
import type { BidStatsResult } from "../rules/stats";

export type BidDocumentView = { id: string; fileName: string; fileType: string; sizeBytes: number; uploadedAt: string; uploadedBy: string | null };

export type BidView = {
  id: string;
  tenderId: string;
  stage: BidStage;
  bidder: Bidder | null;
  partnerName: string | null;
  ownerId: string | null;
  ownerName: string | null;
  qaDeadline: string | null;
  submissionDeadline: string | null;
  daysLeft: number | null;
  submittedAt: string | null;
  resultAt: string | null;
  bidAmount: number | null;
  bidCurrency: string | null;
  reason: BidReason | null;
  note: string | null;
  title: string;
  buyerName: string;
  country: string | null;
  accountId: string | null;
  accountName: string | null;
  supplierNames: string[];
  url: string;
  sourceItemId: string;
  documentCount: number;
  updatedAt: string;
};

export type BidStats = BidStatsResult;

export type BidBoard = { bids: BidView[]; stats: BidStats; users: { id: string; name: string }[]; canClose: boolean };

export type BidActionResult = { ok: boolean; message: string; id?: string };
