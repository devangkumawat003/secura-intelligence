/**
 * To do inbox sections owned by the evidence module (P5b). Server Components:
 * render inside <Suspense>. `limit` = cards to show (5 on /todo, more on
 * "Show all"). The To do page draws the heading and its counter; these
 * render only the cards and their own empty state.
 */
import { listUnreadPages } from "../../server/pages/queries";
import { listMatchCards } from "../../server/resolve/queries";
import { ReadPagesCards } from "../pages/read-pages-cards";
import { MatchCards } from "../resolve/match-cards";
export { MatchCards } from "../resolve/match-cards";

export type TodoSectionProps = { limit: number };

const clamp = (limit: number) => Math.min(Math.max(1, Math.floor(limit)), 50);

/** ① Read new pages: unread saved pages, oldest first. */
export async function ReadPagesSection({ limit }: TodoSectionProps) {
  const { rows } = await listUnreadPages(1, { oldestFirst: true, pageSize: clamp(limit) });
  return <ReadPagesCards rows={rows} />;
}

/** ② Match names: names waiting for a match decision, oldest first. */
export async function MatchNamesSection({ limit }: TodoSectionProps) {
  const { cards } = await listMatchCards(clamp(limit));
  return <MatchCards cards={cards} />;
}

// ---------------------------------------------------------------------------
// Account-first To do (P6d): data + cards. The To do page draws the heading
// with the count, so these come as a data read and a client card list.
// ---------------------------------------------------------------------------
export { listNewAgencyCards, listUnassignedPages, type NewAgencyCard, type UnassignedPageRow } from "./queries";
export { UnassignedPagesCards } from "./unassigned-pages-cards";
