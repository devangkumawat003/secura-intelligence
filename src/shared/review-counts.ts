import "server-only";
import { cache } from "react";
import { unstable_rethrow } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/shared/supabase/server";
import { REVIEW_COUNT_WORDS as W } from "@/shared/ui/words-review-counts";
import type { ReviewCounts } from "./review-count-lines";

export * from "./review-count-lines";

const n = z.coerce.number().int().min(0);
const rowSchema = z.object({
  accounts_with_suggestions: n,
  suggestions: n,
  accounts_added_automatically: n,
  names: n,
  unreadable_pages: n,
  came_back: n,
  event_rows: n,
  counted_at: z.string(),
});

/**
 * What is pending review for the Scope country (null = all), from review_counts() (S-local-80). The one count
 * behind the sidebar badge, the bell, the Review queue tabs and the Dashboard. A failed read returns
 * `{ ok: false }` with a message: screens say they could not count, never 0.
 * Per-request cache: the shell (badge + bell), the Review queue and the Dashboard share one call per scope.
 */
export const getReviewCounts = cache(async (scope: string | null): Promise<ReviewCounts> => {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.rpc("review_counts", { p_country: scope ?? undefined });
    if (error) {
      console.error("review_counts failed", error.message);
      return { ok: false, country: scope, message: W.couldNotCount };
    }
    const r = rowSchema.safeParse(data);
    if (!r.success) {
      console.error("review_counts returned an unexpected shape", r.error.message);
      return { ok: false, country: scope, message: W.couldNotCount };
    }
    const d = r.data;
    return {
      ok: true,
      country: scope,
      suggestions: d.suggestions,
      countedAt: d.counted_at,
      tabs: {
        suggestions: d.accounts_with_suggestions,
        auto: d.accounts_added_automatically,
        match: d.names,
        errors: d.unreadable_pages,
        cameBack: d.came_back,
        events: d.event_rows,
      },
    };
  } catch (err) {
    // Let Next's own signals through (request-time / prerender bailout).
    unstable_rethrow(err);
    console.error("review_counts failed", err);
    return { ok: false, country: scope, message: W.couldNotCount };
  }
});
