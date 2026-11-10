// Public entry of the tenders module (P9c, owner decision 13): client-safe
// rules and vocab. Server code imports `@/modules/tenders/server`.
export * from "./rules/vocab";
export { BOARD_COLUMNS, dayDiff, daysLeft, laneOf, sortForColumn } from "./rules/lane";
export { findDockWords, isDjiDock } from "./rules/dock-words";
export { tenderInsights, type InsightRow, type SupplierWins, type TenderInsights } from "./rules/insights";
export { groupKey, groupNotices, type Groupable } from "./rules/group";
export { compactMoney, defaultMobileLane } from "./rules/format";
