/**
 * Account hierarchy for "Group by parent" (S-local-19): the top-level account of
 * any account (walking `parent_account_id` up, with a guard against cycles and
 * runaway depth), and the matching accounts grouped under their top-level account.
 * Pure.
 */
export const MAX_DEPTH = 10;

export function rootOf(id: string, parentOf: ReadonlyMap<string, string | null>): string {
  let current = id;
  const seen = new Set<string>([id]);
  for (let i = 0; i < MAX_DEPTH; i++) {
    const parent = parentOf.get(current) ?? null;
    if (!parent || seen.has(parent) || !parentOf.has(parent)) return current;
    seen.add(parent);
    current = parent;
  }
  return current;
}

/** The top-level accounts to list, and which matching accounts sit under each (the root itself included when it matches). */
export function groupMatches(matchIds: readonly string[], parentOf: ReadonlyMap<string, string | null>): { rootIds: string[]; matchedByRoot: Map<string, Set<string>> } {
  const matchedByRoot = new Map<string, Set<string>>();
  for (const id of matchIds) {
    const root = rootOf(id, parentOf);
    const set = matchedByRoot.get(root) ?? new Set<string>();
    set.add(id);
    matchedByRoot.set(root, set);
  }
  return { rootIds: [...matchedByRoot.keys()], matchedByRoot };
}

/** How many accounts below a root matched (the root itself not counted). */
export function matchedUnits(root: string, matchedByRoot: ReadonlyMap<string, ReadonlySet<string>>): number {
  const set = matchedByRoot.get(root);
  if (!set) return 0;
  return set.size - (set.has(root) ? 1 : 0);
}
