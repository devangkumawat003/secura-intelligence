// Pure helpers for the quote → claim actions (no I/O; unit-tested).
import { looksRaw, plainError } from "@/shared/db-errors";
import { claimKey } from "../../rules/claim-key";
import type { ClaimType, DatePrecision, Program } from "../../rules/vocab";

export type DbError = { code?: string; message: string; details?: string | null };

/** A DB error in plain words (never a raw error thrown at the UI). */
export function claimDbMessage(error: DbError, fallback: string): string {
  switch (error.code) {
    case "42501":
      return "You don't have permission to do this.";
    case "23505":
      return "This page is already proof for that fact.";
    case "23503":
      return "The fact, page or record no longer exists. Reload the page and try again.";
    case "23514":
      return "One of the values is not allowed. Check the fields and try again.";
    case "P0001":
    case "P0002":
    case "22023":
      // Our own RPC checks raise short plain sentences; anything that reads like a database message is replaced.
      return looksRaw(error.message) ? plainError(error, `${fallback}. Try again.`) : error.message;
    default:
      return plainError(error, `${fallback}. Try again.`);
  }
}

/** `YYYY-MM-DD` → UTC midnight, or null when it is not a real calendar date. */
export function parseIsoDay(day: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return null;
  const d = new Date(`${day}T00:00:00Z`);
  return Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== day ? null : d;
}

/**
 * Rule 9.4 key for a draft about to be created, or null when it has none
 * (no organisation or no event date). Mirrors the claim_set_key trigger.
 */
export function draftClaimKey(input: {
  subjectAccountId: string | null;
  program?: Program;
  claimType: ClaimType;
  eventDate: string | null;
  datePrecision: DatePrecision | null;
}): string | null {
  if (!input.eventDate) return null;
  const date = parseIsoDay(input.eventDate);
  if (!date) return null;
  return claimKey({
    subjectAccountId: input.subjectAccountId,
    program: input.program ?? "dfr",
    claimType: input.claimType,
    eventDate: date,
    datePrecision: input.datePrecision ?? "day",
  });
}

/** Characters that break PostgREST `or=(…)` / `ilike` syntax. */
export const sanitizeSearch = (q: string) => q.replace(/[%_,()*\\"'.:]/g, " ").replace(/\s+/g, " ").trim();
