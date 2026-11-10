import "server-only";
import { z } from "zod";
import { listAppUsers } from "@/modules/admin/server";
import { requireUser } from "@/shared/auth/session";
import { createClient } from "@/shared/supabase/server";
import { BID_REASONS, BID_STAGES, BIDDERS } from "../rules/stage";
import { bidStats } from "../rules/stats";
import type { BidBoard, BidDocumentView, BidView } from "./types";

// Reads for bids (P9c, S-local-21). Bids live only here; nothing is read
// from or written to Argus or FlytForce (owner, 1 Nov 2026).

const boardRow = z.object({
  id: z.uuid(),
  register_record_id: z.uuid(),
  stage: z.enum(BID_STAGES),
  bidder: z.enum(BIDDERS).nullable(),
  partner_name: z.string().nullable(),
  owner_id: z.uuid().nullable(),
  qa_deadline: z.string().nullable(),
  submission_deadline: z.string().nullable(),
  submitted_at: z.string().nullable(),
  result_at: z.string().nullable(),
  bid_amount: z.union([z.number(), z.string()]).nullable().transform((v) => (v === null ? null : Number(v))),
  bid_currency: z.string().nullable(),
  reason: z.enum(BID_REASONS).nullable(),
  note: z.string().nullable(),
  updated_at: z.string(),
  title: z.string().nullable(),
  buyer_name: z.string(),
  country: z.string().nullable(),
  account_id: z.uuid().nullable(),
  account_name: z.string().nullable(),
  supplier_names: z.array(z.string()),
  url: z.string(),
  source_item_id: z.uuid(),
  document_count: z.number().int(),
});

const COLUMNS =
  "id, register_record_id, stage, bidder, partner_name, owner_id, qa_deadline, submission_deadline, submitted_at, result_at, bid_amount, bid_currency, reason, note, updated_at, title, buyer_name, country, account_id, account_name, supplier_names, url, source_item_id, document_count";

const days = (iso: string | null, now: Date) => (iso ? Math.floor((new Date(iso).getTime() - now.getTime()) / 86_400_000) : null);

function toView(r: z.infer<typeof boardRow>, names: Map<string, string>, now: Date): BidView {
  return {
    id: r.id,
    tenderId: r.register_record_id,
    stage: r.stage,
    bidder: r.bidder,
    partnerName: r.partner_name,
    ownerId: r.owner_id,
    ownerName: r.owner_id ? (names.get(r.owner_id) ?? null) : null,
    qaDeadline: r.qa_deadline,
    submissionDeadline: r.submission_deadline,
    daysLeft: days(r.submission_deadline, now),
    submittedAt: r.submitted_at,
    resultAt: r.result_at,
    bidAmount: r.bid_amount,
    bidCurrency: r.bid_currency,
    reason: r.reason,
    note: r.note,
    title: r.title ?? "(no title)",
    buyerName: r.buyer_name,
    country: r.country,
    accountId: r.account_id,
    accountName: r.account_name,
    supplierNames: r.supplier_names,
    url: r.url,
    sourceItemId: r.source_item_id,
    documentCount: r.document_count,
    updatedAt: r.updated_at,
  };
}

async function userNames(): Promise<{ list: { id: string; name: string }[]; map: Map<string, string> }> {
  const users = await listAppUsers();
  const list = users.filter((u) => u.active).map((u) => ({ id: u.id, name: u.display_name ?? u.email }));
  return { list, map: new Map(users.map((u) => [u.id, u.display_name ?? u.email])) };
}

export async function getBidBoard(filter?: { accountId?: string }): Promise<BidBoard> {
  const user = await requireUser();
  const supabase = await createClient();
  let q = supabase.from("v_bid_board").select(COLUMNS).order("submission_deadline", { ascending: true, nullsFirst: false }).limit(1000);
  if (filter?.accountId) q = q.eq("account_id", filter.accountId);
  const [{ data, error }, users] = await Promise.all([q, userNames()]);
  if (error) throw new Error(`bids: ${error.message}`);
  const now = new Date();
  const bids = z
    .array(boardRow)
    .parse(data ?? [])
    .map((r) => toView(r, users.map, now));
  return {
    bids,
    stats: bidStats(bids, now),
    users: users.list,
    canClose: user.tokenRole === "approver" || user.tokenRole === "admin",
  };
}

const docRow = z.object({ id: z.uuid(), file_name: z.string(), file_type: z.string(), size_bytes: z.number(), uploaded_at: z.string(), uploaded_by: z.uuid().nullable() });

export async function getBidDocuments(bidId: string): Promise<BidDocumentView[]> {
  await requireUser();
  const supabase = await createClient();
  const [{ data, error }, users] = await Promise.all([
    supabase.from("bid_document").select("id, file_name, file_type, size_bytes, uploaded_at, uploaded_by").eq("bid_id", bidId).order("uploaded_at", { ascending: false }),
    userNames(),
  ]);
  if (error) throw new Error(`bid documents: ${error.message}`);
  return z
    .array(docRow)
    .parse(data ?? [])
    .map((d) => ({ id: d.id, fileName: d.file_name, fileType: d.file_type, sizeBytes: d.size_bytes, uploadedAt: d.uploaded_at, uploadedBy: d.uploaded_by ? (users.map.get(d.uploaded_by) ?? null) : null }));
}
