/**
 * Read-only: print the saved text of pages by id (full uuid or an 8-character prefix), with url, title and publish date,
 * so a researcher quotes names and roles from the exact text the app's quote check will use. Writes nothing.
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/page-text.mts <id> [id…] [--out dir]
 * With --out, each page goes to <dir>/<id>.txt instead of stdout.
 */
import fs from "node:fs";
import path from "node:path";
import { jobDb } from "@/modules/collectors/server/db";

const args = process.argv.slice(2);
const outIdx = args.indexOf("--out");
const outDir = outIdx >= 0 ? args[outIdx + 1] : undefined;
const ids = args.filter((_, i) => outIdx < 0 || (i !== outIdx && i !== outIdx + 1));
const db = jobDb();
const { readSnapshot } = await import("@/modules/extraction/server");

async function resolve(prefix: string): Promise<string | null> {
  if (prefix.length === 36) return prefix;
  const lo = `${prefix}${"0".repeat(8 - prefix.length)}-0000-0000-0000-000000000000`;
  const hi = `${prefix}${"f".repeat(8 - prefix.length)}-ffff-ffff-ffff-ffffffffffff`;
  const { data } = await db.from("source_item").select("id").gte("id", lo).lte("id", hi).limit(2);
  return data?.length === 1 && data[0] ? data[0].id : null;
}

if (outDir) fs.mkdirSync(outDir, { recursive: true });
for (const raw of ids) {
  const id = await resolve(raw);
  if (!id) { console.log(`=== ${raw}: not found (or ambiguous)`); continue; }
  const { data: it } = await db.from("source_item").select("id, url, title, publish_date, snapshot_path").eq("id", id).single();
  const text = (await readSnapshot(db as never, it?.snapshot_path ?? null)) ?? "";
  const body = `=== ${id}\nurl: ${it?.url}\ntitle: ${it?.title}\npublished: ${it?.publish_date ?? "not stated"}\n\n${text}\n`;
  if (outDir) { fs.writeFileSync(path.join(outDir, `${id}.txt`), body); console.log(`${id} → ${text.length} chars`); }
  else console.log(body);
}
process.exit(0);
