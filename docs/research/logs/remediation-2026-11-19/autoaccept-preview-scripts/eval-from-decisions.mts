/**
 * Test set from past review decisions (plan `contextual-reader-and-auto-accept.md` Part B). READ-ONLY on the
 * database: it only writes JSON files.
 *
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/dev/eval-from-decisions.mts \
 *     [--reviewer p3-test-approver@flytbase.com] [--from 2026-11-01] [--to 2026-11-13] [--dry]
 *
 * Writes src/modules/extraction/evals/decisions/:
 *  - <cc>.json        one per country: the reviewed accounts as they were before the review, and the cases
 *  - manifest.json    counts per country × outcome × question
 *  - owner-sample.json  50 Belgian cases (accepted / edited / rejected / left, several questions) for the owner
 *
 * Cases: every research_answer the reviewer decided in the window (accepted · edited · rejected), plus every
 * row on an account they reviewed that was created before their LAST decision on that account and that they did
 * not decide ("left"). Page text stays out of the repo: a case holds the page id, address, tier and dates; the
 * scorer reads saved snapshots from the database when it needs them (`--quotes`).
 *
 * "Before the review" for an account = the facts (claims) created before the reviewer's first decision there
 * (a fact the reviewer created in the hour before that decision is its own first accept, so it is left out).
 * Their confidence and proofs are today's (a later proof may have raised a confidence): a known approximation.
 * The service-role client is used for plain reads; nothing is written to the database.
 */
import fs from "node:fs";
import path from "node:path";
import { dockStage as dockStageOf, currentStage, type DfrStage, type StageClaimInput } from "/Users/flytbasemacbookm5-1/Git/secura-intelligence/src/modules/claims";
import type { AccountContext, DecisionCase, DecisionFile, DecisionOutcome, DecisionPage } from "/Users/flytbasemacbookm5-1/Git/secura-intelligence/src/modules/extraction/evals/decisions-score";
import { loadEnv, serviceClient } from "/Users/flytbasemacbookm5-1/Git/secura-intelligence/scripts/seed/lib";

const arg = (n: string, d: string) => {
  const i = process.argv.indexOf(`--${n}`);
  return i >= 0 ? (process.argv[i + 1] ?? d) : d;
};
const reviewerEmail = arg("reviewer", "p3-test-approver@flytbase.com");
const from = arg("from", "2026-11-01");
const to = arg("to", "2026-11-13");
const dry = process.argv.includes("--dry");
const OUT = "/private/tmp/claude-501/-Users-flytbasemacbookm5-1-Git-secura-intelligence/85e8a945-86d2-4156-a6f0-9717408ced82/scratchpad/aa/decisions-today";

const db = serviceClient(loadEnv());
(globalThis as { __SEED_CLIENT__?: unknown }).__SEED_CLIENT__ = db;
// Server-only readers (the register shim stands in for server-only / next / css). Plain reads with the client given.
const { loadAccountClaimsWith, toDisagreementFact } = await import("/Users/flytbasemacbookm5-1/Git/secura-intelligence/src/modules/accounts/server/queries");
const { knownFactsOf } = await import("/Users/flytbasemacbookm5-1/Git/secura-intelligence/src/modules/accounts/server/fact-groups");

const { data: reviewer, error: rErr } = await db.from("app_user").select("id").ilike("email", reviewerEmail).maybeSingle();
if (rErr || !reviewer) throw new Error(`Reviewer ${reviewerEmail} not found: ${rErr?.message ?? "no row"}`);
const uid = reviewer.id;

const COLS =
  "id, account_id, person_id, question, field, value, words, source_item_id, group_key, origin, verifier_verdict, created_at, status, reason, reason_note, claim_id, decided_by, decided_at, mention_id, " +
  "source_item(id, url, title, tier, publish_date, fetched_at, language, origin_item_id), mention(context)";

type Row = {
  id: string;
  account_id: string | null;
  person_id: string | null;
  question: DecisionCase["question"];
  field: string;
  value: unknown;
  words: string;
  source_item_id: string;
  group_key: string | null;
  origin: DecisionCase["origin"];
  verifier_verdict: DecisionCase["verdict"];
  created_at: string;
  status: string;
  reason: string | null;
  reason_note: string | null;
  claim_id: string | null;
  decided_by: string | null;
  decided_at: string | null;
  mention_id: string | null;
  source_item: { id: string; url: string; title: string | null; tier: DecisionPage["tier"]; publish_date: string | null; fetched_at: string; language: string | null; origin_item_id: string | null } | null;
  mention: { context: { country?: string } | null } | null;
};

async function paged(build: (fromRow: number) => PromiseLike<{ data: unknown; error: { message: string } | null }>): Promise<Row[]> {
  const out: Row[] = [];
  for (let f = 0; ; f += 1000) {
    const { data, error } = await build(f);
    if (error) throw new Error(error.message);
    const rows = (data ?? []) as Row[];
    out.push(...rows);
    if (rows.length < 1000) break;
  }
  return out;
}

// 1. Decided rows in the window.
const decided = await paged((f) =>
  db.from("research_answer").select(COLS).eq("decided_by", uid).gte("decided_at", from).lt("decided_at", to).order("id").range(f, f + 999),
);
console.log(`decided by ${reviewerEmail} ${from}..${to}: ${decided.length}`);

const first = new Map<string, string>();
const last = new Map<string, string>();
for (const r of decided) {
  if (!r.account_id || !r.decided_at) continue;
  if (!first.has(r.account_id) || (first.get(r.account_id) ?? "") > r.decided_at) first.set(r.account_id, r.decided_at);
  if ((last.get(r.account_id) ?? "") < r.decided_at) last.set(r.account_id, r.decided_at);
}
const accountIds = [...last.keys()].sort();

// 2. Left rows: on reviewed accounts, created before the reviewer's last decision there, not decided by them.
const left: Row[] = [];
for (let i = 0; i < accountIds.length; i += 50) {
  const chunk = accountIds.slice(i, i + 50);
  const maxLast = chunk.map((a) => last.get(a) ?? "").sort().at(-1) ?? to;
  const rows = await paged((f) =>
    db.from("research_answer").select(COLS).in("account_id", chunk).lt("created_at", maxLast).or(`decided_by.is.null,decided_by.neq.${uid}`).order("id").range(f, f + 999),
  );
  for (const r of rows) if (r.account_id && r.created_at < (last.get(r.account_id) ?? "")) left.push(r);
}
console.log(`left on ${accountIds.length} reviewed accounts: ${left.length}`);

// 3. Accounts.
const accounts = new Map<string, { name: string; country: string | null }>();
for (let i = 0; i < accountIds.length; i += 100) {
  const { data, error } = await db.from("account").select("id, canonical_name, country_code").in("id", accountIds.slice(i, i + 100));
  if (error) throw new Error(error.message);
  for (const a of data ?? []) accounts.set(a.id, { name: a.canonical_name, country: a.country_code });
}

// 4. Facts before the review (claims created before the first decision on the account).
const preClaimIds = new Map<string, Set<string>>();
for (let i = 0; i < accountIds.length; i += 100) {
  const chunk = accountIds.slice(i, i + 100);
  for (let f = 0; ; f += 1000) {
    const { data, error } = await db.from("claim").select("id, subject_account_id, created_at, created_by").in("subject_account_id", chunk).neq("status", "archived").order("id").range(f, f + 999);
    if (error) throw new Error(error.message);
    for (const c of data ?? []) {
      const acc = c.subject_account_id;
      const start = first.get(acc ?? "") ?? "";
      if (!acc || c.created_at >= start) continue;
      // The reviewer's own accept creates its fact just before decide_answer stamps decided_at: not "before".
      if (c.created_by === uid && Date.parse(start) - Date.parse(c.created_at) < 3_600_000) continue;
      preClaimIds.set(acc, (preClaimIds.get(acc) ?? new Set()).add(c.id));
    }
    if ((data ?? []).length < 1000) break;
  }
}
console.log(`accounts with facts before the review: ${preClaimIds.size}`);

const contexts = new Map<string, AccountContext>();
for (const accountId of accountIds) {
  const a = accounts.get(accountId);
  const ids = preClaimIds.get(accountId);
  let known: AccountContext["known"] = [];
  let facts: AccountContext["facts"] = [];
  let dock: DfrStage | null = null;
  let anchor: string | null = null;
  if (ids?.size) {
    const claims = (await loadAccountClaimsWith(db as never, accountId)).filter((c) => ids.has(c.id));
    known = await knownFactsOf(db as never, claims);
    // Quotes stay out of the repo; the disagreement rules key on page, stance, tier and dates.
    facts = claims.map(toDisagreementFact).map((d) => ({ ...d, proof: d.proof.map((p) => ({ ...p, quote: "", pageTitle: null })) }));
    const stageInputs: StageClaimInput[] = claims.flatMap((c) =>
      c.claimType === "stage" && c.stage
        ? [{ id: c.id, stage: c.stage, orderDate: c.eventDateIso ? new Date(c.eventDateIso) : c.knownDateIso ? new Date(c.knownDateIso) : null, confidence: c.confidence, scope: c.aboutDock ? "dock" : "drones" }]
        : [],
    );
    dock = dockStageOf(stageInputs)?.stage ?? null;
    anchor = currentStage(stageInputs)?.anchorClaimId ?? null;
  }
  contexts.set(accountId, {
    accountId,
    name: a?.name ?? "(unknown)",
    country: a?.country ?? null,
    firstDecisionAt: first.get(accountId) ?? "",
    lastDecisionAt: last.get(accountId) ?? "",
    dockStage: dock,
    anchorClaimId: anchor,
    known,
    facts,
  });
}

// 5. Cases.
function toCase(r: Row, outcome: DecisionOutcome): DecisionCase {
  const si = r.source_item;
  const country = r.account_id ? (accounts.get(r.account_id)?.country ?? null) : (r.mention?.context?.country?.toUpperCase() ?? null);
  return {
    id: r.id,
    accountId: r.account_id,
    country,
    page: si
      ? { id: si.id, url: si.url, title: si.title, tier: si.tier, publishDate: si.publish_date, fetchedAt: si.fetched_at, language: si.language, originItemId: si.origin_item_id }
      : null,
    question: r.question,
    field: r.field,
    value: r.value,
    words: r.words,
    groupKey: r.group_key,
    personId: r.person_id,
    mentionId: r.mention_id,
    origin: r.origin,
    verdict: r.verifier_verdict,
    createdAt: r.created_at,
    outcome,
    reason: outcome === "rejected" ? r.reason : null,
    reasonNote: outcome === "rejected" || outcome === "edited" ? r.reason_note : null,
    claimId: outcome === "accepted" || outcome === "edited" ? r.claim_id : null,
    decidedAt: outcome === "left" ? null : r.decided_at,
    laterStatus: outcome === "left" && r.status !== "proposed" ? r.status : null,
  };
}
const statusOutcome = (s: string): DecisionOutcome => (s === "accepted" || s === "edited" || s === "rejected" ? s : (() => { throw new Error(`unexpected status ${s}`); })());
const cases: DecisionCase[] = [...decided.map((r) => toCase(r, statusOutcome(r.status))), ...left.map((r) => toCase(r, "left"))];

// 6. Write.
const byCountry = new Map<string, DecisionCase[]>();
for (const c of cases) {
  const cc = c.country ?? "XX";
  byCountry.set(cc, [...(byCountry.get(cc) ?? []), c]);
}
const exportedAt = new Date().toISOString();
const manifest: Record<string, unknown> = {
  note: "Cases from past review decisions (plan contextual-reader-and-auto-accept.md Part B). Not ground truth: 'left' is a weak 'not accepted' label. Page text is not stored; scripts/dev/score-decisions.mts reads it from the database when asked.",
  reviewer: reviewerEmail,
  window: { from, to },
  exportedAt,
  totals: { cases: cases.length, accounts: accountIds.length, decided: decided.length, left: left.length },
  countries: {} as Record<string, unknown>,
};
const lines = (items: unknown[]) => `[\n${items.map((x) => `    ${JSON.stringify(x)}`).join(",\n")}\n  ]`;
if (!dry) fs.mkdirSync(OUT, { recursive: true });
for (const [cc, list] of [...byCountry].sort()) {
  list.sort((a, b) => (a.accountId ?? "").localeCompare(b.accountId ?? "") || a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id));
  const accs = [...new Set(list.flatMap((c) => (c.accountId ? [c.accountId] : [])))].sort().flatMap((id) => (contexts.has(id) ? [contexts.get(id) as AccountContext] : []));
  const file: DecisionFile = { country: cc, exportedAt, reviewer: reviewerEmail, window: { from, to }, accounts: accs, cases: list };
  const counts: Record<string, Record<string, number>> = {};
  for (const c of list) {
    counts[c.outcome] ??= {};
    const o = counts[c.outcome] as Record<string, number>;
    o[c.question] = (o[c.question] ?? 0) + 1;
  }
  (manifest.countries as Record<string, unknown>)[cc] = { accounts: accs.length, cases: list.length, byOutcome: counts };
  const text = `{\n  "country": ${JSON.stringify(cc)},\n  "exportedAt": ${JSON.stringify(exportedAt)},\n  "reviewer": ${JSON.stringify(reviewerEmail)},\n  "window": ${JSON.stringify(file.window)},\n  "accounts": ${lines(file.accounts)},\n  "cases": ${lines(file.cases)}\n}\n`;
  if (!dry) fs.writeFileSync(path.join(OUT, `${cc.toLowerCase()}.json`), text);
}
if (!dry) fs.writeFileSync(path.join(OUT, "manifest.json"), `${JSON.stringify(manifest, null, 2)}\n`);

// 7. Owner sample: 50 Belgian cases.
const { stratifiedSample } = await import("/Users/flytbasemacbookm5-1/Git/secura-intelligence/src/modules/extraction/evals/decisions-score");
const be = byCountry.get("BE") ?? [];
const sample = stratifiedSample(be, 50, { accepted: 20, edited: 3, rejected: 10, left: 17 });
const ownerSample = {
  instructions: [
    "50 Belgian AI suggestions that Claude (delegated review, 3–12 Nov 2026) accepted, edited, rejected or left undecided.",
    "For each case, open the page, read the words, and set ownerVerdict to \"accept\" (the words on the page state this value about this agency), \"reject\" (they do not, or it is not about this agency), or \"not_sure\".",
    "Leave ownerNote empty or add a short reason. Do not change other fields.",
    "Then run: npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/dev/score-decisions.mts — it reports how often you and Claude agree.",
    "Claude's 'left' means it looked at the account but did not decide this row: compare it to your verdict as 'not accepted'.",
  ],
  createdAt: exportedAt,
  counts: Object.fromEntries(["accepted", "edited", "rejected", "left"].map((o) => [o, sample.filter((c) => c.outcome === o).length])),
  cases: sample.map((c) => ({
    caseId: c.id,
    account: c.accountId ? (contexts.get(c.accountId)?.name ?? null) : null,
    accountId: c.accountId,
    pageUrl: c.page?.url ?? null,
    pageTitle: c.page?.title ?? null,
    pagePublished: c.page?.publishDate ?? null,
    pageTier: c.page?.tier ?? null,
    question: c.question,
    field: c.field,
    value: c.value,
    words: c.words,
    secondReader: c.verdict,
    claudeOutcome: c.outcome,
    claudeReason: c.outcome === "rejected" ? [c.reason, c.reasonNote].filter(Boolean).join(": ") : null,
    ownerVerdict: null,
    ownerNote: "",
  })),
};
// Never overwrite verdicts the owner already filled in (pass --new-sample to replace the file anyway).
const samplePath = path.join(OUT, "owner-sample.json");
const filled = fs.existsSync(samplePath) && (JSON.parse(fs.readFileSync(samplePath, "utf8")) as { cases?: { ownerVerdict?: unknown }[] }).cases?.some((c) => c.ownerVerdict != null);
if (filled && !process.argv.includes("--new-sample")) console.log("owner-sample.json already has owner verdicts: kept as it is");
else if (!dry) fs.writeFileSync(samplePath, `${JSON.stringify(ownerSample, null, 2)}\n`);

console.log(JSON.stringify(manifest.totals), "countries:", byCountry.size, "owner sample:", ownerSample.counts, dry ? "(dry: nothing written)" : `→ ${OUT}`);
