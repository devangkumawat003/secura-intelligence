/**
 * One-off helper for the real seed: fetch every source page of the chosen
 * agencies with the app's own fetch + clean code (robots.txt is not obeyed,
 * owner 5 Nov 2026), and cache the cleaned text so quotes can be picked from what is really on
 * the page. Usage:
 *   NODE_OPTIONS=--conditions=react-server npx tsx scripts/seed/real/fetch-pages.ts <selected.json> <out-dir>
 */
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fetchAndCleanPage } from "@/modules/evidence/server/pages/fetch-page";

async function main() {
  const [selectedPath, outDir, onlyStatus] = process.argv.slice(2);
  if (!selectedPath || !outDir) throw new Error("usage: fetch-pages <selected.json> <out-dir>");
  const selected = JSON.parse(fs.readFileSync(selectedPath, "utf8")) as Array<{
    account: { source: string };
    people: Array<{ url: string }>;
    events: Array<{ url: string }>;
  }>;
  const urls = new Set<string>();
  const add = (s: string) => {
    for (const part of s.split(/\s*[|;]\s*|\s+/)) if (/^https?:\/\//.test(part)) urls.add(part.replace(/[),.]+$/, ""));
  };
  for (const s of selected) {
    add(s.account.source);
    for (const p of s.people) add(p.url);
    for (const e of s.events) add(e.url);
  }
  fs.mkdirSync(outDir, { recursive: true });
  const indexPath = path.join(outDir, "index.json");
  const index: Record<string, { status: string; [k: string]: unknown }> = fs.existsSync(indexPath) ? JSON.parse(fs.readFileSync(indexPath, "utf8")) : {};
  for (const url of urls) {
    if (onlyStatus && index[url]?.status !== onlyStatus) continue;
    // NFR-6: never collect from LinkedIn.
    if (/(^|\.)linkedin\.com$/i.test(new URL(url).hostname)) {
      index[url] = { status: "skipped_linkedin" };
      continue;
    }
    const key = createHash("sha1").update(url).digest("hex").slice(0, 12);
    try {
      const page = await fetchAndCleanPage(url);
      fs.writeFileSync(path.join(outDir, `${key}.txt`), page.text);
      index[url] = { status: "ok", key, finalUrl: page.url, title: page.title, publisher: page.publisher, publishDate: page.publishDate, language: page.language, chars: page.text.length };
      console.log("OK    ", page.text.length, url);
    } catch (err) {
      index[url] = { status: "error", message: err instanceof Error ? err.message : String(err) };
      console.log("FAIL  ", url, err instanceof Error ? err.message : err);
    }
    await new Promise((r) => setTimeout(r, 2000));
  }
  fs.writeFileSync(indexPath, JSON.stringify(index, null, 1));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
