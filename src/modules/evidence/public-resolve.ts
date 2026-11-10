// Public exports for matching names (P4, shown in To do › Match names since P5b). Owned by the resolve work stream.
export { listMatchCards, listResolveQueue, parseResolveParams } from "./server/resolve/queries";
export { parseMentionContext, splitEventYear } from "./server/resolve/context";
export {
  MENTION_KINDS,
  QUEUE_STATUSES,
  SUGGEST_MIN,
  STRONG_MATCH,
  type Candidate,
  type MatchCard,
  type MatchCardsResult,
  type MentionKind,
  type PersonOption,
  type QueueGroup,
  type QueueMention,
  type QueueStatus,
  type ResolveActionResult,
  type ResolveQueueParams,
  type ResolveQueueResult,
} from "./server/resolve/types";
// Inbox › Match review (P10c): the strip with bulk Add; its data type for the todo module's query.
export { MatchReviewStrip, type PendingName } from "./ui/todo/match-review-strip";
export { createAccountsFromPendingNamesAction, dismissPendingNameAction, linkMentionAction, linkPendingNameAction, createPersonAction, searchPeopleAction, type BulkCreateResult, type LinkNameResult } from "./server/resolve/actions";
