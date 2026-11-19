import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/shared/db/types";
import { cleanText, contentHash } from "../../rules/content-hash";
import { SNAPSHOT_BUCKET, snapshotPathFor } from "../pages/queries";

/**
 * Save one FlytForce call or note (owner decisions 19 Nov 2026, S-local-82/85) as a Primary source item. The CRM sync job
 * calls it with the service role: snapshot in storage first (the same bucket and path as every page), then
 * `save_crm_record`, which checks the company is linked to the account, calls `add_source_item` (address
 * `secura://crm-call|crm-note/<record id>`, tier Primary (never the agency's own page), idempotent on address + text hash; an edited record is a new
 * version) and records the account hint in `crm_record_item`.
 *
 * The text must already be scrubbed of contact details (crm `scrubContactDetails`); this function only stores it.
 */
export type SaveCrmRecordInput = {
  system: "flytforce";
  kind: "call" | "note";
  type: string;
  recordId: string;
  companyId: string;
  dealId: string | null;
  accountId: string;
  text: string;
  title: string;
  recordedAt: string | null;
  /** "FlytForce · Call transcript" */
  capturedFrom: string;
};

export type SaveCrmRecordResult = { ok: true; itemId: string; created: boolean; hash: string } | { ok: false; message: string };

/** The hash the item would get (cleaned text), so the sync can skip a record it already holds. */
export function crmRecordHash(text: string): string {
  return contentHash(cleanText(text));
}

export async function saveCrmRecordSource(db: SupabaseClient<Database>, input: SaveCrmRecordInput): Promise<SaveCrmRecordResult> {
  const text = cleanText(input.text);
  if (!text) return { ok: false, message: "The record has no text." };
  const hash = contentHash(text);
  const path = snapshotPathFor(hash);
  const upload = await db.storage
    .from(SNAPSHOT_BUCKET)
    .upload(path, new Blob([text], { type: "text/plain;charset=utf-8" }), { contentType: "text/plain; charset=utf-8", upsert: false });
  if (upload.error && !/already exists|duplicate|409/i.test(`${upload.error.message} ${(upload.error as { statusCode?: string }).statusCode ?? ""}`)) {
    return { ok: false, message: `The text could not be stored: ${upload.error.message}` };
  }
  const { data, error } = await db.rpc("save_crm_record", {
    p_crm_system: input.system,
    p_record_kind: input.kind,
    p_record_type: input.type,
    p_crm_record_id: input.recordId,
    p_crm_company_id: input.companyId,
    p_crm_deal_id: input.dealId ?? "",
    p_account_id: input.accountId,
    p_content_hash: hash,
    p_snapshot_path: path,
    p_title: input.title,
    // The generated type wants a string; the SQL accepts null (a record with no date).
    p_recorded_at: input.recordedAt ?? (null as unknown as string),
    p_captured_from: input.capturedFrom,
  });
  if (error) return { ok: false, message: error.message };
  const row = data?.[0];
  if (!row) return { ok: false, message: "save_crm_record returned no row." };
  return { ok: true, itemId: row.item_id, created: row.created, hash };
}
