import { z } from "zod";
import { SEARCH_KINDS } from "@/modules/search";

/**
 * Tool inputs that accept what a model naturally sends (19 Nov 2026: the Researcher's `search_database` call failed
 * the turn's step with "Invalid input" because the model sent `"k": "10"`). Pure, client-safe.
 */

/**
 * A whole number between `min` and `max`: a numeric string is read as its number ("10" → 10), a fraction is cut, and
 * a number outside the range is moved to the nearest end (k: 50 → 25) instead of failing the call. Not a number → the
 * call fails as before. The JSON schema the model sees is still a number.
 */
export const looseInt = (min: number, max: number) =>
  z.coerce
    .number()
    .refine((n) => Number.isFinite(n), { message: "a number" })
    .transform((n) => Math.min(max, Math.max(min, Math.trunc(n))))
    .describe(`a whole number from ${min} to ${max}`);

/**
 * The kinds filter of `search_database`: any words (person, contacts, facts, pages…). The search maps them to the
 * index's kinds and drops the rest (`normalizeSearchKinds`), so a wrong word narrows less instead of failing.
 */
export const searchKindsInput = z
  .array(z.string().trim().max(40))
  .max(20)
  .describe(`only these kinds: ${SEARCH_KINDS.join(", ")} (person = contacts, claim = facts, tender = tenders and waivers, suggestion = open AI suggestions)`);
