import "server-only";
import { z } from "zod";
import { AGENCY_TYPES } from "@/modules/accounts";
import { requireUser } from "@/shared/auth/session";
import { createClient } from "@/shared/supabase/server";
import { IMPORT_PAGE_SIZE, PREVIEW_FILTERS, PREVIEW_STATES, type PreviewFilter } from "../rules/vocab";
import type { ImportBatchSummary, ImportRowList, ImportRowParams, ImportRowView } from "./types";

// Read-only queries of the imports module (v_import_batch, v_import_row).
// They read cookies: call them only inside <Suspense> or from a server action.

const count = z.coerce.number().int().nonnegative();

const batchSchema = z.object({
  id: z.uuid(),
  file_name: z.string(),
  status: z.enum(["uploaded", "mapped", "previewed", "approved", "discarded"]),
  row_count: count,
  invalid: count,
  unchecked: count,
  open_new: count,
  open_matched: count,
  open_review: count,
  added: count,
  linked: count,
  skipped: count,
  created_at: z.string(),
  approved_at: z.string().nullable(),
});
const BATCH_COLUMNS =
  "id, file_name, status, row_count, invalid, unchecked, open_new, open_matched, open_review, added, linked, skipped, created_at, approved_at";

function toBatch(r: z.infer<typeof batchSchema>): ImportBatchSummary {
  return {
    id: r.id,
    fileName: r.file_name,
    status: r.status,
    rowCount: r.row_count,
    invalid: r.invalid,
    unchecked: r.unchecked,
    openNew: r.open_new,
    openMatched: r.open_matched,
    openReview: r.open_review,
    added: r.added,
    linked: r.linked,
    skipped: r.skipped,
    createdAt: r.created_at,
    approvedAt: r.approved_at,
  };
}

/** The latest agency-list imports, newest first. */
export async function listUniverseImports(limit = 20): Promise<ImportBatchSummary[]> {
  await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("v_import_batch")
    .select(BATCH_COLUMNS)
    .eq("import_kind", "agency_list")
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw new Error("Could not load the imports. Try again.");
  return z.array(batchSchema).parse(data).map(toBatch);
}

/** One import with its counts, or null when it does not exist. */
export async function getUniverseImport(batchId: string): Promise<ImportBatchSummary | null> {
  await requireUser();
  if (!z.uuid().safeParse(batchId).success) return null;
  const supabase = await createClient();
  const { data, error } = await supabase.from("v_import_batch").select(BATCH_COLUMNS).eq("id", batchId).maybeSingle();
  if (error) throw new Error("Could not load this import. Try again.");
  return data ? toBatch(batchSchema.parse(data)) : null;
}

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

/** `?show=&q=&page=` → validated params (bad values are ignored). */
export function parseImportRowParams(sp: Record<string, string | string[] | undefined>): ImportRowParams {
  const filter = z.enum(PREVIEW_FILTERS).safeParse(first(sp.show));
  const page = z.coerce.number().int().min(1).max(10_000).safeParse(first(sp.page));
  return {
    filter: filter.success ? filter.data : "open",
    q: (first(sp.q) ?? "").trim().slice(0, 200),
    page: page.success ? page.data : 1,
  };
}

const FILTER_STATES: Record<PreviewFilter, readonly string[]> = {
  open: ["new", "matched", "review", "unchecked"],
  new: ["new"],
  matched: ["matched"],
  review: ["review"],
  invalid: ["invalid"],
  done: ["added", "linked", "skipped"],
};

const text = z.string().nullable().catch(null);
const parsedSchema = z
  .object({
    native_name: text.optional(),
    domain: text.optional(),
    region: text.optional(),
    source_list: text.optional(),
  })
  .nullable()
  .catch(null);

const rowSchema = z.object({
  id: z.uuid(),
  row_number: z.number().int(),
  preview_state: z.enum(PREVIEW_STATES),
  name: z.string().nullable(),
  country_code: z.string().nullable(),
  agency_type: z.enum(AGENCY_TYPES).nullable().catch(null),
  parsed: parsedSchema,
  raw: z.record(z.string(), z.unknown()).catch({}),
  error: z.string().nullable(),
  match_account_id: z.uuid().nullable(),
  match_name: z.string().nullable(),
  match_score: z.coerce.number().nullable(),
  match_kind: z.enum(["domain", "name", "similar"]).nullable().catch(null),
  block_strength: z.enum(["block", "never"]).nullable().catch(null),
  account_id: z.uuid().nullable(),
  account_name: z.string().nullable(),
  decision_reason: z.string().nullable(),
  decided_at: z.string().nullable(),
  parent_name: z.string().nullable(),
  parent_account_id: z.uuid().nullable(),
  parent_account_name: z.string().nullable(),
});
const ROW_COLUMNS =
  "id, row_number, preview_state, name, country_code, agency_type, parsed, raw, error, match_account_id, match_name, match_score, match_kind, block_strength, account_id, account_name, decision_reason, decided_at, parent_name, parent_account_id, parent_account_name";

/** Characters that break PostgREST `ilike` syntax. */
const sanitizeSearch = (q: string) => q.replace(/[%_,()*\\"']/g, " ").replace(/\s+/g, " ").trim();

function toRow(r: z.infer<typeof rowSchema>): ImportRowView {
  const raw: Record<string, string> = {};
  for (const [k, v] of Object.entries(r.raw)) raw[k] = typeof v === "string" ? v : String(v ?? "");
  return {
    id: r.id,
    rowNumber: r.row_number,
    state: r.preview_state,
    name: r.name,
    countryCode: r.country_code,
    agencyType: r.agency_type,
    nativeName: r.parsed?.native_name ?? null,
    domain: r.parsed?.domain ?? null,
    region: r.parsed?.region ?? null,
    sourceList: r.parsed?.source_list ?? null,
    raw,
    error: r.error,
    matchAccountId: r.match_account_id,
    matchName: r.match_name,
    matchScore: r.match_score,
    matchKind: r.match_kind,
    blockStrength: r.block_strength,
    accountId: r.account_id,
    accountName: r.account_name,
    decisionReason: r.decision_reason,
    decidedAt: r.decided_at,
    parentName: r.parent_name,
    parentAccountId: r.parent_account_id,
    parentAccountName: r.parent_account_name,
  };
}

/** The preview rows of one import, filtered, in file order, 100 per page. */
export async function listImportRows(batchId: string, params: ImportRowParams): Promise<ImportRowList> {
  await requireUser();
  const supabase = await createClient();
  const from = (params.page - 1) * IMPORT_PAGE_SIZE;
  let query = supabase
    .from("v_import_row")
    .select(ROW_COLUMNS, { count: "exact" })
    .eq("batch_id", batchId)
    .in("preview_state", [...FILTER_STATES[params.filter]]);
  const q = sanitizeSearch(params.q);
  if (q) query = query.ilike("name", `%${q}%`);
  const { data, error, count: total } = await query
    .order("row_number", { ascending: true })
    .range(from, from + IMPORT_PAGE_SIZE - 1);
  if (error) throw new Error("Could not load the rows of this import. Try again.");
  return {
    rows: z.array(rowSchema).parse(data).map(toRow),
    total: total ?? 0,
    page: params.page,
    pageSize: IMPORT_PAGE_SIZE,
  };
}
