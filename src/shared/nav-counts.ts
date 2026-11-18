import "server-only";
import { cache } from "react";
import { unstable_rethrow } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/shared/supabase/server";

export type NavCounts = {
  review: number;
  resolve: number;
  signals: number;
  unread: number;
  cameBack: number;
  inbox: number;
  tenders: number;
  /** Accounts with Auto-accept batches nobody has kept or undone yet (owner decision 23, S-local-51). */
  accountsPendingAuto: number;
};

const ZERO: NavCounts = { review: 0, resolve: 0, signals: 0, unread: 0, cameBack: 0, inbox: 0, tenders: 0, accountsPendingAuto: 0 };
const countsSchema = z.object({
  review: z.coerce.number().int().min(0).default(0),
  resolve: z.coerce.number().int().min(0),
  signals: z.coerce.number().int().min(0),
  unread: z.coerce.number().int().min(0),
  came_back: z.coerce.number().int().min(0).default(0),
  inbox: z.coerce.number().int().min(0).default(0),
  tenders: z.coerce.number().int().min(0).default(0),
  accounts_pending_auto: z.coerce.number().int().min(0).default(0),
}).transform(({ came_back, accounts_pending_auto, ...rest }) => ({ ...rest, cameBack: came_back, accountsPendingAuto: accounts_pending_auto }));

/**
 * Queue sizes for the To do inbox and its menu badge, from nav_counts() in one
 * call: review = open answers on agencies (Agencies with changes), unread =
 * step 1 (read new pages), resolve = step 2 (match names),
 * signals = step 3 (check facts), cameBack = blocked things that came back. Zeros on any error. The app shell reloads
 * these on navigation and on NAV_COUNTS_REFRESH_EVENT.
 *
 * Wrapped in React cache(): the shell (badge + bell), the Dashboard and To do share one call per request
 * (before, nav_counts ran up to 3 times per page load).
 */
export const getNavCounts = cache(async (): Promise<NavCounts> => {
  try {
    const supabase = await createClient();
    const { data: claims } = await supabase.auth.getClaims();
    if (!claims?.claims?.sub) return ZERO;
    const { data, error } = await supabase.rpc("nav_counts");
    if (error) {
      console.error("nav_counts failed", error.message);
      return ZERO;
    }
    const parsed = countsSchema.safeParse(data);
    return parsed.success ? parsed.data : ZERO;
  } catch (err) {
    // Let Next's own signals through (request-time / prerender bailout),
    // otherwise the counts would be frozen at zero into a static shell.
    unstable_rethrow(err);
    console.error("nav_counts failed", err);
    return ZERO;
  }
});
