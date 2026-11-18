/**
 * Second reader backfill (owner, 18 Nov 2026: "make the second reviewer reliable", step 1). Runs the app's own second
 * reader (`verifyPage`) on every saved page that still has open AI suggestions it never checked (mostly save-time
 * reads of 3 Nov 2026, before those ran the second reader; every read since 12 Nov was checked). Auto-accept treats
 * "not checked" as a pass.
 *
 * Same write path as the worker: the service-role job client, `set_answer_verdict`, missed items through
 * `propose_answer` with verdict "missed". Respects the verifier switch (all / step / source) and the monthly AI budget.
 * Newest suggestions first. Never re-checks a suggestion that already has a verdict.
 *
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/dev/verify-backfill.mts [--dry] [--limit N] [--country BE]
 */
import { jobDb } from "@/modules/collectors/server/db";
import { aiProviderConfig, loadAiBudget, loadAiUsage, verifyPage } from "@/modules/extraction/server";

const args = process.argv.slice(2);
const dry = args.includes("--dry");
const flag = (name: string) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};
const limit = Number(flag("--limit") ?? Infinity);
const country = flag("--country")?.toUpperCase();
if (country && !/^[A-Z]{2}$/.test(country)) throw new Error("--country takes a two-letter code");

const db = jobDb();

// Pages with open AI suggestions and no verdict, newest suggestion first (parked suggestions included: the second
// reader checks every open AI suggestion on the page).
const newest = new Map<string, { at: string; rows: number }>();
for (let from = 0; ; from += 1000) {
  const { data, error } = await db
    .from("research_answer")
    .select("source_item_id, created_at, account:account(country_code)")
    .eq("origin", "ai")
    .eq("status", "proposed")
    .is("verifier_verdict", null)
    .order("created_at", { ascending: false })
    .range(from, from + 999);
  if (error) throw new Error(`Could not list the unchecked suggestions: ${error.message}`);
  for (const r of data ?? []) {
    if (country && r.account?.country_code !== country) continue;
    const cur = newest.get(r.source_item_id);
    if (cur) cur.rows += 1;
    else newest.set(r.source_item_id, { at: r.created_at, rows: 1 });
  }
  if ((data ?? []).length < 1000) break;
}
const pages = [...newest.entries()].sort((a, b) => b[1].at.localeCompare(a[1].at)).slice(0, limit);
const rows = pages.reduce((n, [, p]) => n + p.rows, 0);
console.log(`${pages.length} page${pages.length === 1 ? "" : "s"} with ${rows} unchecked open AI suggestion${rows === 1 ? "" : "s"}${country ? ` (${country})` : ""}.`);
if (dry) process.exit(0);

const provider = aiProviderConfig();
if (!provider.config) throw new Error(`AI is not configured: ${provider.reason}`);
const budget = await loadAiBudget(db);

const totals = { checked: 0, ok: 0, wrong: 0, notSupported: 0, missed: 0, skipped: 0, failed: 0, costUsd: 0 };
const failures: string[] = [];
let n = 0;
for (const [itemId] of pages) {
  n += 1;
  if (n % 25 === 1) {
    const usage = await loadAiUsage(db);
    if (usage.monthUsd >= budget.monthlyUsd) {
      console.log(`Stopped: this month's AI budget is used up (${usage.monthUsd.toFixed(2)} of ${budget.monthlyUsd} USD).`);
      break;
    }
  }
  try {
    const v = await verifyPage(db, itemId, { config: provider.config, trigger: "job" });
    totals.costUsd += v.costUsd;
    if (v.status === "succeeded") {
      totals.checked += 1;
      totals.ok += v.verdicts.ok;
      totals.wrong += v.verdicts.wrong;
      totals.notSupported += v.verdicts.notSupported;
      totals.missed += v.missedProposed;
    } else if (v.status === "skipped") totals.skipped += 1;
    else {
      totals.failed += 1;
      failures.push(`${itemId}: ${v.message}`);
    }
    console.log(`${n}/${pages.length} ${v.status} · ${itemId} · ${v.message}`);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    if (/switched off|No verifier model/.test(message)) {
      console.log(`Stopped: ${message}`);
      break;
    }
    totals.failed += 1;
    failures.push(`${itemId}: ${message}`);
    console.log(`${n}/${pages.length} failed · ${itemId} · ${message}`);
  }
}
console.log(JSON.stringify({ ...totals, costUsd: Number(totals.costUsd.toFixed(3)) }));
if (failures.length) console.log(`Failures (first 10):\n${failures.slice(0, 10).join("\n")}`);
