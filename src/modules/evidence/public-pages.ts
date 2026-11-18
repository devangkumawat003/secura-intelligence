// Public exports for saved pages and names on them (P4, simplified in P5b). Owned by the pages work stream.
// Names must not clash with public-resolve.ts (both are `export *`-ed by index.ts):
// MENTION_KINDS / MentionKind come from the resolve barrel.
export { listUnreadPages, listSavedPages, getSavedPage, getSnapshotText, getPageMentions, UNREAD_PAGE_SIZE } from "./server/pages/queries";
// Marking a name on a saved page, for other modules that load pages (the research import, P9a).
export { addMention } from "./server/pages/actions";
// The two web save paths, for feeds (P9b): the same fetch, checks and RPC as a pasted URL (FR-SRC-10).
export { saveWebSource, saveRenderedWebSource, type SaveWebSourceResult } from "./server/pages/save-web";
// The same fetch and clean, without saving: the Wayback fallback reads an archived copy with it (owner decision 16).
export { fetchAndCleanPage, type CleanedPage } from "./server/pages/fetch-page";
export { listHiddenPages } from "./server/pages/queries";
export type { AddMentionInput } from "./server/pages/actions";
export type {
  MentionResolution,
  MentionView,
  PageDerivation,
  PageRef,
  PageTier,
  SavedPage,
  SavedPageRow,
  SavedPagesResult,
  UnreadPageRow,
  PageCollectedInfo,
  HiddenPageRow,
  UnreadPagesResult,
} from "./server/pages/types";
export { SavedPagePanel, SavedPagesPanel } from "./ui/pages/panels";
export { PasteUrlCard } from "./ui/pages/paste-url-card";
export { SavedPagesHeader } from "./ui/pages/saved-pages-list";
export { SavedPageNotFound, SavedPageSkeleton, SavedPagesSkeleton } from "./ui/pages/skeletons";
export {
  listNewAgencyCards,
  listUnassignedPages,
  MatchCards,
  MatchNamesSection,
  ReadPagesSection,
  UnassignedPagesCards,
  type NewAgencyCard,
  type TodoSectionProps,
  type UnassignedPageRow,
} from "./ui/todo/sections";
export { getPageAi, getPageTranslation, type PageAi, type PageSuggestion, type PageTranslation } from "./server/pages/suggestions";
export { AddPageKit } from "./ui/pages/add-page-kit"; // V7-7 /add-page
