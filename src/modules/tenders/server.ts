// Server-only public entry of the tenders module (P9c, owner decision 13):
// reads and page panels. Client code imports `@/modules/tenders`.
import "server-only";

export { getAccountTenders, getTendersPage, parseTenderFilters, summarizeTenders } from "./server/queries";
export { AccountTendersPanel, TendersPanel, TendersTabsBar } from "./server/panels";
export { loadNoticesWith, type NoticeSubject } from "./server/notices";
export type * from "./server/types";
