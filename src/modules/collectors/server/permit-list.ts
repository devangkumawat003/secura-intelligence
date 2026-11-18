import "server-only";
import type { OperatorClasses } from "@/modules/waivers";
import { hasNextResultPage, parseCsv, parseHtmlTable, parseLabelBlocks, permitRowVerdict, type PermitListConfig, type PermitPage, type PermitRow } from "../rules/permit-list";
import { sleep, type Db } from "./db";
import { IndexError } from "./google-news";
import { fetchSourceText } from "./source-fetch";

/**
 * The `list_page` connector (rules/permit-list.ts): reads a regulator's operator list in the format its config names,
 * keeps public-safety operators and rows naming a dock, and hands back one page per kept row. Pace: one request a
 * second to the site; Firecrawl calls go through its own limiter.
 */
const GAP_MS = 1_000;

export type PermitListResult = { pages: PermitPage[]; scanned: number; kept: { publicSafety: number; dock: number }; skipped: number; unreadable: number; costUsd: number };

export async function permitListSearch(db: Db, sourceUrl: string, cfg: PermitListConfig, ctx: { classes: OperatorClasses; country: string | null }): Promise<PermitListResult> {
  const out: PermitListResult = { pages: [], scanned: 0, kept: { publicSafety: 0, dock: 0 }, skipped: 0, unreadable: 0, costUsd: 0 };
  const rows: PermitRow[] = [];
  const read = async (url: string, format: "rawHtml" | "markdown") => {
    const r = await fetchSourceText(db, url, { format, encoding: cfg.encoding, timeoutMs: 90_000, via: cfg.fetch });
    out.costUsd += r.costUsd;
    return r.text;
  };
  if (cfg.format === "html_table") {
    const parsed = parseHtmlTable(await read(sourceUrl, "rawHtml"), cfg.headerCleanPattern);
    rows.push(...parsed.rows);
    out.unreadable += parsed.unreadable;
  } else if (cfg.format === "csv") {
    let csvUrl = sourceUrl;
    if (cfg.csvLinkPattern) {
      const page = await read(sourceUrl, "rawHtml");
      const m = new RegExp(cfg.csvLinkPattern, "i").exec(page);
      if (!m) throw new IndexError(0, `${cfg.publisher}: the data page no longer links a file matching the expected address; check the adapter`);
      csvUrl = new URL(m[1] ?? m[0], sourceUrl).toString();
      await sleep(GAP_MS);
    }
    const parsed = parseCsv(await read(csvUrl, "rawHtml"), cfg.delimiter, cfg.headerCleanPattern);
    rows.push(...parsed.rows);
    out.unreadable += parsed.unreadable;
  } else {
    if (!cfg.searchParam || cfg.searchWords.length === 0) throw new IndexError(0, `${cfg.publisher}: this list needs "searchParam" and "searchWords" in its settings`);
    for (const word of cfg.searchWords) {
      for (let page = 0; page < cfg.maxPagesPerSearch; page++) {
        const u = new URL(sourceUrl);
        u.searchParams.set(cfg.searchParam, word);
        if (page > 0) u.searchParams.set(cfg.pageParam, String(page));
        const md = await read(u.toString(), "markdown");
        const parsed = parseLabelBlocks(md, cfg.blockStart, cfg.labels);
        rows.push(...parsed.rows);
        out.unreadable += parsed.unreadable;
        if (!hasNextResultPage(md)) break;
        if (cfg.fetch === "direct") await sleep(GAP_MS);
      }
    }
  }
  const seen = new Set<string>();
  for (const row of rows) {
    out.scanned += 1;
    const v = permitRowVerdict(row, cfg, { classes: ctx.classes, country: ctx.country, sourceUrl });
    if (!v.keep) {
      if (v.why === "unreadable") out.unreadable += 1;
      else if (v.why === "skipped") out.skipped += 1;
      continue;
    }
    // The same holder can come back from two searches ("police", "fire"): one page each.
    if (seen.has(v.page.url)) continue;
    seen.add(v.page.url);
    if (v.why === "dock") out.kept.dock += 1;
    else out.kept.publicSafety += 1;
    out.pages.push(v.page);
  }
  return out;
}
