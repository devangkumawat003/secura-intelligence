import "server-only";
import type { Db } from "./db";
import { AiOffError, type AiProviderConfig } from "./provider";
import { readPage, type ReadPageResult } from "./reader";
import { verifyPage } from "./verifier";

export type ReadAndVerifyResult = ReadPageResult & {
  /** The second reader's outcome on this page: null when it did not run (nothing proposed, or the read failed). */
  verify: { status: "succeeded" | "failed" | "skipped" | "off"; message: string; missedProposed: number } | null;
};

/**
 * The page reader, then the second reader on what it proposed: the one order every caller uses (worker, save-time
 * reads, Read with AI, research agent, discovery). The research agent, discovery and the re-read script called the
 * reader alone. 18 Nov 2026: 1,490 open AI suggestions had no verdict, 1,445 of them from save-time reads on 3 Nov
 * before those ran the second reader too; every read since 12 Nov was checked. Auto-accept counts "not checked" as a
 * pass, so no path may skip it.
 * - `proposals` and `costUsd` include the second reader's missed items and cost.
 * - The second reader never fails the read: a failure or its switch being off is reported in `verify` only.
 * - The reader's own errors (AiOffError, a failed call) reach the caller as before.
 */
export async function readAndVerify(db: Db, itemId: string, opts: { config: AiProviderConfig; trigger: "job" | "ui" | "eval" }): Promise<ReadAndVerifyResult> {
  const read = await readPage(db, itemId, opts);
  if (read.status !== "succeeded" || read.proposals === 0) return { ...read, verify: null };
  try {
    const v = await verifyPage(db, itemId, opts);
    return { ...read, proposals: read.proposals + v.missedProposed, costUsd: read.costUsd + v.costUsd, verify: { status: v.status, message: v.message, missedProposed: v.missedProposed } };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return { ...read, verify: { status: err instanceof AiOffError ? "off" : "failed", message, missedProposed: 0 } };
  }
}
