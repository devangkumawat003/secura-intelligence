// Dev only: signed-in screenshots of V7 routes for comparison with the V7 boards.
// Usage: npx tsx --env-file=.env.local scripts/dev/v7-shot.ts <outDir> /path [/path …]  (V7_BASE=http://localhost:3000, V7_WIDTH=1440)
import { createHash } from "node:crypto";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";
import { chromium } from "playwright";
import { SEED_PASSWORD } from "../seed/lib";

const BASE = process.env.V7_BASE ?? "http://localhost:3000";
const WIDTH = Number(process.env.V7_WIDTH ?? 1440);

async function cookies() {
  const ref = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL!).hostname.split(".")[0];
  const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false } });
  let { data, error } = await db.auth.signInWithPassword({ email: "seed-bot@flytbase.com", password: SEED_PASSWORD });
  if (error || !data.session) {
    const password = `${createHash("sha256").update("secura-p3-db-tests:approver").digest("hex").slice(0, 24)}Aa1!`;
    ({ data, error } = await db.auth.signInWithPassword({ email: "p3-test-approver@flytbase.com", password }));
  }
  if (error || !data.session) throw error ?? new Error("no session");
  const value = "base64-" + Buffer.from(JSON.stringify(data.session)).toString("base64url");
  const name = `sb-${ref}-auth-token`;
  const chunks = value.match(/.{1,3180}/g) ?? [];
  return chunks.length === 1 ? [{ name, value: chunks[0]! }] : chunks.map((c, i) => ({ name: `${name}.${i}`, value: c }));
}

async function main() {
  const [outDir, ...paths] = process.argv.slice(2);
  if (!outDir || paths.length === 0) throw new Error("usage: v7-shot.ts <outDir> /path …");
  mkdirSync(outDir, { recursive: true });
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: WIDTH, height: 900 } });
  await context.addCookies((await cookies()).map((c) => ({ ...c, url: BASE })));
  const page = await context.newPage();
  const errors: string[] = [];
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text().slice(0, 300));
  });
  for (const p of paths) {
    errors.length = 0;
    const t0 = Date.now();
    try {
      await page.goto(BASE + p, { waitUntil: "load", timeout: 90_000 });
      await page.waitForTimeout(3000);
    } catch {
      await page.waitForTimeout(1500);
    }
    const file = path.join(outDir, `${p.replace(/[^a-z0-9]+/gi, "_").replace(/^_|_$/g, "") || "root"}-${WIDTH}.png`);
    await page.screenshot({ path: file, fullPage: true });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
    console.log(`${p} -> ${file} (${Date.now() - t0} ms)${overflow ? " OVERFLOW" : ""}${errors.length ? `\n  console errors: ${errors.join(" | ")}` : ""}`);
  }
  await browser.close();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
