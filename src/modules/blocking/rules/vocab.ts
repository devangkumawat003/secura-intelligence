/**
 * Closed vocabularies of the blocking module (match the CHECKs in
 * 20261030140000_p6b_scuba_blocking.sql) and small pure helpers for the
 * screen. Words come from `@/shared/ui/words.ts`. Client-safe.
 */
import { BLOCK_REASON_WORDS, BLOCK_STRENGTH_WORDS, BLOCK_TARGET_WORDS } from "@/shared/ui/words";

export const BLOCK_TARGET_KINDS = ["person", "account", "name_spelling", "website"] as const;
export type BlockTargetKind = (typeof BLOCK_TARGET_KINDS)[number];

export const BLOCK_STRENGTHS = ["block", "never"] as const;
export type BlockStrength = (typeof BLOCK_STRENGTHS)[number];

export const BLOCK_REASONS = ["wrong_entity", "not_relevant", "duplicate", "competitor", "removed_from_agency", "other"] as const;
export type BlockReason = (typeof BLOCK_REASONS)[number];

export const NAME_ENTITY_KINDS = ["account", "person", "event"] as const;
export type NameEntityKind = (typeof NAME_ENTITY_KINDS)[number];

export const CAME_BACK_DECISIONS = ["kept_blocked", "let_through"] as const;
export type CameBackDecision = (typeof CAME_BACK_DECISIONS)[number];

/** Blocked list page size (Dock Radar operating table). */
export const BLOCKED_PAGE_SIZE = 100;

export const targetWord = (kind: BlockTargetKind): string => BLOCK_TARGET_WORDS[kind];
export const strengthLabel = (strength: BlockStrength): string => BLOCK_STRENGTH_WORDS[strength].label;
export const reasonWord = (reason: string): string =>
  (BLOCK_REASON_WORDS as Record<string, string>)[reason] ?? BLOCK_REASON_WORDS.other;

/** "30 Oct 2026" (UTC), or null. */
export function formatDay(iso: string | null | undefined): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}

/** Where a blocked thing lives in the app, when it has a page. */
export function blockTargetHref(row: { targetKind: BlockTargetKind; personId: string | null; accountId: string | null }): string | null {
  if (row.targetKind === "person" && row.personId) return `/people/${row.personId}`;
  if (row.targetKind === "account" && row.accountId) return `/accounts/${row.accountId}`;
  return null;
}

/** "blocked by Rohan on 30 Oct 2026: Competitor" (parts left out when unknown). */
export function blockedByLine(b: { blockedByName: string | null; blockedAt: string | null; reason?: string | null }): string {
  const day = formatDay(b.blockedAt);
  return [
    "blocked",
    b.blockedByName ? `by ${b.blockedByName}` : null,
    day ? `on ${day}` : null,
  ]
    .filter(Boolean)
    .join(" ")
    .concat(b.reason ? `: ${reasonWord(b.reason)}` : "");
}

/** Done words for a Came back card about a website (a page, not a name). */
export const WEBSITE_LET_THROUGH = "Let through this once. The page stays saved.";
