/**
 * To do inbox section owned by the claims module (P5b). Server Component:
 * render inside <Suspense>. `limit` = cards to show.
 */
import { listFactsToCheck } from "../../server/read/signals";
import { CheckFactsCards } from "../signals/check-facts-cards";

export type CheckFactsSectionProps = { limit: number };

/** ③ Check facts: facts with no owner or not yet checked, oldest first. */
export async function CheckFactsSection({ limit }: CheckFactsSectionProps) {
  const { rows, total } = await listFactsToCheck(limit);
  return (
    <CheckFactsCards
      total={total}
      cards={rows.map((r) => ({
        id: r.claimId,
        sentence: r.sentence,
        when: r.when,
        proofLine: r.proofLine,
        confidence: r.confidence,
        isManual: r.isManual,
        disputed: r.disputed,
      }))}
    />
  );
}
