/**
 * FR-SRC-6 + G.4 "origins always point to the root original":
 * - A source item that copies, translates or summarises another links to the
 *   ROOT original through `origin_item_id`, with its `derivation`.
 * - Origin of an item = coalesce(origin_item_id, id) (9.1). A copy of a copy
 *   points to the root, never to the middle copy.
 * Mirrored in SQL by the trigger on `source_item` (P3, parity-tested).
 */

export const DERIVATIONS = ["copy", "translation", "summary"] as const;
export type Derivation = (typeof DERIVATIONS)[number];

export type OriginLinkInput = {
  /** The item that copies, translates or summarises. */
  itemId: string;
  /** The item it would link to. */
  target: { id: string; originItemId: string | null };
  derivation: Derivation | null | undefined;
};

export type OriginLinkError = "self_link" | "target_not_root" | "missing_derivation";

export type OriginLinkResult = { ok: true } | { ok: false; code: OriginLinkError; message: string };

/** coalesce(origin_item_id, id): the root original, or the item itself. */
export const originOf = (item: { id: string; originItemId: string | null }) => item.originItemId ?? item.id;

/**
 * Follows origin links to the root. Stored data always has one hop (the
 * trigger enforces it); this also resolves a chain, e.g. when proposing a
 * link to an item that is itself a copy. Throws on an unknown id or a cycle.
 */
export function rootOrigin(
  itemId: string,
  lookup: (id: string) => { originItemId: string | null } | undefined,
): string {
  const seen = new Set<string>();
  let current = itemId;
  for (;;) {
    if (seen.has(current)) {
      throw new Error(`Origin cycle: ${[...seen, current].join(" → ")}`);
    }
    seen.add(current);
    const item = lookup(current);
    if (!item) throw new Error(`Unknown source item in origin chain: ${current}`);
    if (item.originItemId === null) return current;
    current = item.originItemId;
  }
}

/** Checks a proposed origin link before it is written (same check as the G.4 trigger). */
export function validateOriginLink({ itemId, target, derivation }: OriginLinkInput): OriginLinkResult {
  if (itemId === target.id) {
    return { ok: false, code: "self_link", message: "A source item cannot be its own origin." };
  }
  if (!derivation || !(DERIVATIONS as readonly string[]).includes(derivation)) {
    return {
      ok: false,
      code: "missing_derivation",
      message: `An origin link needs a derivation: ${DERIVATIONS.join(", ")}.`,
    };
  }
  if (target.originItemId !== null) {
    return {
      ok: false,
      code: "target_not_root",
      message: `Link to the root original (${target.originItemId}), not to a copy of it.`,
    };
  }
  return { ok: true };
}
