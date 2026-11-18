// Turn a database error into plain words for the person page (never a raw DB error).
import { plainError } from "@/shared/db-errors";
type DbError = { code?: string | null; message?: string | null };

const sentence = (s: string) => s.charAt(0).toUpperCase() + s.slice(1).replace(/\.?$/, ".");

const KNOWN: { match: RegExp; text: string }[] = [
  { match: /current job not found/i, text: "This job has already ended or no longer exists. Reload the page." },
  { match: /job not found/i, text: "This job no longer exists. Reload the page." },
  { match: /email not found/i, text: "This email no longer exists. Reload the page." },
  { match: /person_email_unique|duplicate key.*email/i, text: "That email is already saved, for this person or someone else." },
  { match: /employment_no_overlap/i, text: "They already have this job at that organisation for those dates." },
  { match: /end_date >= start_date|check constraint "employment_check"/i, text: "The end date is before the start date." },
];

export function plainPersonError(error: DbError, fallback = "Something went wrong. Try again."): string {
  const message = error.message ?? "";
  for (const k of KNOWN) if (k.match.test(message)) return k.text;
  switch (error.code) {
    case "42501":
      return "You don't have permission to do this.";
    case "23505":
      return "That is already saved.";
    case "23P01":
      return "They already have this job at that organisation for those dates.";
    case "23514":
      return "One of the values is not allowed. Check the form and try again.";
    case "23503":
      return "A linked record no longer exists. Reload the page and try again.";
    case "22P02":
    case "22023":
    case "22007":
    case "22008":
      return "One of the values has the wrong format.";
    case "P0002":
      return "That record no longer exists. Reload the page.";
    case "P0001":
      // Our own RPC checks raise short plain sentences; show them as written.
      return message ? sentence(message) : fallback;
    default:
      return plainError(error, fallback);
  }
}
