/** What can be blocked (owner decision 6) and the active block on it. Client-safe. */
import { blockDomain } from "./normalise";
import type { BlockStrength } from "./vocab";

export type BlockTarget =
  | { kind: "person"; personId: string; label: string }
  | { kind: "account"; accountId: string; label: string }
  /** `country`: the spelling is blocked only in that country (the same name is another agency elsewhere). */
  | { kind: "name_spelling"; entityKind: "account" | "person" | "event"; text: string; country?: string | null }
  | { kind: "website"; url: string };

/**
 * The active block on a thing, or null when it is not blocked. The extra
 * fields are optional so callers that only know id + strength still fit.
 */
export type ActiveBlock = {
  blockId: string;
  strength: BlockStrength;
  reason?: string | null;
  blockedByName?: string | null;
  blockedAt?: string | null;
} | null;

/** The words used for the thing on screen ("GRT Drones Ltd", "grt.pt"). */
export function targetLabel(target: BlockTarget): string {
  switch (target.kind) {
    case "person":
    case "account":
      return target.label;
    case "name_spelling":
      return target.text.trim();
    case "website":
      return blockDomain(target.url) ?? target.url;
  }
}
