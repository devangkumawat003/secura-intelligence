// Plain types shared by the blocking queries, actions and views (no imports
// of server code, so client views can use them).
import type { BlockReason, BlockStrength, BlockTargetKind, NameEntityKind } from "../rules/vocab";

/** One row of the Blocked page. */
export type BlockRow = {
  id: string;
  targetKind: BlockTargetKind;
  strength: BlockStrength;
  label: string;
  entityKind: NameEntityKind | null;
  personId: string | null;
  accountId: string | null;
  reason: BlockReason;
  note: string | null;
  blockedByName: string | null;
  blockedAt: string;
  undoneByName: string | null;
  undoneAt: string | null;
  hitCount: number;
  lastHitAt: string | null;
};

export type BlockListParams = {
  kind: BlockTargetKind | null;
  strength: BlockStrength | null;
  showUndone: boolean;
  q: string;
  page: number;
};

export type BlockListResult = {
  rows: BlockRow[];
  total: number;
  page: number;
  pageSize: number;
  isFiltered: boolean;
};

/** One waiting card in To do › Came back. */
export type CameBackCard = {
  hitId: string;
  blockId: string;
  rawText: string;
  targetKind: BlockTargetKind;
  strength: BlockStrength;
  label: string;
  reason: string;
  note: string | null;
  blockedByName: string | null;
  blockedAt: string | null;
  itemId: string | null;
  itemTitle: string | null;
  itemUrl: string | null;
  mentionId: string | null;
  cameBackAt: string | null;
};

export type BlockActionResult = { ok: true; blockId: string; message: string } | { ok: false; message: string };
export type BlockDoneResult = { ok: true; message: string } | { ok: false; message: string };
