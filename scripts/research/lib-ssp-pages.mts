/**
 * Pages for the SSP loaders (load-ssp-accounts.mts, load-ssp-profiles.mts): one read per address and way, a polite
 * pace (about 1 request a second), and two ways in order:
 *   plain  — the evidence module's save path (saveWebSource; in a dry run fetchAndCleanPage, nothing saved);
 *   render — Firecrawl (the radar's fallback for JavaScript pages and bot walls), then saveRenderedWebSource.
 * The caller asks for `render` only when the plain page fails or lacks the words it needs. A rendered page shorter
 * than 200 characters counts as a failure. Note: the shared scrapePage does not yet expose Firecrawl's statusCode
 * (its fix is with the owner), so an error page rendered with text is caught only by the quote check that follows.
 */
type Got = { itemId: string | null; text: string } | { error: string };

export function pageReader(opts: { write: boolean; db: unknown }) {
  const cache = new Map<string, Got>();
  const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
  const mods = (async () => ({
    saveWebSource: (await import("@/modules/evidence/server")).saveWebSource,
    fetchAndCleanPage: (await import("@/modules/evidence/server/pages/fetch-page")).fetchAndCleanPage,
    saveRenderedWebSource: (await import("@/modules/evidence/server/pages/save-web")).saveRenderedWebSource,
    ...(await import("@/modules/collectors/server/firecrawl")),
  }))();

  type Q = { from: (t: string) => { select: (c: string) => { ilike: (col: string, v: string) => { order: (c: string, o: { ascending: boolean }) => { limit: (n: number) => Promise<{ data: Array<{ id: string; snapshot_path: string | null }> | null; error: { message: string } | null }> } } } } };
  /**
   * A page already saved (the newest copy of that address; a TED notice by its number, saved from TED's own API by
   * ted-save.mts because the notice page answers a bot check). Its saved text is reused, nothing is fetched.
   */
  async function known(url: string): Promise<Got | null> {
    const ted = /ted\.europa\.eu\/.*detail\/(\d+-\d{4})/.exec(url)?.[1];
    const q = opts.db as unknown as Q;
    const { data, error } = await q.from("source_item").select("id, snapshot_path").ilike("url", ted ? `%detail/${ted}%` : url).order("created_at", { ascending: false }).limit(1);
    if (error) throw new Error(`source_item lookup: ${error.message}`);
    const row = data?.[0];
    if (!row) return null;
    const { readSnapshot } = await import("@/modules/extraction/server/db");
    const text = await readSnapshot(opts.db as never, row.snapshot_path);
    return text ? { itemId: row.id, text } : null;
  }

  async function read(url: string, own: boolean, way: "plain" | "render" | "known"): Promise<Got> {
    const key = `${way}:${url}`;
    const hit = cache.get(key);
    if (hit) return hit;
    if (way === "known") {
      const k = await known(url).catch((err: unknown) => ({ error: err instanceof Error ? err.message : String(err) }));
      const got = k ?? { error: "not saved yet" };
      cache.set(key, got);
      return got;
    }
    await sleep(700);
    const m = await mods;
    let got: Got;
    try {
      if (way === "plain") {
        if (opts.write) {
          const saved = await m.saveWebSource({ url, tier: own ? "primary" : "strong", isPrimaryPublisher: own });
          got = saved.ok ? { itemId: saved.itemId, text: saved.text } : { error: saved.message };
        } else got = { itemId: null, text: (await m.fetchAndCleanPage(url)).text };
      } else {
        const fc = m.firecrawlConfig();
        if (!fc) got = { error: "Firecrawl is not set up" };
        else {
          // Firecrawl's per-minute limit is shared with the radar: on "429 too many requests" wait and try once more.
          const page = await m.scrapePage(fc, url).catch(async (err: unknown) => {
            if (!String(err instanceof Error ? err.message : err).includes("429")) throw err;
            await sleep(30_000);
            return m.scrapePage(fc, url);
          });
          if (page.text.trim().length < 200) got = { error: "Firecrawl returned too little text" };
          else if (!opts.write) got = { itemId: null, text: page.text };
          else {
            const saved = await m.saveRenderedWebSource({
              db: opts.db as never,
              url: page.url,
              title: page.title ?? url,
              publisher: null,
              publishDate: page.publishedAt ? page.publishedAt.slice(0, 10) : null,
              language: page.language,
              text: page.text,
              tier: own ? "primary" : "strong",
              isPrimaryPublisher: own,
            });
            got = saved.ok ? { itemId: saved.itemId, text: saved.text } : { error: saved.message };
          }
        }
      }
    } catch (err) {
      got = { error: err instanceof Error ? err.message.slice(0, 160) : String(err) };
    }
    cache.set(key, got);
    return got;
  }

  /** The first way (plain, then render) whose text passes `ok`; else the last error or "not on the page". */
  async function find<T>(url: string, own: boolean, ok: (text: string) => T | null): Promise<{ page: { itemId: string | null; text: string }; found: T } | { error: string }> {
    let last = "";
    for (const way of ["known", "plain", "render"] as const) {
      const got = await read(url, own, way);
      if ("error" in got) {
        last = `${way}: ${got.error}`;
        continue;
      }
      const found = ok(got.text);
      if (found) return { page: got, found };
      last = `${way}: the words are not on the page`;
    }
    return { error: last };
  }
  return { find };
}
