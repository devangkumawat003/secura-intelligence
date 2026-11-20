/** Joins the read-only replays into the Auto-accept preview numbers. Pure file work; no database. */
import fs from "node:fs";
import path from "node:path";
import { rowKind, pageKind, stageKindOf } from "./classify.ts";
import { accountState, currentRuleDecisions, type DecisionCase, type DecisionFile } from "/Users/flytbasemacbookm5-1/Git/secura-intelligence/src/modules/extraction/evals/decisions-score.ts";

const S = path.dirname(new URL(import.meta.url).pathname);
const R = "/Users/flytbasemacbookm5-1/Git/secura-intelligence";
const plan = JSON.parse(fs.readFileSync(`${S}/plan-all.json`, "utf8"));
const all = JSON.parse(fs.readFileSync(`${S}/rows-all.json`, "utf8"));
const names = JSON.parse(fs.readFileSync(`${S}/names-all.json`, "utf8"));
const crit = JSON.parse(fs.readFileSync(`${R}/src/modules/extraction/evals/acceptance/criteria-2026-11-18.json`, "utf8"));
const kindInfo = new Map<string, { choice: string; name: string; what: string; group: string; stage: string | null; count: number }>(crit.kinds.map((k: any) => [k.id, k]));
const choiceOf = (k: string | null) => (k ? (kindInfo.get(k)?.choice ?? "unclassified") : "unclassified");

type DbRow = any;
const rowById = new Map<string, DbRow>(all.rows.map((r: DbRow) => [r.id, r]));
const accountOf = new Map<string, { name: string | null; country: string | null; rank: number }>(plan.order.map((o: any) => [o.accountId, { name: o.name, country: o.country, rank: o.rank }]));

// --- decided twins (any person's decision on the same page + field + value, or same page + words) ---------------
const norm = (s: unknown) => String(typeof s === "string" ? s : JSON.stringify(s ?? "")).normalize("NFKC").toLowerCase().replace(/\s+/g, " ").trim();
const rootOf = (r: DbRow) => r.source_item?.origin_item_id ?? r.source_item_id;
const twins = new Map<string, { status: string; by: string; id: string }[]>();
for (const r of all.rows as DbRow[]) {
  if (!["accepted", "edited", "rejected"].includes(r.status)) continue;
  const by = all.users[r.decided_by] ?? r.decided_by;
  for (const k of [`v|${rootOf(r)}|${r.field}|${norm(r.value)}`, `w|${rootOf(r)}|${r.field}|${norm(r.words)}`]) twins.set(k, [...(twins.get(k) ?? []), { status: r.status, by, id: r.id }]);
}

// --- Measure 2, the recorded review decisions rebuilt today (scratchpad/decisions-today), per country × question -----
const dDir = `${S}/decisions-today`;
const dFiles: DecisionFile[] = fs.readdirSync(dDir).filter((f) => /^[a-z]{2}\.json$/.test(f)).map((f) => JSON.parse(fs.readFileSync(`${dDir}/${f}`, "utf8")));
const leftCaseIds = new Set<string>();
type D1 = { cases: number; wouldAccept: number; faLeft: number; faRejected: number };
const d1 = new Map<string, D1>();
const bump1 = (k: string, f: (x: D1) => void) => { const x = d1.get(k) ?? { cases: 0, wouldAccept: 0, faLeft: 0, faRejected: 0 }; f(x); d1.set(k, x); };
for (const f of dFiles) {
  const byAccount = new Map<string, DecisionCase[]>();
  for (const c of f.cases) {
    if (c.outcome === "left") leftCaseIds.add(c.id);
    if (c.accountId) byAccount.set(c.accountId, [...(byAccount.get(c.accountId) ?? []), c]);
  }
  for (const ctx of f.accounts) {
    const cases = byAccount.get(ctx.accountId) ?? [];
    if (!cases.length) continue;
    const state = accountState(cases, ctx);
    const dec = currentRuleDecisions(state, ctx.accountId);
    const qOf = new Map<string, string>();
    for (const g of state.groups) { for (const a of g.answers) qOf.set(a.id, g.question); if (g.date) qOf.set(g.date.id, g.question); }
    for (const c of cases) {
      const q = qOf.get(c.id) ?? c.question;
      const d = dec.get(c.id);
      for (const k of [`${c.country ?? "XX"}|${q}`, `ALL|${q}`, `${c.country ?? "XX"}|ALL`, "ALL|ALL"]) bump1(k, (x) => {
        x.cases += 1;
        if (d?.accept) { x.wouldAccept += 1; if (c.outcome === "left") x.faLeft += 1; if (c.outcome === "rejected") x.faRejected += 1; }
      });
    }
  }
}

// --- Would-accept rows today ---------------------------------------------------------------------------------------
type Cell = {
  facts: number; rows: number; rejectRows: number; reviewRows: number; unclassifiedRows: number; factsReject: number; factsReview: number;
  stageDiffers: number; unchecked: number; missed: number; ok: number; twinRejected: number; twinAccepted: number; leftByClaude: number; accounts: Set<string>;
  kinds: Record<string, number>;
};
const cells = new Map<string, Cell>();
const cell = (k: string): Cell => {
  let c = cells.get(k);
  if (!c) { c = { facts: 0, rows: 0, rejectRows: 0, reviewRows: 0, unclassifiedRows: 0, factsReject: 0, factsReview: 0, stageDiffers: 0, unchecked: 0, missed: 0, ok: 0, twinRejected: 0, twinAccepted: 0, leftByClaude: 0, accounts: new Set(), kinds: {} }; cells.set(k, c); }
  return c;
};
const wrongExamples: any[] = [];
const reviewExamples: any[] = [];
const rowsOut: any[] = [];
for (const g of plan.groups.filter((x: any) => x.accept)) {
  const acc = accountOf.get(g.accountId);
  const cc = acc?.country ?? "XX";
  const first = rowById.get(g.rows[0]?.id);
  const page = first?.source_item ?? (g.page ? { url: g.page.url, title: g.page.title } : null);
  const pk = pageKind(page);
  const pChoice = choiceOf(pk);
  let factReject = false;
  let factReview = false;
  const keys = [`${cc}|${g.question}`, `ALL|${g.question}`, `${cc}|ALL`, "ALL|ALL"];
  for (const k of keys) { cell(k).facts += 1; cell(k).accounts.add(g.accountId); }
  for (const r of g.rows) {
    const db = rowById.get(r.id);
    const rpage = db?.source_item ?? page;
    const personName = r.personId ? all.people[r.personId] : null;
    const q = r.role === "date" ? "date" : g.question;
    const kind = rowKind({ question: q, field: r.field, value: r.value, words: r.words, personName }, rpage);
    let choice = choiceOf(kind);
    if (pChoice === "reject") choice = "reject";
    else if (pChoice === "review" && choice !== "reject") choice = "review";
    let stageDiff = false;
    if (q === "stage" && kind) {
      const want = stageKindOf(r.words, rpage?.title ?? "").stage;
      if (want && want !== "as_words" && kindInfo.get(kind)?.choice === "accept" && String(r.value) !== want) stageDiff = true;
    }
    const tw = [...(twins.get(`v|${db ? rootOf(db) : r.sourceItemId}|${r.field}|${norm(r.value)}`) ?? []), ...(twins.get(`w|${db ? rootOf(db) : r.sourceItemId}|${r.field}|${norm(r.words)}`) ?? [])].filter((t) => t.id !== r.id);
    const twinRej = tw.some((t) => t.status === "rejected");
    const twinAcc = !twinRej && tw.some((t) => t.status !== "rejected");
    const left = leftCaseIds.has(r.id);
    for (const k of keys) {
      const c = cell(k);
      c.rows += 1;
      if (choice === "reject") c.rejectRows += 1;
      else if (choice === "review") c.reviewRows += 1;
      else if (choice === "unclassified") c.unclassifiedRows += 1;
      if (stageDiff) c.stageDiffers += 1;
      if (r.verdict === null) c.unchecked += 1;
      else if (r.verdict === "missed") c.missed += 1;
      else if (r.verdict === "ok") c.ok += 1;
      if (twinRej) c.twinRejected += 1;
      if (twinAcc) c.twinAccepted += 1;
      if (left) c.leftByClaude += 1;
      const kk = `${kind ?? "none"}${pChoice !== "accept" ? `+${pk}` : ""}`;
      c.kinds[kk] = (c.kinds[kk] ?? 0) + 1;
    }
    if (choice === "reject") factReject = true;
    if (choice === "review") factReview = true;
    const rec = {
      rowId: r.id, accountId: g.accountId, account: acc?.name, country: cc, question: g.question, role: r.role, field: r.field, value: r.value, words: r.words,
      verdict: r.verdict, kind, pageKind: pk, choice, stageDiffers: stageDiff, twin: twinRej ? "rejected" : twinAcc ? "accepted" : null, leftByClaude: left, page: rpage?.url ?? null, pageTitle: rpage?.title ?? null, factKey: g.key,
    };
    rowsOut.push(rec);
    if (choice === "reject") wrongExamples.push(rec);
    else if (choice === "review") reviewExamples.push(rec);
  }
  for (const k of keys) { if (factReject) cell(k).factsReject += 1; else if (factReview) cell(k).factsReview += 1; }
}

// --- Starvation: the job's 25-account window, run after run ----------------------------------------------------------
const byAcc = new Map<string, any[]>();
for (const g of plan.groups) byAcc.set(g.accountId, [...(byAcc.get(g.accountId) ?? []), g]);
const eligibleAccounts = [...byAcc].filter(([, gs]) => gs.some((g) => g.accept)).map(([a]) => a);
const state = new Map<string, any[]>([...byAcc].map(([a, gs]) => [a, gs.map((g) => ({ ...g }))]));
const minOf = (gs: any[]) => gs.filter((g) => !g.done).flatMap((g) => g.rows.map((r: any) => r.createdAt)).sort()[0] ?? null;
const runs: { run: number; accounts: number; withEligible: number; facts: number; cumulativeAccounts: number }[] = [];
const reached = new Set<string>();
for (let run = 1; run <= 60; run++) {
  const open = [...state].map(([a, gs]) => ({ a, m: minOf(gs) })).filter((x) => x.m).sort((x, y) => (x.m < y.m ? -1 : x.m > y.m ? 1 : 0)).slice(0, 25);
  let facts = 0;
  let withEligible = 0;
  for (const { a } of open) {
    const gs = state.get(a) as any[];
    const el = gs.filter((g) => g.accept && !g.done);
    if (el.length) withEligible += 1;
    for (const g of el) { g.done = true; facts += 1; reached.add(a); }
  }
  runs.push({ run, accounts: open.length, withEligible, facts, cumulativeAccounts: reached.size });
  if (facts === 0) break;
}
const totalEligibleFacts = plan.groups.filter((g: any) => g.accept).length;
const firstWindow = plan.order.slice(0, 25).map((o: any) => o.accountId);
const firstWindowFacts = plan.groups.filter((g: any) => g.accept && firstWindow.includes(g.accountId)).length;

// --- Names -----------------------------------------------------------------------------------------------------------
const nameTally: Record<string, Record<string, number>> = {};
let parkedBehindLinks = 0;
for (const r of names.results) {
  const cc = r.country ?? "XX";
  nameTally[cc] ??= {};
  (nameTally[cc] as Record<string, number>)[r.decision] = ((nameTally[cc] as Record<string, number>)[r.decision] ?? 0) + 1;
  if (r.decision === "would link") parkedBehindLinks += r.parked;
}
const nameWindow = names.results.slice(0, 50);
const nameWindowLinks = nameWindow.filter((r: any) => r.decision === "would link").length;
const allLinks = names.results.filter((r: any) => r.decision === "would link");

// --- Output ----------------------------------------------------------------------------------------------------------
const pct = (a: number, b: number) => (b ? Math.round((a / b) * 1000) / 10 : null);
const cellRows = [...cells].map(([k, c]) => {
  const [country, question] = k.split("|");
  const d = d1.get(k);
  return {
    country, question, accounts: c.accounts.size, facts: c.facts, rows: c.rows,
    criteriaRejectRows: c.rejectRows, criteriaRejectPct: pct(c.rejectRows, c.rows), criteriaReviewRows: c.reviewRows, criteriaReviewPct: pct(c.reviewRows, c.rows), unclassifiedRows: c.unclassifiedRows,
    factsWithRejectRow: c.factsReject, factsRejectPct: pct(c.factsReject, c.facts), stageDiffersRows: c.stageDiffers,
    decisions: d ? { cases: d.cases, wouldAccept: d.wouldAccept, falseAccepts: d.faLeft + d.faRejected, left: d.faLeft, rejected: d.faRejected, wrongPct: pct(d.faLeft + d.faRejected, d.wouldAccept), rejectedPct: pct(d.faRejected, d.wouldAccept) } : null,
    secondReader: { ok: c.ok, missed: c.missed, unchecked: c.unchecked, uncheckedPct: pct(c.unchecked, c.rows), missedPct: pct(c.missed, c.rows) },
    twins: { rejected: c.twinRejected, accepted: c.twinAccepted }, leftByClaude: c.leftByClaude, kinds: c.kinds,
  };
});
const result = {
  generatedAt: new Date().toISOString(),
  inputs: { planAt: plan.at, accountsWithOpenAi: plan.accountsTotal, namesAt: names.at },
  cells: cellRows,
  starvation: { maxAccounts: 25, accountsWithOpenAi: plan.accountsTotal, accountsWithEligible: eligibleAccounts.length, totalEligibleFacts, firstWindowFacts, runs, namesPending: names.pending, nameWindow: 50, nameWindowLinks, namesWouldLinkTotal: allLinks.length, parkedBehindLinks },
  names: { tally: nameTally, wouldLink: allLinks },
  wrongExamples, reviewExamples: reviewExamples.slice(0, 200), rows: rowsOut,
};
fs.writeFileSync(`${S}/analysis.json`, JSON.stringify(result, null, 1));
const show = (k: string) => { const c = cellRows.find((x) => `${x.country}|${x.question}` === k); return c ? JSON.stringify({ facts: c.facts, rows: c.rows, rej: c.criteriaRejectPct, rev: c.criteriaReviewPct, dec: c.decisions?.wrongPct, decN: c.decisions?.wouldAccept, unchk: c.secondReader.uncheckedPct }) : "-"; };
console.log("ALL", show("ALL|ALL"));
for (const q of ["stage", "money", "people", "dock"]) console.log(q, show(`ALL|${q}`));
console.log("runs", JSON.stringify(runs.slice(0, 5)), "eligible accounts", eligibleAccounts.length, "facts", totalEligibleFacts);
console.log("names", names.pending, "would link", allLinks.length, "window links", nameWindowLinks);
