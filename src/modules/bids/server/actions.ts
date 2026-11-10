"use server";

import { createHash } from "node:crypto";
import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { z } from "zod";
import { requireUser } from "@/shared/auth/session";
import { createClient } from "@/shared/supabase/server";
import { BID_DOC_MAX_BYTES, BID_DOC_TYPES, detectBidDoc } from "../rules/doc-type";
import { BID_REASONS, BID_STAGES, BIDDERS, needsReason } from "../rules/stage";
import { getBidDocuments } from "./queries";
import type { BidActionResult, BidDocumentView } from "./types";

// Server Actions for bids (S-local-21, owner decision 13). Every change goes
// through an audited RPC; people set every stage. Nothing here touches a CRM.

const BUCKET = "bid_documents";

type DbError = { code?: string | null; message?: string | null; hint?: string | null };
function plain(e: DbError, fallback: string): string {
  if (e.code === "42501") return e.message?.includes("bid.close") ? "Only an approver or admin can set Closed won, Closed lost or Withdrawn." : "You don't have permission to do this.";
  switch (e.hint) {
    case "stage_move":
      return "A bid can't move that way. Reload the page; someone may have changed it.";
    case "reason":
      return "Pick a reason.";
    case "not_tender":
      return "Only a tender can have a bid.";
  }
  if (e.code === "P0002") return "It was not found. Reload the page.";
  if (e.code === "23514") return "Check the fields: a partner bid needs the partner's name, and Other needs a short note.";
  return fallback;
}

const failed = (err: unknown, what: string): BidActionResult => {
  unstable_rethrow(err);
  console.error(`bids: ${what} failed`, err);
  return { ok: false, message: `Could not ${what}. Try again.` };
};

function revalidate() {
  revalidatePath("/tenders");
  revalidatePath("/accounts/[id]", "page");
}

const createSchema = z.object({ tenderId: z.uuid() });

export async function createBidAction(input: z.input<typeof createSchema>): Promise<BidActionResult> {
  try {
    await requireUser();
    const parsed = createSchema.safeParse(input);
    if (!parsed.success) return { ok: false, message: "Choose a notice first." };
    const supabase = await createClient();
    const { data, error } = await supabase.rpc("create_bid", { p_register_record_id: parsed.data.tenderId });
    if (error) return { ok: false, message: plain(error, "Could not start the Bid/No-Bid decision.") };
    revalidate();
    return { ok: true, message: "Bid/No-Bid pending. Choose Bid or No bid before the submission deadline.", id: data ?? undefined };
  } catch (err) {
    return failed(err, "start the Bid/No-Bid decision");
  }
}

const advanceSchema = z
  .object({
    bidId: z.uuid(),
    stage: z.enum(BID_STAGES),
    reason: z.enum(BID_REASONS).optional(),
    note: z.string().trim().max(1000).optional(),
  })
  .refine((v) => !needsReason(v.stage) || v.reason, { message: "Pick a reason." })
  .refine((v) => v.reason !== "other" || (v.note && v.note.length >= 3), { message: "Add a note (at least 3 characters) when the reason is Other." });

export async function advanceBidAction(input: z.input<typeof advanceSchema>): Promise<BidActionResult> {
  try {
    await requireUser();
    const parsed = advanceSchema.safeParse(input);
    if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Check the form." };
    const supabase = await createClient();
    const { error } = await supabase.rpc("advance_bid", {
      p_bid_id: parsed.data.bidId,
      p_stage: parsed.data.stage,
      p_reason: parsed.data.reason ?? undefined,
      p_note: parsed.data.note || undefined,
    });
    if (error) return { ok: false, message: plain(error, "Could not move the bid.") };
    revalidate();
    return { ok: true, message: "Saved." };
  } catch (err) {
    return failed(err, "move the bid");
  }
}

const isoOrNull = z
  .string()
  .trim()
  .transform((v) => (v === "" ? null : v))
  .pipe(z.iso.datetime({ offset: true }).or(z.iso.date()).nullable());

const detailsSchema = z
  .object({
    bidId: z.uuid(),
    ownerId: z.uuid().nullable(),
    bidder: z.enum(BIDDERS).nullable(),
    partnerName: z.string().trim().max(200),
    qaDeadline: isoOrNull,
    submissionDeadline: isoOrNull,
    bidAmount: z.number().min(0).nullable(),
    bidCurrency: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^([A-Z]{3})?$/, "Currency is a three-letter code, e.g. NOK"),
    note: z.string().trim().max(1000),
  })
  .refine((v) => v.bidder !== "partner" || v.partnerName.length > 0, { message: "Name the partner." })
  .refine((v) => v.bidAmount === null || v.bidCurrency.length === 3, { message: "Enter the currency of the bid amount." });

const asTimestamp = (v: string | null) => (v && /^\d{4}-\d{2}-\d{2}$/.test(v) ? `${v}T23:59:00Z` : v);

export async function saveBidDetailsAction(input: z.input<typeof detailsSchema>): Promise<BidActionResult> {
  try {
    await requireUser();
    const parsed = detailsSchema.safeParse(input);
    if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Check the form." };
    const d = parsed.data;
    const supabase = await createClient();
    const { error } = await supabase.rpc("set_bid_details", {
      p_bid_id: d.bidId,
      p_owner_id: d.ownerId ?? undefined,
      p_bidder: d.bidder ?? undefined,
      p_partner_name: d.partnerName || undefined,
      p_qa_deadline: asTimestamp(d.qaDeadline) ?? undefined,
      p_submission_deadline: asTimestamp(d.submissionDeadline) ?? undefined,
      p_bid_amount: d.bidAmount ?? undefined,
      p_bid_currency: d.bidCurrency || undefined,
      p_note: d.note || undefined,
    });
    if (error) return { ok: false, message: plain(error, "Could not save the bid.") };
    revalidate();
    return { ok: true, message: "Saved." };
  } catch (err) {
    return failed(err, "save the bid");
  }
}

/** Upload one internal file to the bid (FormData: bidId, file). */
export async function uploadBidDocumentAction(form: FormData): Promise<BidActionResult> {
  try {
    await requireUser();
    const bidId = z.uuid().safeParse(form.get("bidId"));
    const file = form.get("file");
    if (!bidId.success || !(file instanceof File)) return { ok: false, message: "Pick a file." };
    if (file.size === 0) return { ok: false, message: "That file is empty." };
    if (file.size > BID_DOC_MAX_BYTES) return { ok: false, message: "That file is larger than 15 MB." };
    const bytes = new Uint8Array(await file.arrayBuffer());
    const ext = detectBidDoc(bytes);
    if (!ext) return { ok: false, message: "We take PDF, Word, Excel, PowerPoint, PNG and JPEG files." };
    const type = BID_DOC_TYPES[ext];
    const sha = createHash("sha256").update(bytes).digest("hex");
    const path = `${bidId.data}/${sha}.${ext}`;
    const supabase = await createClient();
    const up = await supabase.storage.from(BUCKET).upload(path, new Blob([bytes], { type }), { contentType: type, upsert: false });
    if (up.error && !/exists|duplicate/i.test(up.error.message)) return { ok: false, message: `The file could not be stored: ${up.error.message}` };
    const { error } = await supabase.rpc("attach_bid_document", { p_bid_id: bidId.data, p_file_path: path, p_file_name: file.name.slice(0, 200) || `document.${ext}`, p_file_type: type, p_size_bytes: file.size });
    if (error) return { ok: false, message: error.code === "23505" ? "This file is already attached." : plain(error, "Could not attach the file.") };
    revalidate();
    return { ok: true, message: "File added." };
  } catch (err) {
    return failed(err, "add the file");
  }
}

/** A short-lived link to download one bid document. */
export async function bidDocumentLinkAction(input: { documentId: string }): Promise<BidActionResult & { url?: string }> {
  try {
    await requireUser();
    const id = z.uuid().safeParse(input.documentId);
    if (!id.success) return { ok: false, message: "Unknown file." };
    const supabase = await createClient();
    const { data, error } = await supabase.from("bid_document").select("file_path, file_name").eq("id", id.data).maybeSingle();
    if (error || !data) return { ok: false, message: "File not found." };
    const signed = await supabase.storage.from(BUCKET).createSignedUrl(data.file_path, 120, { download: data.file_name });
    if (signed.error) return { ok: false, message: "Could not make a download link." };
    return { ok: true, message: "Ready.", url: signed.data.signedUrl };
  } catch (err) {
    return failed(err, "open the file");
  }
}

/** For the bid drawer: the documents of one bid (client calls this when opening). */
export async function listBidDocumentsAction(input: { bidId: string }): Promise<BidDocumentView[]> {
  const id = z.uuid().safeParse(input.bidId);
  return id.success ? getBidDocuments(id.data) : [];
}
