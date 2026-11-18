import "server-only";
import { z } from "zod";
import { readSnapshot, type Db } from "./db";

/**
 * The kept images and video frames of one page (S-local-53): `source_item` rows with capture_kind `image` and
 * `parent_item_id` = the page, each with its saved description. The reader (v5+) lists them under IMAGES ON THIS PAGE.
 *
 * `parent_item_id` is not in the generated types until S-local-53 is applied: this query uses the one narrow
 * untyped cast below and parses the rows with Zod. Before the migration the query fails and the page simply has no
 * images. (Not imported from `@/modules/evidence/server`: the reader is reachable from the evidence page view
 * through the Read with AI button, and that import would close a module cycle.)
 */
export type PageImage = { id: string; url: string; text: string };

const row = z.object({ id: z.uuid(), url: z.string(), snapshot_path: z.string().nullable() });

export const MAX_READER_IMAGES = 12;

export async function loadPageImages(db: Db, pageItemId: string, limit = MAX_READER_IMAGES): Promise<PageImage[]> {
  try {
    const { data, error } = await db
      .from("source_item")
      .select("id, url, snapshot_path")
      .eq("parent_item_id", pageItemId)
      .eq("capture_kind", "image")
      .order("fetched_at", { ascending: true })
      .limit(limit);
    if (error || !data) return [];
    const rows = z.array(row).parse(data);
    const out: PageImage[] = [];
    const seen = new Set<string>();
    for (const r of rows) {
      if (seen.has(r.url)) continue; // one address, one image (the reader cites by address)
      const text = await readSnapshot(db, r.snapshot_path);
      if (!text) continue;
      seen.add(r.url);
      out.push({ id: r.id, url: r.url, text });
    }
    return out;
  } catch {
    return [];
  }
}
