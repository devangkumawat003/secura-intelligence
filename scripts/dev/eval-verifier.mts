/**
 * Second reader: v1 against the v2 draft on the same pages (owner, 18 Nov 2026: "make the second reviewer reliable").
 * Read-only on the database: it reads saved pages and agencies, calls the model in memory and writes NOTHING to the
 * database (no ai_run, no verdict, no proposal). Results go to src/modules/extraction/evals/verifier/.
 *
 * Cases come from the Part B test set (src/modules/extraction/evals/decisions/<cc>.json): AI suggestions on accounts
 * Claude reviewed as the delegated reviewer. Claude's decisions are not ground truth:
 *   - accepted by Claude  → should be ok; a Wrong here is a correct fact the second reader would flag (the number that
 *     loses facts);
 *   - left by Claude      → weak "not accepted"; a Wrong here agrees with Claude, an ok does not prove anything.
 * Each page gets every test-set suggestion on it at once, as the second reader gets every open suggestion on a page.
 *
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/dev/eval-verifier.mts [--pages 60] [--seed 18] [--country BE]
 */
import fs from "node:fs";
import path from "node:path";
import { z } from "zod";
import { jobDb } from "@/modules/collectors/server/db";
import { VERIFIER_JSON_SCHEMA, VERIFIER_JSON_SCHEMA_V2, verifierOutputSchema, verifierUserMessage, verifierVerdictsV2Schema, type AgencyIdentity, type VerifierProposal } from "@/modules/extraction";
import { agencyIdentities, aiProviderConfig, chatJson, modelFor, readSnapshot } from "@/modules/extraction/server";

const args = process.argv.slice(2);
const flag = (name: string) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};
const pageCount = Number(flag("--pages") ?? 60);
const seed = Number(flag("--seed") ?? 18);
const country = flag("--country")?.toUpperCase();
// --unseen: only suggestions Claude decided with no second-reader verdict on show. Claude's review script printed the
// verdict next to each group (scripts/research/review.mts), so on the other cases Claude's labels follow v1's verdict
// and the comparison leans towards v1. A decided row can never get a verdict later (set_answer_verdict: proposed only).
const unseen = args.includes("--unseen");
const tag = flag("--tag");

const ROOT = process.cwd();

// ---- --set: the frozen test set (evals/verifier/cases.json: rejected vs accepted), the gate's measure (19 Nov 2026).
//   eval-verifier.mts --set [--versions 1,2] [--prompt <id>] [--concurrency 3] [--reuse <run.json>] [--record] [--gate] [--tag t]
//   --versions: prompt files prompts/verifier/v<N>.md; --prompt: a prompt_version row (draft or live) by id.
//   --reuse: verdicts of versions already scored in an earlier --set run (same set), so only the new version is called.
//   --record: record each version's score on the prompt_version row with the same body (record_prompt_eval).
//   --gate: exit 1 unless the last version beats the live verifier's recorded score (evals/verifier-score.ts).
// Nothing else is written to the database.
if (args.includes("--set")) {
  const { runVerifierSet } = await import("./eval-verifier-set.mjs");
  await runVerifierSet(args);
  process.exit(0);
}
const SET_DIR = path.join(ROOT, "src/modules/extraction/evals/decisions");
const OUT_DIR = path.join(ROOT, "src/modules/extraction/evals/verifier");
const PROMPTS = path.join(ROOT, "src/modules/extraction/prompts/verifier");

const caseSchema = z.object({
  id: z.string(),
  accountId: z.string().nullable(),
  country: z.string(),
  page: z.object({ id: z.string(), url: z.string(), title: z.string().nullable() }),
  question: z.string(),
  field: z.string(),
  value: z.unknown(),
  words: z.string(),
  outcome: z.enum(["accepted", "edited", "rejected", "left"]),
  verdict: z.string().nullable(),
  personId: z.string().nullable().optional(),
});
type Case = z.infer<typeof caseSchema>;
const scalar = (v: unknown): string => (typeof v === "string" || typeof v === "number" ? String(v) : JSON.stringify(v));

// ---- cases, by page
const cases: Case[] = [];
for (const f of fs.readdirSync(SET_DIR)) {
  if (!/^[a-z]{2}\.json$/.test(f)) continue;
  const d = JSON.parse(fs.readFileSync(path.join(SET_DIR, f), "utf8")) as { cases?: unknown[] };
  for (const raw of d.cases ?? []) {
    const c = caseSchema.parse(raw);
    if (!c.accountId || c.outcome === "rejected") continue; // rejections were dismissed names with no account
    if (country && c.country !== country) continue;
    if (unseen && c.verdict !== null) continue;
    cases.push(c);
  }
}
const byPage = new Map<string, Case[]>();
for (const c of cases) byPage.set(c.page.id, [...(byPage.get(c.page.id) ?? []), c]);

// Seeded shuffle (mulberry32), then pages up to 25 suggestions each (one call per page, as production).
let s = seed >>> 0;
const rand = () => {
  s = (s + 0x6d2b79f5) >>> 0;
  let t = s;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const pageIds = [...byPage.keys()].sort();
for (let i = pageIds.length - 1; i > 0; i--) {
  const j = Math.floor(rand() * (i + 1));
  [pageIds[i], pageIds[j]] = [pageIds[j]!, pageIds[i]!];
}
const chosen = pageIds.filter((id) => (byPage.get(id)?.length ?? 0) <= 25).slice(0, pageCount);
console.log(`${cases.length} cases on ${byPage.size} pages${country ? ` (${country})` : ""}${unseen ? " (no verdict on show when Claude decided)" : ""}; scoring ${chosen.length} pages, ${chosen.reduce((n, id) => n + (byPage.get(id)?.length ?? 0), 0)} cases.`);

// ---- model
const provider = aiProviderConfig();
if (!provider.config) throw new Error(`AI is not configured: ${provider.reason}`);
const model = modelFor(provider.config, "verifier", null);
if (!model) throw new Error("No verifier model is set (AI_MODEL_VERIFIER).");
const prompt = { 1: fs.readFileSync(path.join(PROMPTS, "v1.md"), "utf8"), 2: fs.readFileSync(path.join(PROMPTS, "v2.md"), "utf8") } as const;

type Verdict = { verdict: "ok" | "wrong" | "not_supported" | "none"; reason: string | null; note: string };
type Row = Case & { v1: Verdict; v2: Verdict };
const rows: Row[] = [];
const missed = { 1: 0, 2: 0 };
const failures: string[] = [];
const db = jobDb();
const started = Date.now();

async function run(version: 1 | 2, page: { url: string; text: string }, list: VerifierProposal[], agencies: AgencyIdentity[]) {
  const user = verifierUserMessage(page, list, { version, agencies });
  const out = await chatJson(provider.config!, { model: model!, system: prompt[version], user, schemaName: "verifier_output", schema: version === 2 ? VERIFIER_JSON_SCHEMA_V2 : VERIFIER_JSON_SCHEMA, maxTokens: 6000 }, (raw) => {
    const m = verifierOutputSchema.shape.missed.parse((raw as { missed?: unknown } | null)?.missed);
    if (version === 1) return { verdicts: verifierOutputSchema.parse(raw).verdicts.map((v) => ({ ...v, reason: null as string | null })), missed: m };
    return { verdicts: verifierVerdictsV2Schema.parse((raw as { verdicts?: unknown } | null)?.verdicts), missed: m };
  });
  return out.json;
}

let n = 0;
for (const pageId of chosen) {
  n += 1;
  const pageCases = byPage.get(pageId)!; // safe: chosen comes from byPage's keys
  const { data: item } = await db.from("source_item").select("url, snapshot_path").eq("id", pageId).maybeSingle();
  const text = item ? await readSnapshot(db, item.snapshot_path) : null;
  if (!item || !text) {
    failures.push(`${pageId}: no saved text`);
    continue;
  }
  const idsOnPage = [...new Set(pageCases.map((c) => c.accountId!))]; // safe: cases without an account were left out
  const identity = await agencyIdentities(db, idsOnPage);
  // People rows carry the person's name, as production sends it.
  const personIds = [...new Set(pageCases.map((c) => c.personId).filter((p): p is string => !!p))];
  const names = new Map<string, string>();
  if (personIds.length) {
    const { data: ppl } = await db.from("person").select("id, full_name").in("id", personIds);
    for (const p of ppl ?? []) names.set(p.id, p.full_name);
  }
  const list: VerifierProposal[] = pageCases.map((c) => ({ id: c.id, agency: identity.get(c.accountId!)?.name ?? "", question: c.question, field: c.field, value: scalar(c.value), words: c.words, person: c.personId ? (names.get(c.personId) ?? null) : null })); // safe: accountId set (filtered above)
  try {
    const [a, b] = await Promise.all([run(1, { url: item.url, text }, list, []), run(2, { url: item.url, text }, list, [...identity.values()])]);
    missed[1] += a.missed.length;
    missed[2] += b.missed.length;
    const pick = (out: typeof a, id: string): Verdict => {
      const v = out.verdicts.find((x) => x.id === id);
      return v ? { verdict: v.verdict, reason: v.reason, note: v.note } : { verdict: "none", reason: null, note: "" };
    };
    for (const c of pageCases) rows.push({ ...c, v1: pick(a, c.id), v2: pick(b, c.id) });
    console.log(`${n}/${chosen.length} ${pageId} · ${pageCases.length} cases · ${Math.round((Date.now() - started) / 1000)} s`);
  } catch (err) {
    failures.push(`${pageId}: ${err instanceof Error ? err.message : String(err)}`);
    console.log(`${n}/${chosen.length} ${pageId} failed: ${err instanceof Error ? err.message : String(err)}`);
  }
}

// ---- scores
type Tally = { n: number; ok: number; flagged: number; none: number; reasons: Record<string, number> };
const tally = (list: Row[], v: "v1" | "v2"): Tally => {
  const t: Tally = { n: list.length, ok: 0, flagged: 0, none: 0, reasons: {} };
  for (const r of list) {
    const x = r[v];
    if (x.verdict === "ok") t.ok++;
    else if (x.verdict === "none") t.none++;
    else {
      t.flagged++;
      const k = x.reason ?? (v === "v1" ? x.verdict : "no reason given");
      t.reasons[k] = (t.reasons[k] ?? 0) + 1;
    }
  }
  return t;
};
const pct = (a: number, b: number) => (b ? `${((100 * a) / b).toFixed(1)}%` : "–");
const accepted = rows.filter((r) => r.outcome === "accepted" || r.outcome === "edited");
const left = rows.filter((r) => r.outcome === "left");
const line = (label: string, list: Row[]) => {
  const a1 = tally(list.filter((r) => r.outcome !== "left"), "v1");
  const a2 = tally(list.filter((r) => r.outcome !== "left"), "v2");
  const l1 = tally(list.filter((r) => r.outcome === "left"), "v1");
  const l2 = tally(list.filter((r) => r.outcome === "left"), "v2");
  return `| ${label} | ${a1.n} | ${pct(a1.flagged, a1.n)} | ${pct(a2.flagged, a2.n)} | ${l1.n} | ${pct(l1.flagged, l1.n)} | ${pct(l2.flagged, l2.n)} |`;
};
const questions = [...new Set(rows.map((r) => r.question))].sort();
const reasonsLeft = tally(left, "v2").reasons;
const reasonsAcc = tally(accepted, "v2").reasons;
const changed = rows.filter((r) => r.v1.verdict !== r.v2.verdict);
const day = new Date().toISOString().slice(0, 10) + (tag ? `-${tag}` : "");

const report = [
  `# Second reader: v1 against the v2 draft (${day})`,
  "",
  `Built by \`scripts/dev/eval-verifier.mts\` (seed ${seed}, ${chosen.length} pages${country ? `, ${country}` : ""}${unseen ? ", only suggestions Claude decided with no verdict on show" : ""}). Model \`${model}\` for both. Nothing written to the database.`,
  "",
  "**Read this first.** The labels are Claude's review decisions (delegated review, 1–13 Nov 2026), not the truth. *Flagged* = Wrong or Not supported.",
  "- On suggestions Claude **accepted**, flagged means a probably correct fact the second reader would hold back. **Lower is better.**",
  "- On suggestions Claude **left**, flagged agrees with Claude. Higher is closer to Claude, but \"left\" is not a rejection.",
  "",
  `Scored: ${rows.length} suggestions (${accepted.length} accepted by Claude, ${left.length} left), ${failures.length} page${failures.length === 1 ? "" : "s"} failed.`,
  "",
  "| Question | Accepted by Claude | Flagged by v1 | Flagged by v2 | Left by Claude | Flagged by v1 | Flagged by v2 |",
  "| --- | ---: | ---: | ---: | ---: | ---: | ---: |",
  ...questions.map((q) => line(q, rows.filter((r) => r.question === q))),
  line("ALL", rows),
  "",
  `v2 reasons on suggestions Claude left: ${Object.entries(reasonsLeft).map(([k, v]) => `${k} ${v}`).join(", ") || "none"}.`,
  `v2 reasons on suggestions Claude accepted: ${Object.entries(reasonsAcc).map(([k, v]) => `${k} ${v}`).join(", ") || "none"}.`,
  `No verdict returned: v1 ${tally(rows, "v1").none}, v2 ${tally(rows, "v2").none}.`,
  `Found by the second reader (missed items, not scored): v1 ${missed[1]}, v2 ${missed[2]}.`,
  `Verdict changed from v1 to v2: ${changed.length} of ${rows.length}.`,
  "",
  "## Accepted by Claude, flagged by v2 (correct facts v2 would hold back)",
  "",
  ...accepted
    .filter((r) => r.v2.verdict !== "ok" && r.v2.verdict !== "none")
    .map((r) => `- ${r.country} · ${r.question}.${r.field} = ${scalar(r.value).slice(0, 60)} · v1 ${r.v1.verdict} · **v2 ${r.v2.verdict} (${r.v2.reason ?? "no reason"})**: ${r.v2.note} · words: “${r.words.slice(0, 160)}” · ${r.page.url}`),
  "",
  "## Left by Claude, ok by v1, flagged by v2",
  "",
  ...left
    .filter((r) => r.v1.verdict === "ok" && r.v2.verdict !== "ok" && r.v2.verdict !== "none")
    .map((r) => `- ${r.country} · ${r.question}.${r.field} = ${scalar(r.value).slice(0, 60)} · **v2 ${r.v2.verdict} (${r.v2.reason ?? "no reason"})**: ${r.v2.note} · words: “${r.words.slice(0, 160)}”`),
  "",
  failures.length ? `## Failures\n\n${failures.map((f) => `- ${f}`).join("\n")}` : "",
].join("\n");

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.writeFileSync(path.join(OUT_DIR, `run-${day}.json`), JSON.stringify({ seed, pages: chosen.length, model, rows, missed, failures }, null, 1));
fs.writeFileSync(path.join(OUT_DIR, `report-${day}.md`), report);
console.log(report.split("\n## ")[0]);
