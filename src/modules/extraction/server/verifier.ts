import "server-only";
import { z } from "zod";
import type { Json } from "@/shared/db/types";
import { ANSWER_REJECT_WORDS, checkAnswerSet, type CheckedAnswer } from "../rules/answer-check";
import { limitCrmAnswers } from "../rules/crm-scope";
import { answerSetSchema } from "../rules/answer-schema";
import { aiGroupKey } from "../rules/group-key";
import { foldForMatch } from "../rules/grounding";
import { VERIFIER_JSON_SCHEMA, VERIFIER_JSON_SCHEMA_V2, verifierOutputSchema } from "../rules/reader-output";
import { VERIFIER_V2_FROM_VERSION, verifierUserMessage, verifierVerdictsV2Schema, type AgencyIdentity, type VerifierReason } from "../rules/verifier-input";
import { readSnapshot, type Db } from "./db";
import { livePrompt } from "./prompts";
import { AiOffError, chatJson, modelFor, type AiProviderConfig } from "./provider";
import { loadProofQuoteParams } from "./proof-quote-params";
import { beginRun, finishRun, type DroppedRow } from "./runs";
import { loadPersonCandidates, resolvePagePerson, type PagePerson } from "./page-names";
import { agencyIdentities } from "./verifier-identity";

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
  /** From prompt v2: the reason given with each Wrong / Not supported (empty for v1). */
  reasons: Partial<Record<VerifierReason | "none", number>>;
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
  // A parked suggestion's agency is the name the page used (S-local-16); without it the second reader sees no agency.
  mention: z.object({ raw_text: z.string() }).nullable(),
});

const scalar = (v: unknown): string => (typeof v === "string" || typeof v === "number" ? String(v) : JSON.stringify(v));

export async function verifyPage(db: Db, itemId: string, opts: { config: AiProviderConfig; trigger: "job" | "ui" | "eval" }): Promise<VerifyPageResult> {
  const empty = (status: VerifyPageResult["status"], message: string, runId: string | null = null): VerifyPageResult => ({
    runId,
    status,
    message,
    verdicts: { ok: 0, wrong: 0, notSupported: 0 },
    reasons: {},
    missedProposed: 0,
    dropped: [],
    costUsd: 0,
  });
  const { data: item } = await db.from("source_item").select("id, url, snapshot_path, source_id, capture_kind").eq("id", itemId).maybeSingle();
  if (!item) return empty("failed", "The page was not found.");
  const enabled = await db.rpc("ai_enabled", { p_step: "verifier", p_source_id: item.source_id ?? undefined });
  if (!enabled.data) throw new AiOffError("Verification is switched off.");

  const { data: rows, error } = await db
    .from("research_answer")
    .select("id, account_id, question, field, value, words, person:person(full_name), account:account(canonical_name, country_code), mention:mention!research_answer_mention_id_fkey(raw_text)")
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
  if (!model) throw new AiOffError("AI is not set up for this step. An admin sets it in Settings \u203a AI features.");
  const runId = await beginRun(db, { step: "verifier", promptVersionId: prompt.id, model, sourceItemId: itemId, trigger: opts.trigger });
  const dropped: DroppedRow[] = [];
  // From v2 the second reader is told who each agency is (identity only, never its facts; owner, 18 Nov 2026).
  const v2 = prompt.version >= VERIFIER_V2_FROM_VERSION;
  try {
    const list = proposals.map((p) => ({
      id: p.id,
      // v1 gets exactly what it got before (no name for a parked suggestion); from v2 the name the page used.
      agency: p.account?.canonical_name ?? (v2 ? (p.mention?.raw_text ?? "") : ""),
      question: p.question,
      field: p.field,
      value: scalar(p.value),
      words: p.words,
      person: p.person?.full_name ?? null,
    }));
    let agencies: AgencyIdentity[] = [];
    if (v2) {
      const byId = await agencyIdentities(db, proposals.map((p) => p.account_id).filter((id): id is string => !!id));
      agencies = [...byId.values()];
    }
    const user = verifierUserMessage({ url: item.url, text }, list, { version: prompt.version, agencies });
    const out = await chatJson(
      opts.config,
      { model, system: prompt.body, user, schemaName: "verifier_output", schema: v2 ? VERIFIER_JSON_SCHEMA_V2 : VERIFIER_JSON_SCHEMA, maxTokens: 6000 },
      (raw) => {
        const missed = verifierOutputSchema.shape.missed.parse((raw as { missed?: unknown } | null)?.missed);
        if (!v2) return { ...verifierOutputSchema.parse(raw), missed };
        const verdicts = verifierVerdictsV2Schema.parse((raw as { verdicts?: unknown } | null)?.verdicts);
        return { verdicts, missed };
      },
    );

    const counts = { ok: 0, wrong: 0, notSupported: 0 };
    const reasons: VerifyPageResult["reasons"] = {};
    const ids = new Set(proposals.map((p) => p.id));
    for (const v of out.json.verdicts) {
      if (!ids.has(v.id)) continue;
      // v2 reason in its own column, with this run (S-local-59, approved 18 Nov 2026); v1 verdicts carry the run only.
      const reason = "reason" in v ? (v.reason as VerifierReason | null) : null;
      const { error: e } = await db.rpc("set_answer_verdict", { p_answer_id: v.id, p_verdict: v.verdict, p_note: v.note, p_reason: reason ?? undefined, p_run_id: runId });
      if (e) continue;
      if (v.verdict === "ok") counts.ok++;
      else {
        if (v.verdict === "wrong") counts.wrong++;
        else counts.notSupported++;
        if (v2) reasons[reason ?? "none"] = (reasons[reason ?? "none"] ?? 0) + 1;
      }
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
      // The same person rule as the reader (rules/person-match.ts): this account, or a linked parent / unit in the same
      // country, else the name waits as a person mention with its rows (S-local-71).
      const candidates = people.length ? await loadPersonCandidates(db, account.id) : { country: null, candidates: [] };
      const pagePeople = new Map<string, PagePerson>();
      for (const name of people) pagePeople.set(name, await resolvePagePerson(db, { itemId, pageText: text, name, accountId: account.id, people: candidates }));
      const set = answerSetSchema.parse({
        account: { name: agencyName, country: account.country, nameWords: agencyName, sourceUrl: item.url },
        people: people.map((name) => ({ name, sourceUrl: item.url })),
        answers: missed.map((m) => ({ question: m.question, field: m.field, value: m.value, words: m.words, sourceUrl: item.url, group: `missed-${m.question}`, person: m.person ?? undefined })),
      });
      const check = checkAnswerSet(set, () => text, await loadProofQuoteParams(db));
      for (const r of check.rejected) dropped.push({ question: r.row.question, field: r.row.field, value: scalar(r.row.value), reason: ANSWER_REJECT_WORDS[r.reason], detail: r.detail ?? null });
      // FlytForce calls and notes (S-local-82): agency facts and job roles only, as in the reader.
      const scoped = limitCrmAnswers(check.ok, item.capture_kind);
      for (const d of scoped.dropped) dropped.push({ question: d.row.question, field: d.row.field, value: scalar(d.row.value), reason: d.reason, detail: null });
      const propose = async (row: CheckedAnswer, index: number) => {
        const who = row.question === "people" && row.person ? pagePeople.get(row.person) : undefined;
        if (row.question === "people" && (!who || who.kind === "dropped")) {
          dropped.push({ question: row.question, field: row.field, value: scalar(row.value), reason: who?.kind === "dropped" ? who.reason : "the person is not named on the page", detail: row.person ?? null });
          return;
        }
        const personId = who?.kind === "person" ? who.personId : undefined;
        const personMentionId = who?.kind === "waiting" ? who.mentionId : undefined;
        const personKey = personId ?? (personMentionId ? `m-${personMentionId}` : undefined);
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
          p_person_mention_id: personMentionId,
          // One missed group per question and agency (and per person for people rows), never shared across agencies.
          p_group_key: aiGroupKey({ runId, ownerId: account.id, group: personKey ? `${row.group ?? "missed"}:${personKey}` : (row.group ?? "missed"), index }),
          p_ai_run_id: runId,
          p_verifier_verdict: "missed",
          p_verifier_note: "Found by verification.",
        });
        if (e) dropped.push({ question: row.question, field: row.field, value: scalar(row.value), reason: "could not be proposed", detail: e.message });
        else missedProposed++;
      };
      for (const [index, row] of scoped.ok.entries()) await propose(row, index);
    }

    await finishRun(db, runId, { status: "succeeded", tokensIn: out.tokensIn, tokensOut: out.tokensOut, costUsd: out.costUsd, proposals: missedProposed, dropped });
    return {
      runId,
      status: "succeeded",
      message: `Verification: ${counts.ok} ok, ${counts.wrong} wrong, ${counts.notSupported} not supported, ${missedProposed} missed item${missedProposed === 1 ? "" : "s"} proposed.`,
      verdicts: counts,
      reasons,
      missedProposed,
      dropped,
      costUsd: out.costUsd,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    await finishRun(db, runId, { status: "failed", dropped, error: message });
    return { ...empty("failed", `Verification failed: ${message}`, runId), dropped };
  }
}
