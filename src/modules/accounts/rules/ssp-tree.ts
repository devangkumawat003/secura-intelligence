/**
 * SSP account hierarchy for the Accounts › SSP table (owner decision 31, S-local-112): each group with its child
 * accounts underneath, the way the SSP dossier's index shows them. Pure, no I/O.
 */

export type TreeRow = { id: string; parentId: string | null; name: string };
export type TreeNode<T extends TreeRow> = { row: T; children: TreeNode<T>[] };
export type FlatChild<T extends TreeRow> = { row: T; depth: number };

const byName = <T extends TreeRow>(a: TreeNode<T>, b: TreeNode<T>) => a.row.name.localeCompare(b.row.name);

/**
 * Builds the tree. A row whose parent is not in the list is a top-level row; a cycle (A under B under A) is cut at
 * the first row met again, so every row appears exactly once.
 */
export function buildTree<T extends TreeRow>(rows: T[]): TreeNode<T>[] {
  const byId = new Map(rows.map((r) => [r.id, r]));
  const kids = new Map<string, T[]>();
  for (const r of rows) {
    if (r.parentId && r.parentId !== r.id && byId.has(r.parentId)) kids.set(r.parentId, [...(kids.get(r.parentId) ?? []), r]);
  }
  const placed = new Set<string>();
  const node = (r: T, seen: Set<string>): TreeNode<T> => {
    placed.add(r.id);
    const next = new Set(seen).add(r.id);
    const children = (kids.get(r.id) ?? []).filter((c) => !next.has(c.id) && !placed.has(c.id)).map((c) => node(c, next));
    return { row: r, children: children.sort(byName) };
  };
  const roots = rows.filter((r) => !r.parentId || r.parentId === r.id || !byId.has(r.parentId)).map((r) => node(r, new Set()));
  // Rows only reachable through a cycle become top-level rows.
  for (const r of rows) if (!placed.has(r.id)) roots.push(node(r, new Set()));
  return roots.sort((a, b) => (b.children.length ? 1 : 0) - (a.children.length ? 1 : 0) || byName(a, b));
}

/**
 * Keeps a node when it matches or any node below it matches. Under a matching node every child stays; under a
 * node kept only for its descendants, only the matching branches stay.
 */
export function filterTree<T extends TreeRow>(nodes: TreeNode<T>[], match: (row: T) => boolean): TreeNode<T>[] {
  const out: TreeNode<T>[] = [];
  for (const n of nodes) {
    if (match(n.row)) out.push(n);
    else {
      const children = filterTree(n.children, match);
      if (children.length) out.push({ row: n.row, children });
    }
  }
  return out;
}

/** Every node below `node`, in order, with its depth (1 = direct child). */
export function descendants<T extends TreeRow>(node: TreeNode<T>): FlatChild<T>[] {
  const out: FlatChild<T>[] = [];
  const walk = (n: TreeNode<T>, depth: number) => {
    for (const c of n.children) {
      out.push({ row: c.row, depth });
      walk(c, depth + 1);
    }
  };
  walk(node, 1);
  return out;
}

/** Number of nodes in the tree, children included. */
export function countNodes<T extends TreeRow>(nodes: TreeNode<T>[]): number {
  return nodes.reduce((n, x) => n + 1 + countNodes(x.children), 0);
}
