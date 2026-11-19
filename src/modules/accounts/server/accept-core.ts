import "server-only";
import { plainError } from "@/shared/db-errors";
import { dockMakerMentions, vendorMentions, type TextSpan } from "@/modules/claims";
import { addProofToFactWith, createFactFromProofWith, loadProofQuoteParams, type FactWriteClient } from "@/modules/claims/server";
import { checkQuote, factEligibility, type AutoAcceptSkip, type FactCandidate } from "@/modules/extraction";
import { readSnapshot } from "@/modules/extraction/server";
import { loadNoticesWith, type NoticeSubject } from "@/modules/tenders/server";
import { answerScalar, canonicalField, conflictingGroupKeys, draftFromGroup, groupAnswers, type AnswerGroup, type FieldValue } from "../rules/answers";
import { inWords } from "../rules/value-check";
import { loadAccountClaimsWith, toDisagreementFact } from "./queries";
import { loadOpenAnswers } from "./review";

/**
 * Accepting one proposed fact (a group of research_answer rows), shared by the agency review screen
 * (review-actions.ts, a person's click) and the Auto-accept job (S-local-51, owner decision 23). Both
 * go through the same write path: createFactFromProof → create_claim / add_evidence / set_claim_date,
 * then decide_answer on every answer of the group. The caller passes its own signed-in client and has
 * checked the session; nothing here decides whether to accept.
 */
export type AcceptDb = FactWriteClient;

export type AcceptResult = { ok: true; claimId: string; createdNew: boolean; warning: string | null } | { ok: false; message: string };

type DbError = { code?: string | null; message?: string | null };

export function acceptDbMessage(error: DbError): string {
  if (error.message?.includes("already decided")) return "Someone already decided this answer. Reload the page.";
  switch (error.code) {
    case "42501":
      return "You don't have permission to review answers.";
    case "P0002":
    case "23503":
      return "That answer no longer exists. Reload the page.";
    case "23514":
    case "22023":
      return "One of the values is not allowed. Check and try again.";
    default:
      return plainError(error, "Could not save the decision. Try again.");
  }
}

/** The saved text of a page (null when it cannot be read). */
export async function pageTextWith(db: AcceptDb, itemId: string): Promise<string | null> {
  const { data } = await db.from("source_item").select("snapshot_path").eq("id", itemId).maybeSingle();
  return readSnapshot(db, data?.snapshot_path ?? null);
}

/** The 30 characters around the quote in the saved text, so the proof is found again even when the words repeat (R1). */
export async function proofContextWith(db: AcceptDb, itemId: string, quote: string): Promise<{ prefix: string; suffix: string }> {
  try {
    const text = await pageTextWith(db, itemId);
    if (!text) return { prefix: "", suffix: "" };
    const hit = checkQuote({ pageText: text, quote });
    if (!hit.found) return { prefix: "", suffix: "" };
    return { prefix: text.slice(Math.max(0, hit.start - 30), hit.start), suffix: text.slice(hit.end, hit.end + 30) };
  } catch {
    return { prefix: "", suffix: "" };
  }
}

/** Vendors the saved page names (dock vendor picker; only read when a dock vendor was given). */
async function pageVendorsFor(db: AcceptDb, group: AnswerGroup, edits: Record<string, FieldValue>) {
  if (group.question !== "dock" || typeof edits.vendor !== "string") return [];
  const text = await pageTextWith(db, group.sourceItemId);
  if (!text) return [];
  // Remediation plan Phase 3 item 2: the sentence that proves the maker must be about THIS dock (its product, near
  // its words, or naming its site), never the first mention anywhere on the page. A maker the page names only
  // elsewhere is still offered to the person who picked it (a person decides), with that first sentence.
  const anchors: TextSpan[] = [];
  for (const a of group.answers) {
    if (a.sourceItemId !== group.sourceItemId) continue;
    const hit = checkQuote({ pageText: text, quote: a.words });
    if (hit.found) anchors.push({ start: hit.start, end: hit.end });
  }
  const model = typeof group.fields.model === "string" ? group.fields.model : null;
  const site = typeof group.fields.site === "string" ? group.fields.site : null;
  const about = dockMakerMentions(text, { anchors, model, names: [site] }, await loadProofQuoteParams(db));
  const named = new Set(about.map((m) => m.vendor.toLowerCase()));
  return [...about, ...vendorMentions(text).filter((m) => !named.has(m.vendor.toLowerCase()))];
}

/** Creates the fact of one group (with edits) and marks its answers decided. */
export async function acceptGroupWith(db: AcceptDb, accountId: string, group: AnswerGroup, edits: Record<string, FieldValue>): Promise<AcceptResult> {
  const built = draftFromGroup(group, edits, inWords, await pageVendorsFor(db, group, edits));
  if (!built.ok) {
    if (built.problem === "not_in_words") return { ok: false, message: `“${built.message}” is not in the words on the page. Fix it or reject the answer.` };
    return { ok: false, message: built.message };
  }
  const d = built.draft;
  const created = await createFactFromProofWith(db, {
    claimType: d.claimType,
    subjectAccountId: accountId,
    subjectPersonId: d.personId,
    stage: d.stage,
    value: d.value,
    proof: { itemId: d.proof.itemId, quote: d.proof.quote, translation: d.proof.translation, ...(await proofContextWith(db, d.proof.itemId, d.proof.quote)) },
    date: d.date,
    origin: d.origin,
  });
  if (!created.ok) return { ok: false, message: created.message };

  // The vendor was named outside the quote: its sentence on the same page is a second proof.
  if (d.vendorProof) {
    const added = await addProofToFactWith(db, {
      claimId: created.claimId,
      proof: { itemId: d.vendorProof.itemId, quote: d.vendorProof.quote, ...(await proofContextWith(db, d.vendorProof.itemId, d.vendorProof.quote)) },
      origin: "manual",
    });
    if (!added.ok) return { ok: false, message: `The fact was saved, but the words naming the vendor were not: ${added.message}` };
  }

  const edited = new Set(d.editedIds);
  for (const id of d.decidedIds) {
    const { error } = await db.rpc("decide_answer", {
      p_answer_id: id,
      p_status: edited.has(id) ? "edited" : "accepted",
      p_claim_id: created.claimId,
    });
    if (error) return { ok: false, message: acceptDbMessage(error) };
  }
  return { ok: true, claimId: created.claimId, createdNew: created.createdNew, warning: created.warning ?? null };
}

// --- The Auto-accept job's choice for one account (S-local-51) ---------------------------------------

export type PlannedGroup = { group: AnswerGroup; key: string };
export type AccountPlan = { accountId: string; accept: PlannedGroup[]; skipped: { key: string; why: AutoAcceptSkip; detail?: string }[] };

/**
 * The open suggestions of one account the job may accept: grouped exactly as the review screen groups
 * them, checked against accepted facts for disagreements, then `factEligibility` (extraction rule).
 */
export async function planAccountFacts(db: AcceptDb, accountId: string): Promise<AccountPlan> {
  const [answers, claims, profile] = await Promise.all([
    loadOpenAnswers(db, accountId),
    loadAccountClaimsWith(db, accountId),
    db.from("v_dfr_account_profile").select("anchor_claim_id").eq("account_id", accountId).maybeSingle(),
  ]);
  const groups = groupAnswers(answers);
  const conflicts = conflictingGroupKeys(groups, claims.map(toDisagreementFact), profile.data?.anchor_claim_id ?? null);
  // Money facts: the register notice behind the page (subject, CPV codes) for the money guard.
  const moneyPages = groups.filter((g) => g.question === "money").map((g) => g.sourceItemId);
  const notices = moneyPages.length ? await loadNoticesWith(db, moneyPages) : new Map<string, NoticeSubject>();
  const plan: AccountPlan = { accountId, accept: [], skipped: [] };
  for (const g of groups) {
    const decision = factEligibility(factCandidateOf(g, accountId, conflicts, notices));
    if (decision.ok) plan.accept.push({ group: g, key: g.key });
    else plan.skipped.push({ key: g.key, why: decision.why, ...(decision.detail ? { detail: decision.detail } : {}) });
  }
  return plan;
}

/**
 * The job's view of one group (`FactCandidate`, extraction rule), built as the accept path would build the fact: the
 * stage after the stage-word cap, the date the fact would carry, every row's own words (remediation plan Phase 7).
 * Money facts also carry their page's address and the register notice behind it (`notices`, by page id).
 * Mirrored by the decisions eval (`extraction/evals/decisions-score.ts` › `eligibilityOf`).
 */
export function factCandidateOf(g: AnswerGroup, accountId: string, conflicts: ReadonlySet<string>, notices?: ReadonlyMap<string, NoticeSubject>): FactCandidate {
  const built = draftFromGroup(g);
  const date = built.ok ? built.draft.date : null;
  return {
    origin: g.origin,
    accountId,
    question: g.question,
    verdict: g.verdict,
    conflicting: conflicts.has(g.key),
    buildable: built.ok,
    hasPage: g.page !== null,
    personId: g.personId,
    dockWords: g.answers.map((a) => a.words).join(" \n "),
    dockModel: typeof g.fields.model === "string" ? g.fields.model : null,
    rows: g.answers.map((a) => ({ field: canonicalField(g.question, a.field), value: answerScalar(a), words: a.words })),
    stage: built.ok ? built.draft.stage : null,
    pageTitle: g.page?.title ?? null,
    pageUrl: g.page?.url ?? null,
    notice: notices?.get(g.sourceItemId) ?? null,
    date: date ? { words: date.words, eventDate: date.eventDate, precision: date.datePrecision } : null,
  };
}
