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

/**
 * --pages [base]: also time the signed-in page loads (full HTML, streamed to the end, twice each) on a running server
 * (default http://localhost:3000). The second load is the warm number; under `next dev` the first may include a compile.
 * --snapshot <dir>: save each page's visible text there, to diff the numbers on screen before and after a change.
 */
const pagesArg = process.argv.indexOf("--pages");
const snapArg = process.argv.indexOf("--snapshot");
if (pagesArg > 0) {
  const base = process.argv[pagesArg + 1]?.startsWith("http") ? process.argv[pagesArg + 1]! : "http://localhost:3000";
  const { data: sess } = await db.auth.getSession();
  if (!sess.session) throw new Error("No session for the page pass.");
  const ref = new URL(url).hostname.split(".")[0];
  const value = "base64-" + Buffer.from(JSON.stringify(sess.session)).toString("base64url");
  const parts = value.match(/.{1,3180}/g) ?? [];
  const cookie = parts.length === 1 ? `sb-${ref}-auth-token=${parts[0]}` : parts.map((c, i) => `sb-${ref}-auth-token.${i}=${c}`).join("; ");
  const pages = ["/dashboard", "/accounts", "/signals", "/signals?view=priority", "/leads", "/contacts", "/contacts?view=tier12", "/events", "/review", "/markets"];
  const snapDir = snapArg > 0 ? process.argv[snapArg + 1] : undefined;
  if (snapDir) await import("node:fs").then((fs) => fs.mkdirSync(snapDir, { recursive: true }));
  const load = async (p: string) => {
    const start = performance.now();
    const res = await fetch(base + p, { headers: { cookie }, redirect: "manual" });
    const html = await res.text();
    return { status: res.status, ms: Math.round(performance.now() - start), html };
  };
  console.log(`\npages on ${base} (full load, streamed to the end)`);
  for (const p of pages) {
    const first = await load(p);
    const warm = await load(p);
    const over = warm.status !== 200 || warm.ms > BUDGET_MS * 2;
    console.log(`${over ? "SLOW" : "ok  "} ${String(warm.ms).padStart(6)} ms warm  (${String(first.ms).padStart(6)} ms first)  ${p}`);
    if (snapDir) {
      // Visible text only: scripts, styles and tags out, whitespace collapsed, one line per block.
      const text = warm.html
        .replace(/<script[\s\S]*?<\/script>/g, "")
        .replace(/<style[\s\S]*?<\/style>/g, "")
        .replace(/<(br|\/p|\/div|\/tr|\/li|\/h\d|\/td|\/th)[^>]*>/g, "\n")
        .replace(/<[^>]+>/g, " ")
        .replace(/&amp;/g, "&")
        .split("\n")
        .map((l) => l.replace(/\s+/g, " ").trim())
        .filter(Boolean)
        .join("\n");
      const fs = await import("node:fs");
      fs.writeFileSync(`${snapDir}/${p.replace(/[^a-z0-9]+/gi, "_")}.txt`, text);
    }
  }
}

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
