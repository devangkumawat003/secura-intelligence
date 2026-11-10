/**
 * Tool outputs go back into the model's context: lists are cut to the first
 * rows, long text to a few hundred characters, deep objects flattened, and the
 * whole thing capped (owner case 12: "long answers with many links"). Pure.
 */
export type CompactOptions = { maxRows?: number; maxString?: number; maxDepth?: number; maxChars?: number };

export function compact(value: unknown, opts: CompactOptions = {}): unknown {
  const { maxRows = 20, maxString = 400, maxDepth = 5 } = opts;
  const walk = (v: unknown, depth: number): unknown => {
    if (v === null || v === undefined) return v ?? null;
    if (typeof v === "string") return v.length > maxString ? `${v.slice(0, maxString - 1)}…` : v;
    if (typeof v === "number" || typeof v === "boolean") return v;
    if (depth >= maxDepth) return Array.isArray(v) ? `[${v.length} items]` : "{…}";
    if (Array.isArray(v)) {
      const head = v.slice(0, maxRows).map((x) => walk(x, depth + 1));
      return v.length > maxRows ? [...head, `… ${v.length - maxRows} more`] : head;
    }
    if (typeof v === "object") {
      const out: Record<string, unknown> = {};
      for (const [k, x] of Object.entries(v as Record<string, unknown>)) {
        if (x === null || x === undefined || x === "" || (Array.isArray(x) && x.length === 0)) continue;
        if (typeof x === "function") continue;
        out[k] = walk(x, depth + 1);
      }
      return out;
    }
    return String(v);
  };
  return walk(value, 0);
}

/** The compacted value as JSON text, never longer than `maxChars`. */
export function compactJson(value: unknown, opts: CompactOptions = {}): string {
  const maxChars = opts.maxChars ?? 8000;
  let rows = opts.maxRows ?? 20;
  let text = JSON.stringify(compact(value, { ...opts, maxRows: rows }));
  while (text.length > maxChars && rows > 3) {
    rows = Math.floor(rows / 2);
    text = JSON.stringify(compact(value, { ...opts, maxRows: rows, maxString: Math.min(opts.maxString ?? 400, 200) }));
  }
  return text.length > maxChars ? `${text.slice(0, maxChars - 1)}…` : text;
}
