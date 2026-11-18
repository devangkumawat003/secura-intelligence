// Turn a database error into plain words for events and communities (never a raw DB error).
import { plainError } from "@/shared/db-errors";
type DbError = { code?: string | null; message?: string | null };

const sentence = (s: string) => s.charAt(0).toUpperCase() + s.slice(1).replace(/\.?$/, ".");

export function plainEventsError(error: DbError, fallback = "Something went wrong. Try again."): string {
  const message = error.message ?? "";
  if (/community_name_unique/i.test(message)) return "A community with that name already exists. Search for it instead.";
  if (/community_membership_open/i.test(message)) return "They are already a member of that community.";
  if (/event_appearance_edition_id_person_id_role_key/i.test(message)) return "They are already listed at that event in that role.";
  switch (error.code) {
    case "42501":
      return "You don't have permission to do this.";
    case "23505":
      return "That is already saved.";
    case "23514":
      return "One of the values is not allowed. Check the form and try again.";
    case "23503":
      return "A linked record no longer exists. Reload the page and try again.";
    case "22P02":
    case "22023":
    case "22007":
    case "22008":
      return "One of the values has the wrong format.";
    case "P0001":
      // Our own RPC checks raise short plain sentences; show them as written.
      return message ? sentence(message) : fallback;
    default:
      return plainError(error, fallback);
  }
}
