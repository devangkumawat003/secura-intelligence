import type { AgencyType } from "@/modules/accounts";
import type { PreviewFilter, PreviewState } from "../rules/vocab";

export type ImportBatchStatus = "uploaded" | "mapped" | "previewed" | "approved" | "discarded";

/** One import with its counts (v_import_batch). */
export type ImportBatchSummary = {
  id: string;
  fileName: string;
  status: ImportBatchStatus;
  rowCount: number;
  invalid: number;
  unchecked: number;
  openNew: number;
  openMatched: number;
  openReview: number;
  added: number;
  linked: number;
  skipped: number;
  createdAt: string;
  approvedAt: string | null;
};

/** One row of the preview (v_import_row). */
export type ImportRowView = {
  id: string;
  rowNumber: number;
  state: PreviewState;
  name: string | null;
  countryCode: string | null;
  agencyType: AgencyType | null;
  nativeName: string | null;
  domain: string | null;
  region: string | null;
  sourceList: string | null;
  /** The cells as uploaded (shown for invalid rows). */
  raw: Record<string, string>;
  error: string | null;
  matchAccountId: string | null;
  matchName: string | null;
  matchScore: number | null;
  matchKind: "domain" | "name" | "similar" | null;
  blockStrength: "block" | "never" | null;
  accountId: string | null;
  accountName: string | null;
  decisionReason: string | null;
  decidedAt: string | null;
  /** The parent body the row names (CSV `parent`), and the account it points to, if found. */
  parentName: string | null;
  parentAccountId: string | null;
  parentAccountName: string | null;
};

export type ImportRowParams = { filter: PreviewFilter; q: string; page: number };

export type ImportRowList = { rows: ImportRowView[]; total: number; page: number; pageSize: number };

export type UploadResult =
  | { ok: true; batchId: string; message: string }
  | { ok: false; message: string };

export type ImportActionResult = { ok: true; message: string } | { ok: false; message: string };
