import "server-only";
import { z } from "zod";
import type { Json } from "@/shared/db/types";
import { ANSWER_REJECT_WORDS, checkAnswerSet, type CheckedAnswer } from "../rules/answer-check";
import { answerSetSchema } from "../rules/answer-schema";
import { foldForMatch } from "../rules/grounding";
import { VERIFIER_JSON_SCHEMA, verifierOutputSchema } from "../rules/reader-output";
import { readSnapshot, type Db } from "./db";
import { livePrompt } from "./prompts";
import { AiOffError, chatJson, modelFor, type AiProviderConfig } from "./provider";
import { beginRun, finishRun, type DroppedRow } from "./runs";

/**
 * The second reviewer (P10a): a plain call with a different prompt (and
 * optionally a different model) that marks each open AI proposal on a page
 * ok / wrong / not_supported with a note, and lists what the reader missed.
 * Verdicts are hints on the review screen; missed items go through the same
 * grounding checks and become proposals flagged "found by the second reader".
 */
export type VerifyPageResult = {
  runId: string | null;
  status: "succeeded" | "failed" | "skipped";
  message: string;
  verdicts: { ok: number; wrong: number; notSupported: number };
  missedProposed: number;
  dropped: DroppedRow[];
  costUsd: number;
};

const proposalRow = z.object({
  id: z.uuid(),
  // Parked suggestions (S-local-16) wait under a name and have no account yet.
  account_id: z.uuid().nullable(),
  question: z.string(),
  field: z.string(),
  value: z.unknown(),
  words: z.string(),
  person: z.object({ full_name: z.string() }).nullable(),
  account: z.object({ canonical_name: z.string(), country_code: z.string().nullable() }).nullable(),
});

const scalar = (v: unknown): string => (typeof v === "string" || typeof v === "number" ? String(v) : JSON.stringify(v));

export async function verifyPage(db: Db, itemId: string, opts: { config: AiProviderConfig; trigger: "job" | "ui" | "eval" }): Promise<VerifyPageResult> {
  const empty = (status: VerifyPageResult["status"], message: string, runId: string | null = null): VerifyPageResult => ({
    runId,
    status,
    message,
    verdicts: { ok: 0, wrong: 0, notSupported: 0 },
    missedProposed: 0,
    dropped: [],
    costUsd: 0,
  });
  const { data: item } = await db.from("source_item").select("id, url, snapshot_path, source_id").eq("id", itemId).maybeSingle();
  if (!item) return empty("failed", "The page was not found.");
  const enabled = await db.rpc("ai_enabled", { p_step: "verifier", p_source_id: item.source_id ?? undefined });
  if (!enabled.data) throw new AiOffError("The second reviewer is switched off.");

  const { data: rows, error } = await db
    .from("research_answer")
    .select("id, account_id, question, field, value, words, person:person(full_name), account:account(canonical_name, country_code)")
    .eq("source_item_id", itemId)
    .eq("origin", "ai")
    .eq("status", "proposed")
    .is("verifier_verdict", null)
    .limit(200);
  if (error) return empty("failed", `Could not load the proposals: ${error.message}`);
  const proposals = z.array(proposalRow).parse(rows ?? []);
  const text = await readSnapshot(db, item.snapshot_path);
  if (!text) return empty("skipped", "The page has no saved text.");

  const prompt = await livePrompt(db, "verifier");
  const model = modelFor(opts.config, "verifier", prompt.model);
  if (!model) throw new AiOffError("No verifier model is set (AI_MODEL_VERIFIER).");
  const runId = await beginRun(db, { step: "verifier", promptVersionId: prompt.id, model, sourceItemId: itemId, trigger: opts.trigger });
  const dropped: DroppedRow[] = [];
  try {
    const list = proposals.map((p) => ({
      id: p.id,
      agency: p.account?.canonical_name ?? "",
      question: p.question,
      field: p.field,
      value: scalar(p.value),
      words: p.words,
      person: p.person?.full_name ?? null,
    }));
    const user = [`PAGE URL: ${item.url}`, "", "PROPOSALS:", JSON.stringify(list, null, 1), "", "PAGE TEXT:", text.slice(0, 60_000)].join("\n");
    const out = await chatJson(opts.config, { model, system: prompt.body, user, schemaName: "verifier_output", schema: VERIFIER_JSON_SCHEMA, maxTokens: 6000 }, (raw) =>
      verifierOutputSchema.parse(raw),
    );

    const counts = { ok: 0, wrong: 0, notSupported: 0 };
    const ids = new Set(proposals.map((p) => p.id));
    for (const v of out.json.verdicts) {
      if (!ids.has(v.id)) continue;
      const { error: e } = await db.rpc("set_answer_verdict", { p_answer_id: v.id, p_verdict: v.verdict, p_note: v.note });
      if (e) continue;
      if (v.verdict === "ok") counts.ok++;
      else if (v.verdict === "wrong") counts.wrong++;
      else counts.notSupported++;
    }

    // Missed items: only for agencies the page's proposals already name (no new records, FR-SIG-9).
    const accountByName = new Map<string, { id: string; country: string }>();
    for (const p of proposals) if (p.account && p.account_id) accountByName.set(foldForMatch(p.account.canonical_name), { id: p.account_id, country: p.account.country_code ?? "ZZ" });
    let missedProposed = 0;
    const byAgency = new Map<string, typeof out.json.missed>();
    for (const m of out.json.missed) {
      const list = byAgency.get(m.agency) ?? [];
      list.push(m);
      byAgency.set(m.agency, list);
    }
    for (const [agencyName, missed] of byAgency) {
      const account = accountByName.get(foldForMatch(agencyName));
      if (!account) {
        for (const m of missed) dropped.push({ question: m.question, field: m.field, value: scalar(m.value), reason: "names an agency the page's proposals do not", detail: agencyName });
        continue;
      }
      const people = [...new Set(missed.map((m) => m.person).filter((p): p is string => !!p))];
      const personIds = new Map<string, string>();
      for (const name of people) {
        const { data: ppl } = await db.from("employment").select("person_id, person(full_name, merged_into_id)").eq("account_id", account.id).is("end_date", null).limit(200);
        const hit = (ppl ?? []).find((e) => {
          const p = e.person as { full_name: string; merged_into_id: string | null } | null;
          return p && p.merged_into_id === null && foldForMatch(p.full_name) === foldForMatch(name);
        });
        if (hit) personIds.set(name, hit.person_id);
      }
      const set = answerSetSchema.parse({
        account: { name: agencyName, country: account.country, nameWords: agencyName, sourceUrl: item.url },
        people: people.map((name) => ({ name, sourceUrl: item.url })),
        answers: missed.map((m) => ({ question: m.question, field: m.field, value: m.value, words: m.words, sourceUrl: item.url, group: `missed-${m.question}`, person: m.person ?? undefined })),
      });
      const check = checkAnswerSet(set, () => text);
      for (const r of check.rejected) dropped.push({ question: r.row.question, field: r.row.field, value: scalar(r.row.value), reason: ANSWER_REJECT_WORDS[r.reason], detail: r.detail ?? null });
      const propose = async (row: CheckedAnswer) => {
        const personId = row.question === "people" && row.person ? personIds.get(row.person) : undefined;
        if (row.question === "people" && !personId) {
          dropped.push({ question: row.question, field: row.field, value: scalar(row.value), reason: "the person is not matched yet", detail: row.person ?? null });
          return;
        }
        const value: Json = row.value;
        const { error: e } = await db.rpc("propose_answer", {
          p_account_id: account.id,
          p_question: row.question,
          p_field: row.field,
          p_value: value,
          p_words: row.quote,
      p_words_en: row.wordsEnglish ?? undefined,
          p_source_item_id: itemId,
          p_quote_start: row.start,
          p_quote_end: row.end,
          p_origin: "ai",
          p_person_id: personId,
          p_group_key: `ai:${runId}:${row.group ?? "missed"}`,
          p_ai_run_id: runId,
          p_verifier_verdict: "missed",
          p_verifier_note: "Found by the second reader.",
        });
        if (e) dropped.push({ question: row.question, field: row.field, value: scalar(row.value), reason: "could not be proposed", detail: e.message });
        else missedProposed++;
      };
      for (const row of check.ok) await propose(row);
    }

    await finishRun(db, runId, { status: "succeeded", tokensIn: out.tokensIn, tokensOut: out.tokensOut, costUsd: out.costUsd, proposals: missedProposed, dropped });
    return {
      runId,
      status: "succeeded",
      message: `Second reader: ${counts.ok} ok, ${counts.wrong} wrong, ${counts.notSupported} not supported, ${missedProposed} missed item${missedProposed === 1 ? "" : "s"} proposed.`,
      verdicts: counts,
      missedProposed,
      dropped,
      costUsd: out.costUsd,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    await finishRun(db, runId, { status: "failed", dropped, error: message });
    return { ...empty("failed", `The second reader failed: ${message}`, runId), dropped };
  }
}
