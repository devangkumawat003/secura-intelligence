import "server-only";
// Server entry of the blocking module (owner decision 6, S-local-8): queries,
// actions and page panels. Client-safe parts live in ./index.ts.
export { getActiveBlock, getBlockById, listBlocks, listCameBack, parseBlockListParams } from "./server/queries";
export { blockAction, decideCameBackAction, getActiveBlockAction, unblockAction, type BlockInput } from "./server/actions";
export { BlockedPagePanel, BlockedPageSkeleton, CameBackSection } from "./server/panels";
export type { BlockActionResult, BlockDoneResult, BlockListParams, BlockListResult, BlockRow, CameBackCard } from "./server/types";
