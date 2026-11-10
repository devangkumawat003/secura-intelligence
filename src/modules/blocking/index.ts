// Client-safe entry of the blocking module (owner decision 6, S-local-8):
// the Block / Never button, its types and the pure key rules.
export { BlockButton, BlockChip } from "./ui/block-button";
// Server Actions ("use server"): client components get references only, so
// these are safe to import from client code (e.g. the Match names card).
export { blockAction, unblockAction } from "./server/actions";
export { targetLabel, type ActiveBlock, type BlockTarget } from "./rules/target";
export { blockDomain, blockNorm, unaccent, websiteMatches } from "./rules/normalise";
export {
  BLOCK_REASONS,
  BLOCK_STRENGTHS,
  BLOCK_TARGET_KINDS,
  blockedByLine,
  formatDay as formatBlockDay,
  type BlockReason,
  type BlockStrength,
  type BlockTargetKind,
} from "./rules/vocab";
