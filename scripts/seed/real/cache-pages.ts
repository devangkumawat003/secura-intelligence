/**
 * Re-seed helper (P6d 1.6): fetch every page the real seed uses with the
 * app's own fetch + clean code and cache the cleaned text, so facts and date
 * words are picked from what is really on the page (a full read, never from
 * memory). Usage:
 *   NODE_OPTIONS=--conditions=react-server npx tsx scripts/seed/real/cache-pages.ts <out-dir> [url ...]
 * With no urls, every page in real-data.ts is fetched. Writes <out-dir>/index.json
 * (url → file, status, title) and one .txt per page.
 */
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fetchAndCleanPage } from "@/modules/evidence/server/pages/fetch-page";
import { AGENCIES } from "./real-data";

async function main() {
  const [outDir, ...only] = process.argv.slice(2);
  if (!outDir) throw new Error("usage: cache-pages <out-dir> [url ...]");
  fs.mkdirSync(outDir, { recursive: true });
  const urls = new Set<string>(only);
  if (urls.size === 0) {
    for (const ag of AGENCIES) {
      for (const p of [...ag.pages, ...ag.unreadPages]) urls.add(p.url);
      for (const person of ag.people) urls.add(person.namePage);
      for (const a of ag.answers) urls.add(a.url);
    }
  }
  const indexPath = path.join(outDir, "index.json");
  const index: Record<string, { status: string; file?: string; title?: string | null; chars?: number; error?: string }> = fs.existsSync(indexPath)
    ? JSON.parse(fs.readFileSync(indexPath, "utf8"))
    : {};
  for (const url of urls) {
    if (index[url]?.status === "ok") continue;
    const key = createHash("sha1").update(url).digest("hex").slice(0, 12);
    try {
      const page = await fetchAndCleanPage(url);
      const file = `${key}.txt`;
      fs.writeFileSync(path.join(outDir, file), `URL: ${url}\nTITLE: ${page.title ?? ""}\n\n${page.text}`);
      index[url] = { status: "ok", file, title: page.title ?? null, chars: page.text.length };
      console.log("OK  ", page.text.length, url);
    } catch (err) {
      index[url] = { status: "error", error: err instanceof Error ? err.message : String(err) };
      console.log("FAIL", url, index[url].error);
    }
    fs.writeFileSync(indexPath, JSON.stringify(index, null, 1));
  }
}

main().catch((err: unknown) => {
  console.error(err);
  process.exit(1);
});
