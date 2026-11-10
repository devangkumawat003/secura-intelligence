/**
 * Write the Kundli for every agency that has a champion, through the app's own action (researchAccountAction,
 * playbook "kundli": the same call as "Write the Kundli" on the account page), signed in as the delegated test approver.
 * One agency at a time. Agencies that already have a Kundli written today are skipped, so a rerun resumes.
 * The research agent only saves pages and proposes; nothing is accepted.
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/kundli-champions.mts <log>
 */
import fs from "node:fs";
import { createHash } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

const logPath = process.argv[2] ?? "kundli-run.log";
const password = `${createHash("sha256").update("secura-p3-db-tests:approver").digest("hex").slice(0, 24)}Aa1!`;
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false } });
const { error: e } = await db.auth.signInWithPassword({ email: "p3-test-approver@flytbase.com", password });
if (e) throw e;
(globalThis as { __SEED_CLIENT__?: unknown }).__SEED_CLIENT__ = db;
const { researchAccountAction } = await import("@/modules/collectors/server/actions");

const log = (line: string) => { const l = `${new Date().toISOString()} ${line}`; console.log(l); fs.appendFileSync(logPath, l + "\n"); };

const { data: champs, error } = await db.from("champion").select("agency_account_id, account:agency_account_id(canonical_name)");
if (error) throw error;
const agencies = new Map<string, string>();
for (const c of champs ?? []) agencies.set(c.agency_account_id, (c as unknown as { account: { canonical_name: string } }).account.canonical_name);
log(`agencies with a champion: ${agencies.size}`);

const today = new Date().toISOString().slice(0, 10);
let i = 0;
for (const [accountId, name] of agencies) {
  i += 1;
  const { data: done } = await db.from("kundli_doc").select("version").eq("account_id", accountId).gte("created_at", today).limit(1);
  if (done?.length) { log(`[${i}/${agencies.size}] SKIP ${name}: Kundli v${done[0]!.version} already written today`); continue; }
  for (let attempt = 1; attempt <= 3; attempt++) {
    const t0 = Date.now();
    let r: { ok: boolean; message: string };
    try {
      r = await researchAccountAction({ accountId, playbook: "kundli" });
    } catch (err) {
      // A network drop can fail the session check (Next redirect to sign-in): sign in again and retry.
      r = { ok: false, message: `error: ${String((err as Error)?.message ?? err).slice(0, 200)}` };
      await new Promise((res) => setTimeout(res, 30_000));
      await db.auth.signInWithPassword({ email: "p3-test-approver@flytbase.com", password }).catch(() => undefined);
    }
    const secs = Math.round((Date.now() - t0) / 1000);
    log(`[${i}/${agencies.size}] ${r.ok ? "OK" : "FAIL"} ${name} (${accountId}) try ${attempt}, ${secs}s: ${r.message}`);
    if (r.ok) break;
    if (attempt < 3) await new Promise((res) => setTimeout(res, 15_000));
  }
}
log("done");
