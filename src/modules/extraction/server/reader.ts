import { countryFromUrl } from "../rules/country-from-url";
import "server-only";
import { z } from "zod";
import type { Json } from "@/shared/db/types";
import { ANSWER_REJECT_WORDS, checkAnswerSet, type CheckedAnswer } from "../rules/answer-check";
import { IMAGE_DROP_WORDS, limitImageAnswers } from "../rules/image-answers";
import { aiGroupKey, aiGroupOwner } from "../rules/group-key";
import { NOT_AGENCY_WORDS, notAgencyKind } from "../rules/not-agency";
import { escapeLike } from "../rules/person-match";
import { checkQuote } from "../rules/quote-check";
import { isCrmCaptureKind, limitCrmAnswers } from "../rules/crm-scope";
import {
  READER_IMAGES_FROM_VERSION,
  READER_JSON_SCHEMA,
  READER_JSON_SCHEMA_WITH_IMAGES,
  READER_VOCAB_NOTE,
  readerAgencyToAnswerSet,
  readerOutputSchema,
  readerUserMessage,
} from "../rules/reader-output";
import { readSnapshot, type Db } from "./db";
import { loadPageImages } from "./page-images";
import { loadPersonCandidates, markName, resolvePagePerson } from "./page-names";
import { livePrompt } from "./prompts";
import { AiOffError, chatJson, modelFor, type AiProviderConfig } from "./provider";
import { loadProofQuoteParams } from "./proof-quote-params";
import { beginRun, finishRun, type DroppedRow } from "./runs";

/**
 * The page reader (P10a): one saved page per call, no tools. The model
 * returns answers in the answer format; the same grounding checks as the
 * import run; an agency links only when we already hold it (exact website
 * or name, through add_mention), else its name waits in To do › New
 * agencies; people link only within the agency (or its parent / units in the same
 * country) by exact name, else their name waits in Match review with its rows; every passing
 * row becomes a proposal through propose_answer (origin ai, with the run).
 * Nothing is created, nothing is accepted (FR-SIG-9, FR-AIC-3/4).
 */
export type ReadPageResult = {
  runId: string | null;
  status: "succeeded" | "failed" | "skipped";
  message: string;
  proposals: number;
  dropped: DroppedRow[];
  agencies: { name: string; accountId: string | null; proposals: number; waiting: boolean }[];
  tokensIn: number;
  tokensOut: number;
  costUsd: number;
};

const itemRow = z.object({
  id: z.uuid(),
  url: z.string(),
  title: z.string().nullable(),
  snapshot_path: z.string().nullable(),
  source_id: z.uuid().nullable(),
  language: z.string().nullable(),
  capture_kind: z.string().nullable().default(null),
});

const MAX_PAGE_CHARS = 60_000;

/**
 * The list of accounts that reader v1 and v2 were written for. From reader v3 on (owner, 4 Nov 2026) the reader gets
 * the page only (`readerUserMessage`); remove this once v3 is live.
 */
const PAGE_ONLY_FROM_VERSION = 3;

async function universeHint(db: Db): Promise<string> {
  const [{ data }, { data: aliases }] = await Promise.all([
    db.from("account").select("id, canonical_name, native_name, country_code").is("merged_into_id", null).order("canonical_name").limit(400),
    db.from("account_alias").select("account_id, alias").in("alias_type", ["native", "as_written", "abbreviation", "translation"]).order("id").limit(1000),
  ]);
  const byAccount = new Map<string, Set<string>>();
  for (const a of aliases ?? []) {
    const set = byAccount.get(a.account_id) ?? new Set<string>();
    set.add(a.alias);
    byAccount.set(a.account_id, set);
  }
  const names = (data ?? []).map((a) => {
    const extra = [a.native_name, ...(byAccount.get(a.id) ?? [])].filter((n): n is string => !!n && n !== a.canonical_name);
    return `${a.canonical_name}${a.country_code ? ` (${a.country_code})` : ""}${extra.length ? ` [also: ${[...new Set(extra)].slice(0, 4).join(", ")}]` : ""}`;
  });
  return names.length ? names.join("; ") : "(none yet)";
}

/** Does an account we hold already carry this exact name (any alias)? A person made it an account; respect that. */
async function heldAccountNamed(db: Db, names: string[]): Promise<boolean> {
  for (const name of names) {
    const { data } = await db.from("account_alias").select("account_id").ilike("alias", escapeLike(name)).limit(1);
    if (data && data.length > 0) return true;
  }
  return false;
}

/** The country of the account a saved CRM record belongs to (S-local-82), or null. */
async function crmRecordCountry(db: Db, itemId: string): Promise<string | null> {
  const { data, error } = await db.from("crm_record_item").select("account:account_id(country_code)").eq("source_item_id", itemId).limit(1).maybeSingle();
  if (error) throw new Error(`crm_record_item: ${error.message}`);
  const code = (data?.account as { country_code: string | null } | null)?.country_code ?? null;
  return code && /^[A-Z]{2}$/.test(code) ? code : null;
}

export async function readPage(db: Db, itemId: string, opts: { config: AiProviderConfig; trigger: "job" | "ui" | "eval" }): Promise<ReadPageResult> {
  const empty = (status: ReadPageResult["status"], message: string, runId: string | null = null): ReadPageResult => ({
    runId,
    status,
    message,
    proposals: 0,
    dropped: [],
    agencies: [],
    tokensIn: 0,
    tokensOut: 0,
    costUsd: 0,
  });
  const { data: itemData, error: itemError } = await db.from("source_item").select("id, url, title, snapshot_path, source_id, language, capture_kind").eq("id", itemId).maybeSingle();
  if (itemError || !itemData) return empty("failed", "The page was not found.");
  const item = itemRow.parse(itemData);

  const enabled = await db.rpc("ai_enabled", { p_step: "reader", p_source_id: item.source_id ?? undefined });
  if (enabled.error) return empty("failed", `Could not read the switches: ${enabled.error.message}`);
  if (!enabled.data) throw new AiOffError("The page reader is switched off.");

  const text = await readSnapshot(db, item.snapshot_path);
  if (!text) return empty("skipped", "The page has no saved text.");

  const prompt = await livePrompt(db, "reader");
  const model = modelFor(opts.config, "reader", prompt.model);
  if (!model) throw new AiOffError("AI is not set up for this step. An admin sets it in Settings \u203a AI features.");

  const runId = await beginRun(db, { step: "reader", promptVersionId: prompt.id, model, sourceItemId: item.id, trigger: opts.trigger });
  const dropped: DroppedRow[] = [];
  try {
    const pageOnly = prompt.version >= PAGE_ONLY_FROM_VERSION;
    // Images (S-local-53): a reader prompt from v5 on also reads the page's kept images and video frames, each its
    // own saved item; older prompts get the page exactly as before.
    const imagesOn = prompt.version >= READER_IMAGES_FROM_VERSION;
    const images = imagesOn ? await loadPageImages(db, item.id) : [];
    const imageUrls = images.map((i) => i.url);
    const itemOfUrl = new Map([[item.url, { id: item.id, text }], ...images.map((i) => [i.url, { id: i.id, text: i.text }] as const)]);
    const page = text.length > MAX_PAGE_CHARS ? `${text.slice(0, MAX_PAGE_CHARS)}\n\n[page cut after ${MAX_PAGE_CHARS} characters]` : text;
    const user = pageOnly
      ? readerUserMessage({ url: item.url, title: item.title, text }, images)
      : [`PAGE URL: ${item.url}`, `PAGE TITLE: ${item.title ?? ""}`, `AGENCIES WE ALREADY TRACK: ${await universeHint(db)}`, READER_VOCAB_NOTE, "", "PAGE TEXT:", page].join("\n");
    const out = await chatJson(opts.config, { model, system: prompt.body, user, schemaName: "reader_output", schema: imagesOn ? READER_JSON_SCHEMA_WITH_IMAGES : READER_JSON_SCHEMA, maxTokens: 6000 }, (raw) =>
      readerOutputSchema.parse(raw),
    );

    let proposals = 0;
    const agencies: ReadPageResult["agencies"] = [];
    const proofParams = await loadProofQuoteParams(db);
    // The page's country: its website ending (politiet.no → NO), else a region in its language tag (pt-PT → PT), else unknown.
    const langRegion = /^[a-z]{2,3}-([A-Za-z]{2})$/.exec(item.language ?? "")?.[1]?.toUpperCase() ?? null;
    // A FlytForce call or note (S-local-82) has no website: its country is the country of the account its CRM company
    // is linked to (crm_record_item), never anything else from the CRM.
    const crmCountry = isCrmCaptureKind(item.capture_kind) ? await crmRecordCountry(db, item.id) : null;
    const fallbackCountry = countryFromUrl(item.url) ?? crmCountry ?? langRegion ?? "ZZ";
    for (const agency of out.json.agencies) {
      let set;
      try {
        set = readerAgencyToAnswerSet(agency, item.url, /^[A-Z]{2}$/.test(fallbackCountry) ? fallbackCountry : "ZZ", imageUrls);
      } catch (err) {
        dropped.push({ question: "stage", field: "agency", value: agency.name, reason: "the agency entry did not fit the format", detail: err instanceof Error ? err.message.slice(0, 200) : null });
        continue;
      }
      // Each row is checked against the text of the item it cites: the page, or one of its images (S-local-53).
      const checked = checkAnswerSet(set, (url) => itemOfUrl.get(url)?.text ?? null, proofParams);
      for (const r of checked.rejected) dropped.push({ question: r.row.question, field: r.row.field, value: String(r.row.value), reason: ANSWER_REJECT_WORDS[r.reason], detail: r.detail ?? null });
      // An image proves only a dock's maker and model; its rows form their own fact.
      const limited = limitImageAnswers(checked.ok, imageUrls);
      for (const d of limited.dropped) dropped.push({ question: d.row.question, field: d.row.field, value: String(d.row.value), reason: IMAGE_DROP_WORDS[d.reason], detail: d.row.sourceUrl });
      // FlytForce calls and notes (owner, 19 Nov 2026): agency facts and job roles only; the rest is logged as refused.
      const scoped = limitCrmAnswers(limited.ok, item.capture_kind);
      for (const d of scoped.dropped) dropped.push({ question: d.row.question, field: d.row.field, value: String(d.row.value), reason: d.reason, detail: null });
      const check = { ...checked, ok: scoped.ok };
      const sourceItemOf = (row: CheckedAnswer) => itemOfUrl.get(row.sourceUrl)?.id ?? item.id;

      // A service provider, vendor or security company named as an agency is never suggested as a new agency (Dock
      // Radar port, 18 Nov 2026): no mention, its rows are logged as refused. A name we already hold as an account
      // (a person decided it) goes on as before.
      const notAgency = notAgencyKind(set.account.name, text) ?? (set.account.nameEnglish ? notAgencyKind(set.account.nameEnglish, text) : null);
      if (notAgency && !(await heldAccountNamed(db, [set.account.name, set.account.nameEnglish].filter((n): n is string => !!n)))) {
        for (const r of check.ok) dropped.push({ question: r.question, field: r.field, value: String(r.value), reason: `the name is ${NOT_AGENCY_WORDS[notAgency.kind]}`, detail: notAgency.proof.slice(0, 200) });
        agencies.push({ name: agency.name, accountId: null, proposals: 0, waiting: false });
        continue;
      }

      // Mark the NAME as the page spells it (so aliases match and the same agency groups), not the sentence around it;
      // the sentence is the fallback when the name itself is not on the page.
      const nameHit = checkQuote({ pageText: text, quote: set.account.name });
      const link = await markName(db, item.id, nameHit.found ? set.account.name : set.account.nameWords, "account", text, agency.country ?? countryFromUrl(set.account.website) ?? countryFromUrl(item.url) ?? crmCountry, {
        source: "ai",
        ...(set.account.nameEnglish ? { nameEnglish: set.account.nameEnglish } : {}),
        ...(set.account.website ? { domain: set.account.website } : {}),
      });
      if (!link.accountId) {
        // S-local-16: a name we do not hold parks its suggestions under the pending name (Match review); a person's
        // decision moves them to the account. A blocked or unmarked name drops them with the reason.
        if (link.pending && link.mentionId) {
          // Keep each person's name too (a person mention on the page): parked people rows carry no person, and
          // without the mention the name was lost; Review › Who leads pre-fills "Who is this?" from it (1 Nov 2026).
          // S-local-71: each people row also carries its person's mention, so it follows the person a reviewer links
          // or creates for that name.
          const personMentions = new Map<string, string>();
          for (const p of set.people) {
            const m = await markName(db, item.id, p.name, "person", text, null);
            if (m.mentionId && m.pending) personMentions.set(p.name, m.mentionId);
          }
          let parked = 0;
          const owner = aiGroupOwner(null, link.mentionId);
          for (const [index, row] of check.ok.entries()) {
            const value: Json = row.value;
            const { error } = await db.rpc("propose_answer", {
              // The generated type wants a string; the SQL accepts null when a pending name (mention) owns the row (S-local-16).
              p_account_id: null as unknown as string,
              p_mention_id: link.mentionId,
              p_question: row.question,
              p_field: row.field,
              p_value: value,
              p_words: row.quote,
      p_words_en: row.wordsEnglish ?? undefined,
              p_source_item_id: sourceItemOf(row),
              p_quote_start: row.start,
              p_quote_end: row.end,
              p_origin: "ai",
              p_group_key: aiGroupKey({ runId, ownerId: owner, group: row.group, index }),
              p_ai_run_id: runId,
              p_person_mention_id: row.question === "people" && row.person ? personMentions.get(row.person) : undefined,
            });
            if (error) dropped.push({ question: row.question, field: row.field, value: String(row.value), reason: "could not be parked", detail: error.message });
            else parked++;
          }
          proposals += parked;
          agencies.push({ name: agency.name, accountId: null, proposals: parked, waiting: true });
          continue;
        }
        for (const r of check.ok) dropped.push({ question: r.question, field: r.field, value: String(r.value), reason: link.marked ? "the agency's name is blocked or dismissed" : "the agency's name is not on the page" });
        agencies.push({ name: agency.name, accountId: null, proposals: 0, waiting: false });
        continue;
      }
      const accountId = link.accountId;
      // People (remediation plan Phase 3 item 5): linked only within this account (or a linked parent / unit in the
      // same country), else the name waits as a person mention and its rows wait with it (S-local-71), never dropped.
      const people = set.people.length ? await loadPersonCandidates(db, accountId) : { country: null, candidates: [] };
      const pagePeople = new Map<string, Awaited<ReturnType<typeof resolvePagePerson>>>();
      for (const p of set.people) pagePeople.set(p.name, await resolvePagePerson(db, { itemId: item.id, pageText: text, name: p.name, accountId, people }));
      let count = 0;
      const propose = async (row: CheckedAnswer, index: number) => {
        const who = row.question === "people" && row.person ? pagePeople.get(row.person) : undefined;
        if (row.question === "people" && (!who || who.kind === "dropped")) {
          dropped.push({ question: row.question, field: row.field, value: String(row.value), reason: who?.kind === "dropped" ? who.reason : "the person is not named on the page", detail: row.person ?? null });
          return;
        }
        const personId = who?.kind === "person" ? who.personId : undefined;
        const personMentionId = who?.kind === "waiting" ? who.mentionId : undefined;
        const statusOwner = personId ?? (personMentionId ? `m-${personMentionId}` : "");
        const value: Json = row.value;
        const { error } = await db.rpc("propose_answer", {
          p_account_id: accountId,
          p_question: row.question,
          p_field: row.field,
          p_value: value,
          p_words: row.quote,
      p_words_en: row.wordsEnglish ?? undefined,
          p_source_item_id: sourceItemOf(row),
          p_quote_start: row.start,
          p_quote_end: row.end,
          p_origin: "ai",
          p_person_id: personId,
          p_person_mention_id: personMentionId,
          // A contact status is decided on the Contact record, apart from the person's role fact (S-local-43).
          p_group_key: row.field === "contact_status" ? `ai:${runId}:status:${statusOwner}` : aiGroupKey({ runId, ownerId: accountId, group: row.group, index }),
          p_ai_run_id: runId,
        });
        if (error) dropped.push({ question: row.question, field: row.field, value: String(row.value), reason: "could not be proposed", detail: error.message });
        else count++;
      };
      for (const [index, row] of check.ok.entries()) await propose(row, index);
      proposals += count;
      agencies.push({ name: agency.name, accountId, proposals: count, waiting: false });
    }

    await finishRun(db, runId, { status: "succeeded", tokensIn: out.tokensIn, tokensOut: out.tokensOut, costUsd: out.costUsd, proposals, dropped });
    return {
      runId,
      status: "succeeded",
      message: `${proposals} answer${proposals === 1 ? "" : "s"} proposed from this page; ${dropped.length} refused.`,
      proposals,
      dropped,
      agencies,
      tokensIn: out.tokensIn,
      tokensOut: out.tokensOut,
      costUsd: out.costUsd,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    await finishRun(db, runId, { status: "failed", dropped, error: message });
    return { ...empty("failed", `The reader failed: ${message}`, runId), dropped };
  }
}
