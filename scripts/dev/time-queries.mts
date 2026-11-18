/**
 * Dev: time the reads behind the Dashboard, Signals, the sidebar and the main lists, signed in as the
 * DB-test approver (RLS on, as a real user). Fails (exit 1) when any read is over the budget.
 *
 *   npx tsx --env-file=.env.local scripts/dev/time-queries.mts [--budget 1000]
 *
 * CLAUDE.md data rules: "Lists are paged (≤ 1,000 rows per request), responding in < 1 s".
 */
import { createHash } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

const budgetArg = process.argv.indexOf("--budget");
const BUDGET_MS = budgetArg > 0 ? Number(process.argv[budgetArg + 1]) : 1000;

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anon = process.env.SUPABASE_ANON_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
if (!url || !anon) throw new Error("NEXT_PUBLIC_SUPABASE_URL and SUPABASE_ANON_KEY are required (.env.local).");

// Same test user as tests/db/helpers.ts.
const db = createClient(url, anon, { auth: { persistSession: false } });
const password = `${createHash("sha256").update("secura-p3-db-tests:approver").digest("hex").slice(0, 24)}Aa1!`;
const { error: signInError } = await db.auth.signInWithPassword({ email: "p3-test-approver@flytbase.com", password });
if (signInError) throw new Error(`Sign-in failed: ${signInError.message}`);

type Res = { error: { message: string } | null };
const since = new Date(Date.now() - 365 * 86_400_000).toISOString();

const checks: Array<[string, () => PromiseLike<Res>]> = [
  ["sidebar: rpc nav_counts", () => db.rpc("nav_counts")],
  ["signals: v_signal page 1 (1,000 rows)", () => db.from("v_signal").select("signal_key").gte("occurred_at", since).order("occurred_at", { ascending: false }).range(0, 999)],
  ["dashboard: v_signal priority rows", () => db.from("v_signal").select("signal_key").eq("priority", true).gte("occurred_at", since).order("occurred_at", { ascending: false }).limit(1000)],
  ["dashboard: v_dfr_account_profile Tier 1–2", () => db.from("v_dfr_account_profile").select("account_id").in("tier", [1, 2]).limit(1000)],
  ["dashboard: v_country_market", () => db.from("v_country_market").select("*").limit(300)],
  ["accounts: v_dfr_account_profile page", () => db.from("v_dfr_account_profile").select("*").order("account_id").range(0, 49)],
  ["account page: v_account_timeline one account", () => db.from("v_account_timeline").select("*").limit(50)],
  ["tenders: v_tender_list page", () => db.from("v_tender_list").select("*").limit(50)],
  ["review: v_review_queue", () => db.from("v_review_queue").select("*").limit(50)],
  ["review: v_pending_names", () => db.from("v_pending_names").select("*").limit(50)],
  ["review: v_unread_pages", () => db.from("v_unread_pages").select("*").limit(50)],
  ["scope menu: account countries (1,000)", () => db.from("account").select("country_code").is("merged_into_id", null).not("country_code", "is", null).range(0, 999)],
];

let failed = 0;
for (const [label, run] of checks) {
  const start = performance.now();
  const r = await run();
  const ms = Math.round(performance.now() - start);
  const over = r.error !== null || ms > BUDGET_MS;
  if (over) failed += 1;
  console.log(`${over ? "FAIL" : "ok  "} ${String(ms).padStart(6)} ms  ${label}${r.error ? `  (${r.error.message})` : ""}`);
}
console.log(`\n${checks.length - failed}/${checks.length} under ${BUDGET_MS} ms`);
process.exit(failed ? 1 : 0);
