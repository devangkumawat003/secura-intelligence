"use server";

import { z } from "zod";
import { requireUser } from "@/shared/auth/session";
import { createClient } from "@/shared/supabase/server";
import { checkUniverseFile, UNIVERSE_MAX_BYTES, type CheckedRow } from "../rules/universe-row";
import { IMPORT_PAGE_SIZE, ROW_DECISIONS, summaryWords } from "../rules/vocab";
import type { ImportActionResult, UploadResult } from "./types";

// Server Actions of the imports module (owner decision 10, FR-SRC-8). Zod at
// the edge, session check, then the audited RPCs of migration
// 20261030170000 with the user's client. Errors come back as plain words.
// The caller refreshes the page (router.refresh) on the client.

type Supabase = Awaited<ReturnType<typeof createClient>>;
type DbError = { code?: string | null; message?: string | null; hint?: string | null };

const ADD_CHUNK = 500;
const CHECK_CHUNK = 250;
const APPROVE_CHUNK = 200;
/** Enough rounds for 5,000 rows; a stuck loop stops here. */
const MAX_ROUNDS = 40;

function plain(error: DbError, fallback: string): string {
  if (error.code === "42501") return "You don't have permission to do this.";
  switch (error.hint) {
    case "already_decided":
      return "This row was already decided. Reload to see the latest.";
    case "reason_needed":
      return "Give a reason: this looks like an agency we may already have.";
    case "strong_match":
      return "An agency with a very similar name already exists. Give a reason to add it anyway.";
    case "invalid_row":
      return "An invalid row can't be added. Fix the file and upload it again.";
    case "not_checked":
      return "This row hasn't been checked against our agencies yet. Check the rows first.";
  }
  if (error.code === "P0002") return "It was not found. Reload the page.";
  if (/discarded/i.test(error.message ?? "")) return "This import was thrown away.";
  if (/5,000/.test(error.message ?? "")) return "An import can have at most 5,000 rows.";
  return fallback;
}

/** Matches unchecked rows in rounds; returns how many are still unchecked. */
async function checkRows(supabase: Supabase, batchId: string): Promise<{ left: number } | { error: DbError }> {
  let left = 1;
  for (let round = 0; round < MAX_ROUNDS && left > 0; round++) {
    const { data, error } = await supabase.rpc("check_import_rows", { p_batch_id: batchId, p_limit: CHECK_CHUNK });
    if (error) return { error };
    left = data ?? 0;
  }
  return { left };
}

const uploadSchema = z.object({
  file: z
    .instanceof(File, { error: "Choose a CSV file." })
    .refine((f) => f.size > 0, "The file is empty.")
    .refine((f) => f.size <= UNIVERSE_MAX_BYTES, "The file is larger than 5 MB. Split it into smaller files.")
    .refine((f) => /\.(csv|txt)$/i.test(f.name) || f.type === "text/csv", "Choose a .csv file."),
});

/**
 * Upload: read and check every row, store the batch and its rows (invalid
 * rows too, with their problem), then match the rows against our agencies.
 * Nothing becomes an agency here.
 */
export async function uploadUniverseAction(formData: FormData): Promise<UploadResult> {
  await requireUser();
  const parsed = uploadSchema.safeParse({ file: formData.get("file") });
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Choose a CSV file." };
  const { file } = parsed.data;

  const bytes = new Uint8Array(await file.arrayBuffer());
  let text: string;
  try {
    text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return { ok: false, message: "The file is not UTF-8 text. Save it as “CSV UTF-8” and try again." };
  }
  const checked = checkUniverseFile(text, bytes.byteLength);
  if (!checked.ok) return { ok: false, message: checked.message };

  const supabase = await createClient();
  const { data: batchId, error: batchError } = await supabase.rpc("create_import_batch", {
    p_file_name: file.name,
    p_import_kind: "agency_list",
    p_column_map: { columns: checked.columns, ignored: checked.ignoredColumns },
  });
  if (batchError || !batchId) return { ok: false, message: plain(batchError ?? {}, "The file could not be saved. Try again.") };

  for (let i = 0; i < checked.rows.length; i += ADD_CHUNK) {
    const chunk: CheckedRow[] = checked.rows.slice(i, i + ADD_CHUNK);
    const { error } = await supabase.rpc("add_import_rows", { p_batch_id: batchId, p_rows: chunk });
    if (error) {
      await supabase.rpc("discard_import_batch", { p_batch_id: batchId, p_reason: "upload did not finish" });
      return { ok: false, message: plain(error, "The rows could not be saved. Try again.") };
    }
  }

  const invalid = checked.rows.filter((r) => r.error !== null).length;
  const result = await checkRows(supabase, batchId);
  const n = checked.rows.length.toLocaleString("en-GB");
  const invalidWords = invalid > 0 ? ` ${invalid.toLocaleString("en-GB")} ${invalid === 1 ? "row has" : "rows have"} a problem.` : "";
  if ("error" in result || result.left > 0) {
    return { ok: true, batchId, message: `Saved ${n} rows. Some are not checked yet: open the import and check them.${invalidWords}` };
  }
  return { ok: true, batchId, message: `Saved and checked ${n} rows.${invalidWords}` };
}

const batchSchema = z.object({ batchId: z.uuid() });

/** Check the rows that are not checked yet (e.g. after an interrupted upload). */
export async function checkImportRowsAction(input: z.input<typeof batchSchema>): Promise<ImportActionResult> {
  await requireUser();
  const parsed = batchSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: "Reload the page and try again." };
  const supabase = await createClient();
  const result = await checkRows(supabase, parsed.data.batchId);
  if ("error" in result) return { ok: false, message: plain(result.error, "The rows could not be checked. Try again.") };
  if (result.left > 0) return { ok: true, message: `${result.left.toLocaleString("en-GB")} rows are still waiting. Check again.` };
  return { ok: true, message: "Every row is checked." };
}

const approveSchema = z.object({
  batchId: z.uuid(),
  /** A selection on screen (at most one page); none = every open New and Matches row. */
  rowIds: z.array(z.uuid()).min(1).max(IMPORT_PAGE_SIZE).optional(),
});

/**
 * Approve: New rows become agencies (create_account from the import row),
 * Matches rows are linked to the agency we have. Rows that need a decision
 * are never touched here. Done in rounds; returns the summary in words.
 */
export async function approveImportRowsAction(input: z.input<typeof approveSchema>): Promise<ImportActionResult> {
  await requireUser();
  const parsed = approveSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: "Reload the page and try again." };
  const supabase = await createClient();
  const totals = { added: 0, linked: 0, skipped: 0, toReview: 0 };
  let remaining = 1;
  for (let round = 0; round < MAX_ROUNDS && remaining > 0; round++) {
    const { data, error } = await supabase.rpc("approve_import_rows", {
      p_batch_id: parsed.data.batchId,
      p_row_ids: parsed.data.rowIds,
      p_limit: APPROVE_CHUNK,
    });
    if (error) {
      const done = totals.added + totals.linked + totals.toReview > 0 ? ` So far: ${summaryWords(totals)}` : "";
      return { ok: false, message: `${plain(error, "The rows could not be approved. Try again.")}${done}` };
    }
    const row = z
      .array(z.object({ added: z.number(), matched: z.number(), to_review: z.number(), remaining: z.number() }))
      .parse(data)[0];
    if (!row) break;
    totals.added += row.added;
    totals.linked += row.matched;
    totals.toReview += row.to_review;
    if (row.added + row.matched + row.to_review === 0) break; // nothing moved: stop
    remaining = row.remaining;
  }
  return { ok: true, message: summaryWords(totals) };
}

const decideSchema = z
  .object({
    rowId: z.uuid(),
    decision: z.enum(ROW_DECISIONS),
    accountId: z.uuid().optional(),
    reason: z.string().trim().max(500, "Keep the reason under 500 characters.").optional(),
  })
  .refine((v) => v.decision !== "new" || v.reason === undefined || v.reason.length === 0 || v.reason.length >= 5, {
    message: "Give a reason of at least 5 characters.",
  });

/** One row: Match (link), New (create, with a reason when it looks like one we have) or Skip. */
export async function decideImportRowAction(input: z.input<typeof decideSchema>): Promise<ImportActionResult> {
  await requireUser();
  const parsed = decideSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Reload the page and try again." };
  const { rowId, decision, accountId, reason } = parsed.data;
  const supabase = await createClient();
  const { error } = await supabase.rpc("decide_import_row", {
    p_row_id: rowId,
    p_decision: decision,
    p_account_id: accountId,
    p_reason: reason || undefined,
  });
  if (error) return { ok: false, message: plain(error, "The decision could not be saved. Try again.") };
  if (decision === "new") return { ok: true, message: summaryWords({ added: 1, linked: 0, skipped: 0 }) };
  if (decision === "match") return { ok: true, message: summaryWords({ added: 0, linked: 1, skipped: 0 }) };
  return { ok: true, message: summaryWords({ added: 0, linked: 0, skipped: 1 }) };
}

/** Throw away an import that was the wrong file. Agencies already added stay. */
export async function discardImportAction(input: z.input<typeof batchSchema>): Promise<ImportActionResult> {
  await requireUser();
  const parsed = batchSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: "Reload the page and try again." };
  const supabase = await createClient();
  const { error } = await supabase.rpc("discard_import_batch", { p_batch_id: parsed.data.batchId });
  if (error) return { ok: false, message: plain(error, "The import could not be thrown away. Try again.") };
  return { ok: true, message: "The import was thrown away. Agencies already added stay." };
}
