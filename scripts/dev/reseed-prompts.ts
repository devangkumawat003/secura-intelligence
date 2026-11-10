/**
 * Dev only: compare each live prompt_version with its repo file
 * (src/modules/extraction/prompts/<step>/v<version>.md) and, with
 * RESEED_CONFIRM=yes, copy the file into the live row. In production a
 * changed prompt is a new version that goes live through the eval gate.
 *
 *   npx tsx --env-file=.env.local scripts/dev/reseed-prompts.ts            # report
 *   RESEED_CONFIRM=yes npx tsx --env-file=.env.local scripts/dev/reseed-prompts.ts
 */
import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

async function main() {
  if (process.env.NODE_ENV === "production") throw new Error("Dev only.");
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are needed.");
  const db = createClient(url, key, { auth: { persistSession: false } });
  const apply = process.env.RESEED_CONFIRM === "yes";
  const { data, error } = await db.from("prompt_version").select("id, step, version, body").eq("status", "live");
  if (error) throw new Error(error.message);
  for (const r of data ?? []) {
    const file = path.join("src", "modules", "extraction", "prompts", r.step, `v${r.version}.md`);
    const body = fs.existsSync(file) ? fs.readFileSync(file, "utf8") : null;
    if (body === null) {
      console.log(`${r.step} v${r.version}: no repo file`);
      continue;
    }
    if (body === r.body) {
      console.log(`${r.step} v${r.version}: same`);
      continue;
    }
    if (!apply) {
      console.log(`${r.step} v${r.version}: DIFFERS (run with RESEED_CONFIRM=yes to copy the file)`);
      continue;
    }
    const up = await db.from("prompt_version").update({ body, note: "dev: re-seeded from the repo file" }).eq("id", r.id);
    console.log(`${r.step} v${r.version}: ${up.error ? `failed: ${up.error.message}` : "re-seeded"}`);
  }
}

main().catch((err: unknown) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
