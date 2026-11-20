/**
 * Scores the test set from past review decisions (plan `contextual-reader-and-auto-accept.md` Part B). READ-ONLY:
 * it reads the JSON files written by eval-from-decisions.mts and, with --quotes, saved page snapshots.
 *
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/dev/score-decisions.mts \
 *     [--quotes 200] [--report src/modules/extraction/evals/decisions/report-2026-11-18.md] [--no-report]
 *
 * 1. Auto-accept agreement: the current rule (`factEligibility` with the inputs `planAccountFacts` builds), the
 *    Part C variant over Part A clusters, and, for reference, the review screen's "Accept all that agree".
 * 2. Grouping: accepted page groups that became one fact → one cluster (recall); clusters holding different facts.
 * 3. Reader: share of AI suggestions the reviewer accepted, and the share left, per question and country.
 * Owner sample: when owner-sample.json has verdicts, how often the owner and the reviewer agree.
 * --quotes N: reads up to N saved pages and checks each case's words are still on its page (quote check).
 */
import fs from "node:fs";
import path from "node:path";
import {
  accountClusters,
  accountState,
  agreedRuleDecisions,
  agreementTable,
  currentRuleDecisions,
  groupingInputs,
  groupingScore,
  originMap,
  ownerAgreement,
  partCRuleDecisions,
  passesGate,
  readerTable,
  reasonCounts,
  isPositive,
  type AgreementRow,
  type DecisionCase,
  type DecisionFile,
  type GroupingInput,
  type OwnerSampleItem,
  type ReaderRow,
  type RuleDecision,
} from "/Users/flytbasemacbookm5-1/Git/secura-intelligence/src/modules/extraction/evals/decisions-score";

const DIR = "/private/tmp/claude-501/-Users-flytbasemacbookm5-1-Git-secura-intelligence/85e8a945-86d2-4156-a6f0-9717408ced82/scratchpad/aa/decisions-today";
const arg = (n: string) => {
  const i = process.argv.indexOf(`--${n}`);
  return i >= 0 ? (process.argv[i + 1] ?? null) : null;
};
const today = new Date().toLocaleDateString("sv-SE"); // local yyyy-mm-dd
const reportPath = arg("report") ?? path.join(DIR, `report-${today}.md`);
const quoteLimit = Number(arg("quotes") ?? 0);

const files: DecisionFile[] = fs
  .readdirSync(DIR)
  .filter((f) => /^[a-z]{2}\.json$/.test(f))
  .map((f) => JSON.parse(fs.readFileSync(path.join(DIR, f), "utf8")) as DecisionFile);
if (files.length === 0) throw new Error(`No case files in ${DIR}: run eval-from-decisions.mts first.`);

const all: DecisionCase[] = files.flatMap((f) => f.cases);
const current = new Map<string, RuleDecision>();
const partC = new Map<string, RuleDecision>();
const agreed = new Map<string, RuleDecision>();
const grouping: GroupingInput[][] = [];
const groupingByCountry = new Map<string, GroupingInput[][]>();
let clustersTotal = 0;
let pageGroupsTotal = 0;

for (const f of files) {
  const byAccount = new Map<string, DecisionCase[]>();
  for (const c of f.cases) if (c.accountId) byAccount.set(c.accountId, [...(byAccount.get(c.accountId) ?? []), c]);
  for (const ctx of f.accounts) {
    const cases = byAccount.get(ctx.accountId) ?? [];
    if (cases.length === 0) continue;
    const state = accountState(cases, ctx);
    const clusters = accountClusters(state, ctx, originMap(cases));
    pageGroupsTotal += state.groups.length;
    clustersTotal += clusters.length;
    for (const [k, v] of currentRuleDecisions(state, ctx.accountId)) current.set(k, v);
    for (const [k, v] of partCRuleDecisions(clusters, state, ctx)) partC.set(k, v);
    for (const [k, v] of agreedRuleDecisions(state)) agreed.set(k, v);
    const inputs = groupingInputs(clusters, new Map(cases.map((c) => [c.id, c])));
    grouping.push(inputs);
    groupingByCountry.set(f.country, [...(groupingByCountry.get(f.country) ?? []), inputs]);
  }
}

// ---------------------------------------------------------------------------
// Tables
// ---------------------------------------------------------------------------

const pct = (x: number) => `${(x * 100).toFixed(1)}%`;
const out: string[] = [];
const say = (s = "") => out.push(s);
const table = (head: string[], rows: (string | number)[][]) => {
  say(`| ${head.join(" | ")} |`);
  say(`| ${head.map((_, i) => (i === 0 ? "---" : "---:")).join(" | ")} |`);
  for (const r of rows) say(`| ${r.join(" | ")} |`);
  say();
};

const byCQ = (c: DecisionCase) => `${c.country ?? "XX"} · ${c.question}`;
const byQ = (c: DecisionCase) => c.question;
const byC = (c: DecisionCase) => c.country ?? "XX";

function sideBySide(keyOf: (c: DecisionCase) => string, minCases: number) {
  const a = new Map(agreementTable(all, current, keyOf).map((r) => [r.key, r]));
  const b = new Map(agreementTable(all, partC, keyOf).map((r) => [r.key, r]));
  const rows: (string | number)[][] = [];
  for (const [key, r] of a) {
    if (r.cases < minCases && key !== "ALL") continue;
    const p = b.get(key) as AgreementRow;
    const fa = (x: AgreementRow) => x.falseAcceptLeft + x.falseAcceptRejected;
    rows.push([
      key,
      r.cases,
      r.positives,
      r.wouldAccept,
      fa(r),
      pct(r.falseAcceptRate),
      r.missedAccept,
      pct(r.agreement),
      passesGate(r) ? "yes" : "no",
      p.wouldAccept,
      fa(p),
      pct(p.falseAcceptRate),
      p.missedAccept,
      pct(p.agreement),
      passesGate(p) ? "yes" : "no",
    ]);
  }
  table(
    ["Cell", "Cases", "Claude accepted", "Current: would accept", "False accepts", "False-accept rate", "Missed accepts", "Agreement", "Gate", "Part C: would accept", "False accepts", "False-accept rate", "Missed accepts", "Agreement", "Gate"],
    rows,
  );
}

const outcomes = { accepted: 0, edited: 0, rejected: 0, left: 0 };
for (const c of all) outcomes[c.outcome] += 1;
const rejectedNoAccount = all.filter((c) => c.outcome === "rejected" && !c.accountId).length;
const rejectReasons = new Map<string, number>();
for (const c of all.filter((x) => x.outcome === "rejected")) {
  const k = [c.reason, c.reasonNote].filter(Boolean).join(": ");
  rejectReasons.set(k, (rejectReasons.get(k) ?? 0) + 1);
}
const reviewer = files[0]?.reviewer ?? "?";
const window = files[0]?.window ?? { from: "?", to: "?" };

say(`# Test set from Claude's review decisions: scores (${today})`);
say();
say(`Plan \`contextual-reader-and-auto-accept.md\` Part B. Built by \`scripts/dev/eval-from-decisions.mts\`, scored by \`scripts/dev/score-decisions.mts\` (read-only). Reviewer: \`${reviewer}\` (Claude, delegated review), decisions from ${window.from} to ${window.to}.`);
say();
say("**Read this first.** Claude's decisions are not ground truth. Every number below is agreement with Claude's review, not precision against the truth. \"Left\" means Claude reviewed the account but did not decide that suggestion; it is a weak \"not accepted\" label, not a rejection. The owner sample (`owner-sample.json`) is there to measure how far Claude's review can be trusted.");
say();
say("## The test set");
say();
table(
  ["", "Cases"],
  [
    ["Accepted", outcomes.accepted],
    ["Edited", outcomes.edited],
    ["Rejected", outcomes.rejected],
    ["Left (on accounts Claude reviewed, created before its last decision there)", outcomes.left],
    ["Total", all.length],
    ["Countries", files.length],
    ["Accounts reviewed", files.reduce((n, f) => n + f.accounts.length, 0)],
    ["Page groups (one fact per page) on those accounts", pageGroupsTotal],
    ["Fact groups across pages (Part A clusters)", clustersTotal],
  ],
);
say(`Rejection reasons: ${[...rejectReasons].map(([k, n]) => `${k} (${n})`).join("; ")}. ${rejectedNoAccount} of ${outcomes.rejected} rejected suggestions have no account: they were parked under a name Claude dismissed, so the rejection says the name was not an agency, not that the fact was wrong.`);
say();

say("## 1. Auto-accept agreement");
say();
say("For each reviewed account, its suggestions are grouped as they were before the review (every case treated as proposed, facts from before the first decision as the record). **Current** = `factEligibility` (extraction/rules/auto-accept.ts) with the inputs `planAccountFacts` builds. **Part C** = a whole Part A cluster is accepted only when it would be Verified or Likely from its own pages, every page group was checked by the second reader (ok or missed), it is new (or a stage moving up), it does not contradict, and `factEligibility` passes on the page group that becomes the fact. The relevance condition (Part C.3) is not in the variant: the rows carry no per-agency relevance.");
say();
say("**False accept** = the rule would accept, Claude left or rejected it. **False-accept rate** = false accepts ÷ would accept. **Missed accept** = Claude accepted, the rule would not. **Agreement** = both accept or both not, ÷ cases. **Gate** = plan Part B: at least 50 cases and a false-accept rate ≤ 5%.");
say();
say("### By question");
say();
sideBySide(byQ, 0);
say("### By country");
say();
sideBySide(byC, 50);
say("### By country × question (cells with at least 50 cases)");
say();
sideBySide(byCQ, 50);

const why = (d: Map<string, RuleDecision>, f: (c: DecisionCase, x: RuleDecision | undefined) => boolean) =>
  reasonCounts(all, d, f)
    .map(([k, n]) => `${k} ${n}`)
    .join(", ");
say("### Why the rules said no");
say();
say(`- Current, missed accepts: ${why(current, (c, d) => isPositive(c.outcome) && !d?.accept)}`);
say(`- Part C, missed accepts: ${why(partC, (c, d) => isPositive(c.outcome) && !d?.accept)}`);
say();
const faByQ = (d: Map<string, RuleDecision>) =>
  agreementTable(all, d, byQ)
    .map((r) => `${r.key} ${r.falseAcceptLeft + r.falseAcceptRejected}`)
    .join(", ");
say(`- False accepts by question, current: ${faByQ(current)}; Part C: ${faByQ(partC)}.`);
say();
const ag = agreementTable(all, agreed, () => "ALL").find((r) => r.key === "ALL") as AgreementRow;
say(`For reference, the review screen's **Accept all that agree** rule (\`agreedGroups\`: verdict ok or none, no disagreement, buildable) agrees with Claude on ${pct(ag.agreement)} of cases (would accept ${ag.wouldAccept}, false accepts ${ag.falseAcceptLeft + ag.falseAcceptRejected}, missed accepts ${ag.missedAccept}). A high number here means Claude's labels partly follow that button, so they are not an independent judgement of each fact.`);
say();

say("## 2. Grouping (Part A)");
say();
const gAll = groupingScore(grouping);
table(
  ["", "Count"],
  [
    ["Accepted page groups with one fact (dates alone left out)", gAll.labelledGroups],
    ["Accepted page groups whose rows became two or more facts (left out)", gAll.mixedGroups],
    ["Facts Claude built from 2+ page groups", gAll.multiGroupFacts],
    ["… of those, all in one cluster", gAll.factsInOneCluster],
    ["Pairs of page groups that became the same fact", gAll.sameFactPairs],
    ["… of those, in the same cluster (**recall**)", `${gAll.sameFactPairsTogether} (${pct(gAll.recall)})`],
    ["Clusters with 2+ accepted page groups", gAll.multiGroupClusters],
    ["… of those, holding 2+ different facts", gAll.overMergedClusters],
    ["Pairs of page groups in one cluster", gAll.sameClusterPairs],
    ["… of those, that became different facts (**over-merging**)", `${gAll.sameClusterPairsDifferentFact} (${pct(gAll.overMerge)})`],
  ],
);
const gRows = [...groupingByCountry]
  .map(([cc, inputs]) => [cc, groupingScore(inputs)] as const)
  .filter(([, s]) => s.sameFactPairs + s.sameClusterPairs >= 20)
  .sort((a, b) => b[1].sameFactPairs - a[1].sameFactPairs);
table(
  ["Country", "Same-fact pairs", "Recall", "Same-cluster pairs", "Over-merging"],
  gRows.map(([cc, s]) => [cc, s.sameFactPairs, pct(s.recall), s.sameClusterPairs, pct(s.overMerge)]),
);

say("## 3. Reader: agreement with Claude's review");
say();
say("Not precision: the share of AI suggestions Claude accepted (accepted + edited ÷ decided) and the share it left (left ÷ decided + left). Every rejection is a dismissed name, so among suggestions on an account the accepted share is close to 100% by construction; the left share is the more telling number.");
say();
const readerRows = (rows: ReaderRow[], min: number) =>
  rows.filter((r) => r.accepted + r.edited + r.rejected + r.left >= min || r.key === "ALL").map((r) => [r.key, r.accepted, r.edited, r.rejected, r.left, pct(r.acceptedShare), pct(r.leftShare)]);
const readerHead = ["", "Accepted", "Edited", "Rejected", "Left", "Accepted share of decided", "Left share"];
say("### By question");
say();
table(readerHead, readerRows(readerTable(all, byQ), 0));
say("### By country (at least 50 cases)");
say();
table(readerHead, readerRows(readerTable(all, byC), 50));

// Owner sample.
const samplePath = path.join(DIR, "owner-sample.json");
let ownerLine = "The owner has not filled in `owner-sample.json` yet.";
if (fs.existsSync(samplePath)) {
  const s = JSON.parse(fs.readFileSync(samplePath, "utf8")) as { cases: OwnerSampleItem[] };
  const a = ownerAgreement(s.cases);
  if (a.checked + a.notSure > 0)
    ownerLine = `Owner checked ${a.checked} of ${s.cases.length} (${a.notSure} not sure): agrees with Claude on ${a.agree} (${pct(a.rate)}); owner rejected what Claude accepted ${a.ownerRejectedClaudeAccepted}; owner accepted what Claude did not ${a.ownerAcceptedClaudeNot}.`;
}
say("## Owner sample");
say();
say(`\`src/modules/extraction/evals/decisions/owner-sample.json\`: 50 Belgian cases, mixed outcomes and questions, each with \`ownerVerdict: null\` to fill in (accept · reject · not_sure). ${ownerLine}`);
say();

// Optional quote check against the saved pages.
if (quoteLimit > 0) {
  const { loadEnv, serviceClient } = await import("/Users/flytbasemacbookm5-1/Git/secura-intelligence/scripts/seed/lib");
  const db = serviceClient(loadEnv());
  const { readSnapshot } = await import("/Users/flytbasemacbookm5-1/Git/secura-intelligence/src/modules/extraction/server");
  const { checkQuote } = await import("/Users/flytbasemacbookm5-1/Git/secura-intelligence/src/modules/extraction");
  const pages = [...new Set(all.flatMap((c) => (c.page ? [c.page.id] : [])))].sort().slice(0, quoteLimit);
  const tally = new Map<string, { found: number; missing: number; noText: number }>();
  for (let i = 0; i < pages.length; i += 100) {
    const { data } = await db.from("source_item").select("id, snapshot_path").in("id", pages.slice(i, i + 100));
    for (const p of data ?? []) {
      const text = await readSnapshot(db as never, p.snapshot_path ?? null).catch(() => null);
      for (const c of all.filter((x) => x.page?.id === p.id)) {
        const t = tally.get(c.outcome) ?? { found: 0, missing: 0, noText: 0 };
        if (!text) t.noText += 1;
        else if (checkQuote({ pageText: text, quote: c.words }).found) t.found += 1;
        else t.missing += 1;
        tally.set(c.outcome, t);
      }
    }
  }
  say(`## Quote check (${pages.length} saved pages read at run time)`);
  say();
  table(["Outcome", "Words on the page", "Not found", "No saved text"], [...tally].map(([o, t]) => [o, t.found, t.missing, t.noText]));
}

const md = out.join("\n");
console.log(md);
if (!process.argv.includes("--no-report")) {
  // A hand-written "What this means" section in an existing report is kept on re-runs.
  const MEANS = "## What this means";
  const old = fs.existsSync(reportPath) ? fs.readFileSync(reportPath, "utf8") : "";
  const kept = old.includes(MEANS) ? old.slice(old.indexOf(MEANS)).trimEnd() : `${MEANS}\n\n(Write the reading of these numbers here; this section is kept when the report is re-run.)`;
  fs.writeFileSync(reportPath, `${md.trimEnd()}\n\n${kept}\n`);
  console.error(`\nreport → ${reportPath}`);
}
