import { QuoteBlock, Small, TextLink } from "@/shared/kit";
import { QuoteTranslate } from "@/shared/ui/english";
import { EVENT_REVIEW_WORDS as W } from "@/shared/ui/words-v8-events";

/** S-local-63: the words on the saved page that show this event row, with a link to the page. */
export function EventRowProof({ sourceItemId, words }: { sourceItemId: string | null; words: string | null }) {
  if (!sourceItemId || !words) return <Small>{W.noWords}</Small>;
  return (
    <>
      <QuoteBlock quote={words} source={<TextLink href={`/pages/${sourceItemId}`}>{W.source}</TextLink>} />
      <QuoteTranslate text={words} />
    </>
  );
}

/** The "Pending review" marker on a listed event row. */
export function PendingReviewMark() {
  return <Small>{W.pendingReview}</Small>;
}
