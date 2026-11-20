/**
 * The eval runner (FR-AIC-7/8): scores a prompt version on the test set and
 * records the score on the version. With --gate it exits 1 unless the
 * candidate passes (FR-AIC-8). Nothing is proposed to the app.
 *
 *   npm run eval                              (the live reader prompt)
 *   npm run eval -- --prompt <id>             (a draft reader version)
 *   npm run eval:gate -- --prompt <id>        (exit 1 unless it beats the live one)
 *   npm run eval -- [--scorer 1|2|3] [--concurrency N] [--limit N] [--save-raw <dir> | --from-raw <dir>]
 *       scorer 3 (default since 19 Nov 2026; scorer 2 + checkQuote and invented = not stated or contradicting gold)
 *       scorer 2: only the case's own agency, dock-scope overstatement, coarser dates
 *       match (evals/score.ts). The score records `scorer` and `goldVersion`; the live version's score is replaced
 *       only when it was made by another scorer or test set (re-baselining, so the gate compares like with like).
 *       --limit N scores the first N pages only and records nothing.
 *       --save-raw <dir> keeps each page's raw model output; --from-raw <dir> scores those again (no model call,
 *       nothing recorded), e.g. after a scorer change.
 *   npm run eval -- --gold <cases.json> [--questions dock] [--canonical-dock]
 *       another test set in the gold format (e.g. evals/dock/cases.json, the dock set of 19 Nov 2026), scored only on
 *       the listed questions; --canonical-dock compares dock rows on the product's name (evals/dock-canonical.ts).
 *       Never recorded and never a gate (the gate compares only scores on gold/cases.json).
 *   npm run eval -- --step kundli [--prompt <id>]
 *       one trial Kundli per test-set agency, scored by the automatic checks
 *       (every fact line cited, quotes found, nothing deployed from future
 *       intent). A person must also mark a trial reviewed in Settings › AI ›
 *       Prompts before the version can go live.
 *   npm run eval -- --step account_brief [--prompt <id>] [--gate]
 *       (also signal_summary, contact_summary, country_summary, event_why_go, event_synopsis, personal_fields; V7-10, S-local-91)
 *       the AI text steps on their gold sets (evals/<step>/cases.json, built from real accepted facts with
 *       scripts/dev/eval-text-build.ts): 100% citations valid, 0 uncited sentences, limits kept, no invented refs.
 */
import { evalKundli, evalReader, loadPromptVersion, loadGold, parseStoredReaderScore, readerGate, storedReaderScore } from "../server/eval";
import { SCORER_VERSION, sameScale, type ScorerVersion } from "./score";
import { loadEnv, serviceClient } from "../../../../scripts/seed/lib";

async function main() {
  const args = process.argv.slice(2);
  const gate = args.includes("--gate");
  const arg = (name: string) => (args.includes(name) ? (args[args.indexOf(name) + 1] ?? null) : null);
  const promptId = arg("--prompt");
  const stepArg = arg("--step");
  const { AI_TEXT_STEPS } = await import("../rules/ai-text");
  const textStep = (AI_TEXT_STEPS as readonly string[]).includes(stepArg ?? "") ? (stepArg as (typeof AI_TEXT_STEPS)[number]) : null;
  const step = textStep ?? (stepArg === "kundli" ? "kundli" : "reader");

  const { aiProviderConfig, modelFor } = await import("../server/provider");
  const provider = aiProviderConfig();
  if (!provider.config) throw new Error(provider.reason);
  const db = serviceClient(loadEnv());

  if (!promptId) {
    // Seeds the step's first version from prompts/<step>/v1.md when none is live yet.
    const { livePrompt } = await import("../server/prompts");
    await livePrompt(db, step);
  }
  const candidate = await loadPromptVersion(db, step, promptId);
  if (!candidate) {
    throw new Error(promptId ? "That prompt version was not found." : `No live ${step} prompt yet: use the feature once (or draft a version in Settings › AI › Prompts) and pass --prompt <id>.`);
  }
  const model = modelFor(provider.config, textStep ?? (step === "kundli" ? "research" : "reader"), candidate.model);
  if (!model) throw new Error("No model configured (AI_MODEL_READER / AI_MODEL_AGENT).");
  if (textStep) {
    const { evalText } = await import("../server/ai-text/eval");
    console.log(`Eval: ${candidate.label} on the ${textStep} gold set with ${model}`);
    const score = await evalText(provider.config, model, textStep, candidate.body, (l) => console.log(l));
    console.log("\nScore:", score);
    const rec = await db.rpc("record_prompt_eval", { p_id: candidate.id, p_score: score });
    console.log(rec.error ? `could not record the score: ${rec.error.message}` : `Recorded on ${candidate.label}.`);
    console.log(score.gatePassed ? "GATE: pass" : `GATE: fail — ${score.why.join("; ")}`);
    if (gate && !score.gatePassed) process.exit(1);
    return;
  }
  const goldFile = arg("--gold") ?? undefined;
  const questions = arg("--questions")?.split(",").filter(Boolean);
  const gold = loadGold(goldFile);
  console.log(`Eval: ${candidate.label} on ${gold.cases.length} ${goldFile ? `pages of ${goldFile}` : "test-set pages"}${questions ? ` (${questions.join(", ")} only)` : ""} with ${model}`);

  if (step === "kundli") {
    const score = await evalKundli(provider.config, model, candidate.body, (l) => console.log(l));
    console.log("\nScore:", score);
    const rec = await db.rpc("record_prompt_eval", { p_id: candidate.id, p_score: score });
    console.log(rec.error ? `could not record the score: ${rec.error.message}` : `Recorded on ${candidate.label}.`);
    console.log(score.gatePassed ? "CHECKS: pass (a person must still mark a trial reviewed)" : `CHECKS: fail — ${score.why.join("; ")}`);
    if (gate && !score.gatePassed) process.exit(1);
    return;
  }

  const scorerArg = Number(arg("--scorer") ?? SCORER_VERSION);
  if (scorerArg !== 1 && scorerArg !== 2 && scorerArg !== 3) throw new Error("--scorer is 1, 2 or 3");
  const scorer = scorerArg as ScorerVersion;
  const concurrency = Math.max(1, Number(arg("--concurrency") ?? 1) || 1);
  const limit = arg("--limit") ? Number(arg("--limit")) : undefined;
  const saveRawDir = arg("--save-raw") ?? undefined;
  const fromRawDir = arg("--from-raw") ?? undefined;
  const total = await evalReader(provider.config, model, candidate.body, (l) => console.log(l), { scorer, concurrency, limit, saveRawDir, fromRawDir, goldFile, questions, canonicalDock: args.includes("--canonical-dock") });
  const summary = storedReaderScore(total);
  console.log("\nScore:", summary);
  const failed = (total.failedCases ?? 0) > 0;
  if (goldFile || questions) {
    console.log(`Scored ${goldFile ?? "the test set"}${questions ? ` on ${questions.join(", ")} only` : ""}: nothing recorded, no gate.`);
    return;
  }
  if (limit) {
    console.log(`Only ${limit} pages scored: nothing recorded.`);
  } else if (fromRawDir) {
    console.log(`Scored saved outputs from ${fromRawDir}: nothing recorded (record averages with scripts/dev/eval-record-average.mts).`);
  } else if (failed) {
    console.log(`Not recorded: ${total.failedCases} page${total.failedCases === 1 ? "" : "s"} failed (the model call did not finish). Run it again.`);
  } else if (candidate.status === "live" && candidate.eval_score) {
    const stored = parseStoredReaderScore(candidate.eval_score);
    if (stored && sameScale(stored, summary)) {
      // The live version's recorded score is the gate's baseline: never overwrite it on the same scale. Compare
      // instead (the drift check).
      const g = readerGate(total, candidate.eval_score);
      console.log("Recorded score (baseline, kept):", candidate.eval_score);
      console.log(g.ok ? "Same or better than recorded." : `Lower than recorded: ${g.why.join("; ")}`);
    } else {
      // Another scorer or test set: the old baseline no longer compares with new candidates. Re-baseline, keeping
      // the old score inside the new one.
      const rec = await db.rpc("record_prompt_eval", { p_id: candidate.id, p_score: { ...summary, previous: candidate.eval_score } });
      console.log(rec.error ? `could not record the score: ${rec.error.message}` : `Re-baselined ${candidate.label} (scorer ${summary.scorer}, test set ${summary.goldVersion}); the old score is kept as "previous".`);
    }
  } else {
    const rec = await db.rpc("record_prompt_eval", { p_id: candidate.id, p_score: summary });
    console.log(rec.error ? `could not record the score: ${rec.error.message}` : `Recorded on ${candidate.label}.`);
  }
  if (gate) {
    const live = candidate.status === "live" ? null : (await loadPromptVersion(db, "reader", null))?.eval_score;
    const g = readerGate(total, live ?? null);
    console.log(g.ok ? "GATE: pass" : `GATE: fail — ${g.why.join("; ")}`);
    if (!g.ok) process.exit(1);
  }
}

main().catch((err: unknown) => {
  console.error(err);
  process.exit(1);
});
