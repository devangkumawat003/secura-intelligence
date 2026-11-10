/**
 * Match review for one country's pending names, through the app's own action (linkMentionAction), signed in as the
 * delegated test approver. The map is a person's decisions: [raw name as read, the account's native name, add alias?].
 * Only exact raw names in the map are linked; everything else stays in Match review.
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/link-names.mts <cc> <map.json> [--dry]
 */
import fs from "node:fs";
import { createHash } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
const [ccArg = "", mapPath = ""] = process.argv.slice(2);
const dry = process.argv.includes("--dry");
const CC = ccArg.toUpperCase();
const map = JSON.parse(fs.readFileSync(mapPath, "utf8")) as [string, string, boolean][];
const password = `${createHash("sha256").update("secura-p3-db-tests:approver").digest("hex").slice(0, 24)}Aa1!`;
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false } });
const { error: e } = await db.auth.signInWithPassword({ email: "p3-test-approver@flytbase.com", password }); if (e) throw e;
(globalThis as { __SEED_CLIENT__?: unknown }).__SEED_CLIENT__ = db;
const { linkMentionAction } = await import("@/modules/evidence/server/resolve/actions");
const { data: accs } = await db.from("account").select("id, native_name").eq("country_code", CC).is("merged_into_id", null).limit(5000);
const acc = new Map((accs ?? []).map((a) => [a.native_name, a.id]));
const pending: { raw_text: string; mention_ids: string[] }[] = [];
for (let o = 0; ; o += 1000) { const { data, error } = await db.from("v_pending_names").select("raw_text, mention_ids").eq("country", CC).range(o, o + 999); if (error) throw error; pending.push(...((data ?? []) as typeof pending)); if ((data ?? []).length < 1000) break; }
const norm = (s: string) => s.replace(/\s+/g, " ").trim();
let linked = 0;
for (const [raw, target, alias] of map) {
  // The target is an account native name, or an account id for accounts with no native name (e.g. Belgian Defence).
  const id = /^[0-9a-f-]{36}$/.test(target) ? target : acc.get(target); if (!id) { console.log(`NO ACCOUNT: ${target}`); continue; }
  const rows = pending.filter((p) => norm(p.raw_text) === norm(raw));
  if (!rows.length) { console.log(`not pending: ${raw}`); continue; }
  for (const r of rows) for (const m of r.mention_ids) {
    if (dry) { console.log(`would link "${raw}" → ${target}`); continue; }
    const res = await linkMentionAction({ mentionId: m, targetId: id, addAlias: alias });
    if (res.ok) linked++; else console.log(`  ${raw}: ${res.message}`);
  }
}
console.log(`${dry ? "dry run" : `${linked} mentions linked`}`);
