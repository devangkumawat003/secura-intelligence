// Turn a database error into plain words for the UI (never a raw DB error).
import { plainError } from "@/shared/db-errors";
type DbError = { code?: string | null; message?: string | null; hint?: string | null };

const sentence = (s: string) => (s ? s.charAt(0).toUpperCase() + s.slice(1).replace(/\.?$/, ".") : s);

export function plainDbError(error: DbError, fallback = "Something went wrong."): string {
  switch (error.code) {
    case "42501":
      return "You don't have permission to do this.";
    case "23505":
      return "That record already exists.";
    case "23514":
      return "One of the values is not allowed. Check the form and try again.";
    case "23503":
      return "A linked record no longer exists. Reload the page and try again.";
    case "22P02":
    case "22023":
      return "One of the values has the wrong format.";
    case "P0001":
    case "P0002":
      return error.message ? sentence(error.message) : fallback;
    default:
      return plainError(error, fallback);
  }
}

export const isStrongMatch = (error: DbError) => error.hint === "strong_match";
