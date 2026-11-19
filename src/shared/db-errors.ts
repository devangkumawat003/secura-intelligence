/**
 * Database and server errors in plain words for toasts and inline messages (remediation plan Phase 2). The modules'
 * own helpers (`plainPersonError`, `plainChampionError`, …) handle their known cases first and fall back here, so
 * no Postgres message, code or "canceling statement due to statement timeout" ever reaches the screen.
 * Pure, no I/O. Our own RPC checks raise short plain sentences (code P0001); those are shown as written.
 */
import { unstable_rethrow } from "next/navigation";

export type DbErrorLike = { code?: string | null; message?: string | null; hint?: string | null; details?: string | null };

export const ERROR_WORDS = {
  timeout: "This took too long. Try again.",
  permission: "You don't have permission to do this.",
  duplicate: "That record already exists.",
  badValue: "One of the values is not allowed. Check the form and try again.",
  linkedGone: "A linked record no longer exists. Reload the page and try again.",
  badFormat: "One of the values has the wrong format.",
  notFound: "That record no longer exists. Reload the page.",
  offline: "Could not reach the database. Try again in a moment.",
  generic: "Something went wrong. Try again.",
} as const;

/** Text that is a database or driver message, not a sentence written for a person. */
const RAW =
  /statement timeout|canceling statement|violates|constraint|relation "|column "|syntax error|duplicate key|null value in|does not exist|permission denied|row-level security|invalid input (syntax|value)|JWT|PGRST|pgrst|postgres|sqlstate|deadlock|could not serialize|fetch failed|ECONN|ETIMEDOUT|socket hang up|unexpected token|stack depth|out of shared memory|\bplpgsql\b|function [a-z_.]+\(/i;

const TIMEOUT = /statement timeout|canceling statement|ETIMEDOUT|timed out/i;
const OFFLINE = /fetch failed|ECONN|socket hang up|network/i;

export const looksRaw = (text: string): boolean => RAW.test(text);

const sentence = (s: string) => {
  const t = s.trim();
  return t ? t.charAt(0).toUpperCase() + t.slice(1).replace(/\.?$/, ".") : t;
};

/** A plain sentence for a database error. Never returns the raw message unless it is one of our own sentences. */
export function plainError(error: DbErrorLike | null | undefined, fallback: string = ERROR_WORDS.generic): string {
  if (!error) return fallback;
  const message = error.message ?? "";
  if (error.code === "57014" || TIMEOUT.test(message)) return ERROR_WORDS.timeout;
  switch (error.code) {
    case "42501":
      return ERROR_WORDS.permission;
    case "23505":
      return ERROR_WORDS.duplicate;
    case "23514":
    case "23502":
      return ERROR_WORDS.badValue;
    case "23503":
      return ERROR_WORDS.linkedGone;
    case "22P02":
    case "22023":
    case "22007":
    case "22008":
      return ERROR_WORDS.badFormat;
    case "P0002":
    case "PGRST116":
      return ERROR_WORDS.notFound;
    default:
      break;
  }
  if (OFFLINE.test(message)) return ERROR_WORDS.offline;
  // P0001 and errors without a code (our own thrown sentences) are shown when they read as a sentence.
  if ((error.code === "P0001" || !error.code) && message && !looksRaw(message)) return sentence(message);
  return fallback;
}

/** The same for a bare message (a caught Error's text, a job row's detail). */
export function plainErrorText(text: string | null | undefined, fallback: string = ERROR_WORDS.generic): string {
  return plainError(text ? { message: text } : null, fallback);
}

/** Any thrown value (Error, PostgrestError-like object, string). */
export function plainCaught(err: unknown, fallback: string = ERROR_WORDS.generic): string {
  if (typeof err === "string") return plainErrorText(err, fallback);
  if (err && typeof err === "object") return plainError(err as DbErrorLike, fallback);
  return fallback;
}

/**
 * For RPCs whose own checks raise plain sentences with P0001 / P0002 / 22023: those are shown as written (when they
 * read as a sentence); everything else becomes plain words, `<fallback>. Try again.` when nothing more is known.
 */
export function plainRpcError(error: DbErrorLike, fallback: string): string {
  const message = error.message ?? "";
  if ((error.code === "P0001" || error.code === "P0002" || error.code === "22023") && message && !looksRaw(message)) return message;
  return plainError(error, `${fallback.replace(/\.$/, "")}. Try again.`);
}

/** True when a thrown read failed because the database took too long (statement timeout, driver timeout). */
export function isTimeout(err: unknown): boolean {
  return plainCaught(err, "") === ERROR_WORDS.timeout;
}

/** Marker returned by `readOrTimeout` when the read took too long. */
export const TIMED_OUT: unique symbol = Symbol("timed out");

/**
 * Remediation plan Phase 5: a page section awaits its read through this, and shows "This took too long. Try again."
 * with Retry on a timeout instead of an error (any other error is rethrown to the section's error boundary).
 */
export async function readOrTimeout<T>(read: Promise<T>): Promise<T | typeof TIMED_OUT> {
  try {
    return await read;
  } catch (err) {
    // Next's redirect / request-time signals pass through untouched.
    unstable_rethrow(err);
    if (isTimeout(err)) return TIMED_OUT;
    throw err;
  }
}
