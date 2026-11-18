/**
 * Read-only report for plan Part A: how an account's open suggestions group into facts.
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/dev/fact-groups-report.mts [--country BE] [--top 15] [--account <id>]
 * Signs in as the DB-test approver; nothing is written.
 */
import { signInAs } from "../../tests/db/helpers";

const arg = (n: string) => { const i = process.argv.indexOf(`--${n}`); return i >= 0 ? process.argv[i + 1] ?? null : null; };
const db = await signInAs("approver");
(globalThis as { __SEED_CLIENT__?: unknown }).__SEED_CLIENT__ = db;
const { clusterAccount } = await import("../../src/modules/accounts/server/fact-groups");
const { clusterSummary } = await import("../../src/modules/accounts/rules/fact-clusters");

let ids: string[];
const one = arg("account");
if (one) ids = [one];
else {
  const country = (arg("country") ?? "BE").toUpperCase();
  const top = Number(arg("top") ?? 15);
  const { data: accs } = await db.from("account").select("id").eq("country_code", country).is("merged_into_id", null).limit(1000);
  const counts = new Map<string, number>();
  for (let i = 0; i < (accs ?? []).length; i += 150) {
    const { data } = await db.from("research_answer").select("account_id").eq("status", "proposed").in("account_id", (accs ?? []).slice(i, i + 150).map((a) => a.id));
    for (const r of data ?? []) if (r.account_id) counts.set(r.account_id, (counts.get(r.account_id) ?? 0) + 1);
  }
  ids = [...counts].sort((a, b) => b[1] - a[1]).slice(0, top).map(([id]) => id);
}

const total = { suggestions: 0, pageGroups: 0, facts: 0, new: 0, changes: 0, contradicts: 0, known: 0, priority: 0 };
for (const id of ids) {
  const r = await clusterAccount(db as never, id);
  if (!r) continue;
  const s = clusterSummary(r.clusters);
  const rows = r.clusters.reduce((n, c) => n + c.answerIds.length, 0);
  total.suggestions += rows; total.pageGroups += s.suggestions; total.facts += s.facts;
  for (const k of ["new", "changes", "contradicts", "known", "priority"] as const) total[k] += s[k];
  console.log(`${r.account.name.slice(0, 45).padEnd(45)} ${String(rows).padStart(4)} suggestions · ${String(s.suggestions).padStart(3)} page groups → ${String(s.facts).padStart(3)} facts (new ${s.new}, changes ${s.changes}, contradicts ${s.contradicts}, known ${s.known}; priority ${s.priority})`);
  for (const c of r.clusters.filter((c) => c.groups.length > 1 || c.priority).slice(0, 3)) console.log(`    ${c.priority ?? c.status}: ${c.key.split("|").slice(0, 5).join(" · ")} — ${c.pageCount} pages, ${c.originCount} origins, would be ${c.wouldBe}`);
}
console.log(`\nTOTAL ${ids.length} accounts: ${total.suggestions} suggestions · ${total.pageGroups} page groups → ${total.facts} facts (new ${total.new}, changes ${total.changes}, contradicts ${total.contradicts}, known ${total.known}; priority ${total.priority})`);
