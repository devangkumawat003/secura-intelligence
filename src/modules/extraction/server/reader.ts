import { countryFromUrl } from "../rules/country-from-url";
import "server-only";
import { z } from "zod";
import type { Json } from "@/shared/db/types";
import { ANSWER_REJECT_WORDS, checkAnswerSet, type CheckedAnswer } from "../rules/answer-check";
import { IMAGE_DROP_WORDS, limitImageAnswers } from "../rules/image-answers";
import { aiGroupKey, aiGroupOwner } from "../rules/group-key";
import { foldForMatch } from "../rules/grounding";
import { NOT_AGENCY_WORDS, notAgencyKind } from "../rules/not-agency";
import { checkQuote } from "../rules/quote-check";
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
import { livePrompt } from "./prompts";
import { AiOffError, chatJson, modelFor, type AiProviderConfig } from "./provider";
import { loadProofQuoteParams } from "./proof-quote-params";
import { beginRun, finishRun, type DroppedRow } from "./runs";

/**
 * The page reader (P10a): one saved page per call, no tools. The model
 * returns answers in the answer format; the same grounding checks as the
 * import run; an agency links only when we already hold it (exact website
 * or name, through add_mention), else its name waits in To do › New
 * agencies; people match by exact name or wait in Match names; every passing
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
    db.from("account_alias").select("account_id, alias").in("alias_type", ["native", "as_written", "abbreviation", "translation"]).limit(1500),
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

/** Marks a name on the page once; returns the record it resolved to, if any. */
async function markName(db: Db, itemId: string, text: string, kind: "account" | "person", textOnPage: string, country: string | null, extra: Record<string, string> = {}) {
  const hit = checkQuote({ pageText: textOnPage, quote: text });
  if (!hit.found) return { accountId: null, personId: null, marked: false, mentionId: null, pending: false };
  const { data: existing } = await db
    .from("mention")
    .select("id, resolved_account_id, resolved_person_id, resolution")
    .eq("source_item_id", itemId)
    .eq("entity_kind", kind)
    .ilike("raw_text", text)
    .limit(1)
    .maybeSingle();
  if (existing) return { accountId: existing.resolved_account_id, personId: existing.resolved_person_id, marked: true, mentionId: existing.id, pending: existing.resolution === "proposed" || existing.resolution === "review" };
  const context: Json = kind === "account" ? { ...(country ? { country } : {}), ...extra } : {};
  const { data, error } = await db.rpc("add_mention", {
    p_entity_kind: kind,
    p_raw_text: textOnPage.slice(hit.start, hit.end),
    p_source_item_id: itemId,
    p_text_prefix: textOnPage.slice(Math.max(0, hit.start - 30), hit.start) || undefined,
    p_text_suffix: textOnPage.slice(hit.end, hit.end + 30) || undefined,
    p_context: context,
  });
  const row = data?.[0];
  if (error || !row) return { accountId: null, personId: null, marked: false, mentionId: null, pending: false };
  const { data: m } = await db.from("mention").select("resolved_account_id, resolved_person_id, resolution").eq("id", row.mention_id).maybeSingle();
  return { accountId: m?.resolved_account_id ?? null, personId: m?.resolved_person_id ?? null, marked: true, mentionId: row.mention_id, pending: m?.resolution === "proposed" || m?.resolution === "review" };
}

/** Does an account we hold already carry this exact name (any alias)? A person made it an account; respect that. */
async function heldAccountNamed(db: Db, names: string[]): Promise<boolean> {
  for (const name of names) {
    const { data } = await db.from("account_alias").select("account_id").ilike("alias", name.replace(/[\\%_]/g, (c) => `\\${c}`)).limit(1);
    if (data && data.length > 0) return true;
  }
  return false;
}

/** A person we already hold with this exact name, at this agency first, else anywhere (no similarity, no creation). */
async function findPerson(db: Db, name: string, accountId: string): Promise<string | null> {
  const want = foldForMatch(name);
  const { data } = await db.from("employment").select("person_id, person(full_name, merged_into_id)").eq("account_id", accountId).is("end_date", null).limit(200);
  for (const e of data ?? []) {
    const p = e.person as { full_name: string; merged_into_id: string | null } | null;
    if (p && p.merged_into_id === null && foldForMatch(p.full_name) === want) return e.person_id;
  }
  const { data: any } = await db.from("person").select("id, full_name").is("merged_into_id", null).ilike("full_name", name).limit(2);
  if (any && any.length === 1 && any[0] && foldForMatch(any[0].full_name) === want) return any[0].id;
  return null;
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
  const { data: itemData, error: itemError } = await db.from("source_item").select("id, url, title, snapshot_path, source_id, language").eq("id", itemId).maybeSingle();
  if (itemError || !itemData) return empty("failed", "The page was not found.");
  const item = itemRow.parse(itemData);

  const enabled = await db.rpc("ai_enabled", { p_step: "reader", p_source_id: item.source_id ?? undefined });
  if (enabled.error) return empty("failed", `Could not read the switches: ${enabled.error.message}`);
  if (!enabled.data) throw new AiOffError("The page reader is switched off.");

  const text = await readSnapshot(db, item.snapshot_path);
  if (!text) return empty("skipped", "The page has no saved text.");

  const prompt = await livePrompt(db, "reader");
  const model = modelFor(opts.config, "reader", prompt.model);
  if (!model) throw new AiOffError("No reader model is set (AI_MODEL_READER).");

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
    const fallbackCountry = countryFromUrl(item.url) ?? langRegion ?? "ZZ";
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
      const check = { ...checked, ok: limited.ok };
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
      const link = await markName(db, item.id, nameHit.found ? set.account.name : set.account.nameWords, "account", text, agency.country ?? countryFromUrl(set.account.website) ?? countryFromUrl(item.url), {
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
          for (const p of set.people) await markName(db, item.id, p.name, "person", text, null);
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
      const personIds = new Map<string, string>();
      for (const p of set.people) {
        const found = await findPerson(db, p.name, accountId);
        if (found) personIds.set(p.name, found);
        else {
          const marked = await markName(db, item.id, p.name, "person", text, null);
          if (marked.personId) personIds.set(p.name, marked.personId);
        }
      }
      let count = 0;
      const propose = async (row: CheckedAnswer, index: number) => {
        const personId = row.question === "people" && row.person ? personIds.get(row.person) : undefined;
        if (row.question === "people" && !personId) {
          dropped.push({ question: row.question, field: row.field, value: String(row.value), reason: "the person is not matched yet (their name waits in To do)", detail: row.person ?? null });
          return;
        }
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
          // A contact status is decided on the Contact record, apart from the person's role fact (S-local-43).
          p_group_key: row.field === "contact_status" ? `ai:${runId}:status:${personId}` : aiGroupKey({ runId, ownerId: accountId, group: row.group, index }),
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
