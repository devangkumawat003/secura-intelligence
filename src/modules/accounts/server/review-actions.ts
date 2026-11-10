"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { z } from "zod";
import { vendorMentions } from "@/modules/claims";
import { addProofToFact, createFactFromProof } from "@/modules/claims/server";
import { addMention, createPersonAction, searchPeopleAction, type PersonOption } from "@/modules/evidence/server";
import { checkQuote } from "@/modules/extraction";
import { readSnapshot } from "@/modules/extraction/server";
import { requireUser } from "@/shared/auth/session";
import { createClient } from "@/shared/supabase/server";
import {
  agreedGroups,
  conflictingGroupKeys,
  draftFromGroup,
  groupAnswers,
  rejectReasonSchema,
  type AnswerGroup,
  type FieldValue,
} from "../rules/answers";
import { RESEARCH_STATUSES } from "./types";
import { getAccountClaims, getAccountCore, toDisagreementFact } from "./queries";
import { loadOpenAnswers } from "./review";
import { refreshScuba } from "./scuba";
import { inWords } from "../rules/value-check";

// Server actions for the agency review screen (owner decision 10, S-local-13b).
// Accepting creates the fact through the SAME write path as a person
// (`createFactFromProof` → create_claim / add_evidence / set_claim_date), then
// records the decision on every answer of the group (`decide_answer`).
// Nothing is accepted automatically: each call is one explicit click.

export type ReviewActionResult = { ok: true; message: string; count?: number } | { ok: false; message: string };

type DbError = { code?: string | null; message?: string | null };

function plainError(error: DbError): string {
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
      return "Could not save the decision. Try again.";
  }
}

const failed = (err: unknown, what: string): ReviewActionResult => {
  unstable_rethrow(err);
  console.error(`accounts review: ${what} failed`, err);
  return { ok: false, message: `Could not ${what}. Try again.` };
};

function refresh(accountId: string) {
  revalidatePath("/accounts");
  revalidatePath(`/accounts/${accountId}`);
  revalidatePath(`/accounts/${accountId}/review`);
  revalidatePath("/todo");
}

const STALE = "Someone already decided some of these answers. Reload the page.";

/** The one proposed fact these answer ids make (all must still be open and belong to the agency). */
async function loadGroup(accountId: string, answerIds: string[]): Promise<AnswerGroup | string> {
  const supabase = await createClient();
  const answers = await loadOpenAnswers(supabase, accountId, answerIds);
  if (answers.length !== new Set(answerIds).size) return STALE;
  const groups = groupAnswers(answers);
  const fact = groups.filter((g) => g.question !== "date");
  if (fact.length > 1) return "These answers make more than one fact. Reload the page.";
  const g = fact[0] ?? groups[0];
  return g ?? STALE;
}

type Decided = { ok: true; claimId: string; warning: string | null } | { ok: false; message: string };

/** Creates the fact of one group (with edits) and marks its answers decided. */
/** Vendors the saved page names (dock vendor picker; only read when a dock vendor was given). */
async function pageVendorsFor(group: AnswerGroup, edits: Record<string, FieldValue>) {
  if (group.question !== "dock" || typeof edits.vendor !== "string") return [];
  const text = await pageText(group.sourceItemId);
  return text ? vendorMentions(text) : [];
}

async function acceptOne(accountId: string, group: AnswerGroup, edits: Record<string, FieldValue>): Promise<Decided> {
  const built = draftFromGroup(group, edits, inWords, await pageVendorsFor(group, edits));
  if (!built.ok) {
    if (built.problem === "not_in_words") return { ok: false, message: `“${built.message}” is not in the words on the page. Fix it or reject the answer.` };
    return { ok: false, message: built.message };
  }
  const d = built.draft;
  const created = await createFactFromProof({
    claimType: d.claimType,
    subjectAccountId: accountId,
    subjectPersonId: d.personId,
    stage: d.stage,
    value: d.value,
    proof: { itemId: d.proof.itemId, quote: d.proof.quote, translation: d.proof.translation, ...(await proofContext(d.proof.itemId, d.proof.quote)) },
    date: d.date,
    origin: d.origin,
  });
  if (!created.ok) return { ok: false, message: created.message };

  // The vendor was named outside the quote: its sentence on the same page is a second proof.
  if (d.vendorProof) {
    const added = await addProofToFact({
      claimId: created.claimId,
      proof: { itemId: d.vendorProof.itemId, quote: d.vendorProof.quote, ...(await proofContext(d.vendorProof.itemId, d.vendorProof.quote)) },
      origin: "manual",
    });
    if (!added.ok) return { ok: false, message: `The fact was saved, but the words naming the vendor were not: ${added.message}` };
  }

  const supabase = await createClient();
  const edited = new Set(d.editedIds);
  for (const id of d.decidedIds) {
    const { error } = await supabase.rpc("decide_answer", {
      p_answer_id: id,
      p_status: edited.has(id) ? "edited" : "accepted",
      p_claim_id: created.claimId,
    });
    if (error) return { ok: false, message: plainError(error) };
  }
  return { ok: true, claimId: created.claimId, warning: created.warning ?? null };
}

// --- Accept (with optional edits) -----------------------------------------------

const editValue = z.union([z.string().trim().min(1).max(300), z.number().int().positive().max(10_000)]);
const acceptSchema = z.object({
  accountId: z.uuid(),
  answerIds: z.array(z.uuid()).min(1).max(50),
  edits: z.record(z.string().min(1).max(60), editValue).default({}),
});

/** Accepts one proposed fact; edited values must still be in the words. */
export async function acceptAnswerGroupAction(input: z.input<typeof acceptSchema>): Promise<ReviewActionResult> {
  try {
    await requireUser();
    const parsed = acceptSchema.safeParse(input);
    if (!parsed.success) return { ok: false, message: "Some values are missing or too long." };
    const { accountId, answerIds, edits } = parsed.data;
    const group = await loadGroup(accountId, answerIds);
    if (typeof group === "string") return { ok: false, message: group };
    const r = await acceptOne(accountId, group, edits);
    if (!r.ok) return r;
    await refreshScuba(accountId);
    refresh(accountId);
    return { ok: true, message: r.warning ? `Accepted. ${r.warning}` : "Accepted." };
  } catch (err) {
    return failed(err, "accept the answer");
  }
}

// --- Accept a Who leads suggestion that has no person yet ----------------------------
// The reader parks a person's role when the agency was not matched yet and keeps no
// person (Westkust, 1 Nov 2026). Here a person says who it is: someone we already
// have, or a new person whose name must be on the page. A new person is created from
// a mention on that page (mentions before records, FR-SRC-9) with a job at this
// agency, through the same server actions as Match review; then the fact is accepted.

const personChoice = z.union([z.object({ existingId: z.uuid() }), z.object({ fullName: z.string().trim().min(3).max(200) })]);
const acceptWithPersonSchema = z.object({
  accountId: z.uuid(),
  answerIds: z.array(z.uuid()).min(1).max(50),
  edits: z.record(z.string().min(1).max(60), editValue).default({}),
  person: personChoice,
});

async function pageText(itemId: string): Promise<string | null> {
  const supabase = await createClient();
  const { data } = await supabase.from("source_item").select("snapshot_path").eq("id", itemId).maybeSingle();
  return readSnapshot(supabase, data?.snapshot_path ?? null);
}

/** The person's id: an existing person, or one created from a mention of the name on the page. */
async function personFor(accountId: string, group: AnswerGroup, person: z.infer<typeof personChoice>, role: string | null): Promise<{ ok: true; personId: string; created: boolean } | { ok: false; message: string }> {
  const supabase = await createClient();
  if ("existingId" in person) {
    const { data: p } = await supabase.from("person").select("id, merged_into_id").eq("id", person.existingId).maybeSingle();
    if (!p) return { ok: false, message: "That person no longer exists. Search again." };
    const personId = p.merged_into_id ?? p.id;
    // They need a current job here to be shown under this agency's people.
    const { data: job } = await supabase.from("employment").select("id").eq("person_id", personId).eq("account_id", accountId).is("end_date", null).limit(1).maybeSingle();
    if (!job) {
      const { error } = await supabase.rpc("add_employment", { p_person_id: personId, p_account_id: accountId, p_title: role ?? undefined });
      if (error) return { ok: false, message: "Could not add their job at this agency. Try again." };
    }
    return { ok: true, personId, created: false };
  }

  const text = await pageText(group.sourceItemId);
  if (!text) return { ok: false, message: "The saved page could not be read. Open it and try again." };
  const hit = checkQuote({ pageText: text, quote: person.fullName });
  if (!hit.found) return { ok: false, message: `“${person.fullName}” is not on the page. Type the name exactly as the page spells it.` };
  const asWritten = text.slice(hit.start, hit.end);

  // Reuse an open mention of this name on the page, else mark it now.
  const { data: open } = await supabase.from("mention").select("id, resolution, resolved_person_id").eq("source_item_id", group.sourceItemId).eq("entity_kind", "person").ilike("raw_text", asWritten).neq("resolution", "dismissed").limit(1).maybeSingle();
  let mentionId = open?.id ?? null;
  if (open?.resolved_person_id) return { ok: true, personId: open.resolved_person_id, created: false };
  if (!mentionId) {
    const added = await addMention({ itemId: group.sourceItemId, kind: "person", rawText: asWritten, prefix: text.slice(Math.max(0, hit.start - 30), hit.start), suffix: text.slice(hit.end, hit.end + 30), context: {} });
    if (!added.ok) return { ok: false, message: added.message };
    mentionId = added.mentionId;
    if (added.resolution === "auto_linked") {
      const { data: m } = await supabase.from("mention").select("resolved_person_id").eq("id", mentionId).maybeSingle();
      if (m?.resolved_person_id) return { ok: true, personId: m.resolved_person_id, created: false };
    }
  }
  const { data: acc } = await supabase.from("account").select("country_code").eq("id", accountId).maybeSingle();
  const made = await createPersonAction({
    mentionId,
    fullName: asWritten,
    country: acc?.country_code ?? undefined,
    employment: { accountId, title: role ?? undefined, verifiedNow: false },
  });
  if (!made.ok) return { ok: false, message: made.message };
  const { data: m } = await supabase.from("mention").select("resolved_person_id").eq("id", mentionId).maybeSingle();
  if (!m?.resolved_person_id) return { ok: false, message: "The person was added but could not be found again. Reload the page." };
  return { ok: true, personId: m.resolved_person_id, created: true };
}

/** "Who is this?" → the person (existing or new from the page), then accept the fact with them. */
export async function acceptWithPersonAction(input: z.input<typeof acceptWithPersonSchema>): Promise<ReviewActionResult> {
  try {
    await requireUser();
    const parsed = acceptWithPersonSchema.safeParse(input);
    if (!parsed.success) return { ok: false, message: "Type the person's full name, or pick someone." };
    const { accountId, answerIds, edits, person } = parsed.data;
    const group = await loadGroup(accountId, answerIds);
    if (typeof group === "string") return { ok: false, message: group };
    if (group.question !== "people") return { ok: false, message: "Only a Who leads suggestion takes a person." };
    const role = typeof edits.role === "string" ? edits.role : typeof group.fields.role === "string" ? group.fields.role : null;
    const who = await personFor(accountId, group, person, role);
    if (!who.ok) return who;
    const r = await acceptOne(accountId, { ...group, personId: who.personId }, edits);
    if (!r.ok) return { ok: false, message: who.created ? `The person was added, but the fact was not: ${r.message}` : r.message };
    await refreshScuba(accountId);
    refresh(accountId);
    revalidatePath("/people/[id]", "page");
    return { ok: true, message: r.warning ? `Accepted. ${r.warning}` : "Accepted." };
  } catch (err) {
    return failed(err, "add the person");
  }
}

/** People search for "Choose someone we already have" (same search as Match review). */
export async function searchPeopleForReviewAction(input: { q: string }): Promise<PersonOption[]> {
  try {
    return await searchPeopleAction(input);
  } catch (err) {
    unstable_rethrow(err);
    return [];
  }
}

// --- Accept all agreed ------------------------------------------------------------

const acceptAllSchema = z.object({
  accountId: z.uuid(),
  /** Group keys the person saw and confirmed in the modal. */
  groupKeys: z.array(z.string().min(1).max(500)).min(1).max(200),
});

/**
 * Accepts every group the person confirmed, but only those still agreed now
 * (second reader agrees or did not check, no conflict, buildable). One click,
 * shown on screen first: never automatic.
 */
export async function acceptAllAgreedAction(input: z.input<typeof acceptAllSchema>): Promise<ReviewActionResult> {
  try {
    await requireUser();
    const parsed = acceptAllSchema.safeParse(input);
    if (!parsed.success) return { ok: false, message: "Nothing to accept." };
    const { accountId, groupKeys } = parsed.data;
    const lookup = await getAccountCore(accountId);
    if (lookup.status !== "found") return { ok: false, message: "That agency no longer exists. Reload the page." };
    const supabase = await createClient();
    const [claims, answers] = await Promise.all([getAccountClaims(accountId), loadOpenAnswers(supabase, accountId)]);
    const groups = groupAnswers(answers);
    const conflicts = conflictingGroupKeys(groups, claims.map(toDisagreementFact), lookup.account.anchorClaimId);
    const wanted = new Set(groupKeys);
    const todo = agreedGroups(groups, conflicts).filter((g) => wanted.has(g.key));

    let accepted = 0;
    let firstError: string | null = null;
    for (const g of todo) {
      const r = await acceptOne(accountId, g, {});
      if (r.ok) accepted += 1;
      else firstError ??= r.message;
    }
    if (accepted > 0) await refreshScuba(accountId);
    refresh(accountId);
    if (accepted === 0) return { ok: false, message: firstError ?? STALE };
    const skipped = groupKeys.length - accepted;
    return {
      ok: true,
      count: accepted,
      message: skipped > 0 ? `Accepted ${accepted}. ${skipped} changed meanwhile and wait for you.` : `Accepted ${accepted}.`,
    };
  } catch (err) {
    return failed(err, "accept the answers");
  }
}

// --- Reject -----------------------------------------------------------------------

const rejectSchema = z.object({
  accountId: z.uuid(),
  answerIds: z.array(z.uuid()).min(1).max(50),
  reason: rejectReasonSchema,
  note: z.string().trim().max(500).optional(),
});

/** Rejects every answer of one proposed fact with a reason from the closed list. It is never proposed again. */
export async function rejectAnswerGroupAction(input: z.input<typeof rejectSchema>): Promise<ReviewActionResult> {
  try {
    await requireUser();
    const parsed = rejectSchema.safeParse(input);
    if (!parsed.success) return { ok: false, message: "Pick why it is wrong." };
    const { accountId, answerIds, reason, note } = parsed.data;
    const supabase = await createClient();
    const open = await loadOpenAnswers(supabase, accountId, answerIds);
    if (open.length !== new Set(answerIds).size) return { ok: false, message: STALE };
    for (const a of open) {
      const { error } = await supabase.rpc("decide_answer", {
        p_answer_id: a.id,
        p_status: "rejected",
        p_reason: reason,
        p_reason_note: note || undefined,
      });
      if (error) return { ok: false, message: plainError(error) };
    }
    refresh(accountId);
    return { ok: true, message: "Rejected." };
  } catch (err) {
    return failed(err, "reject the answer");
  }
}

// --- Research status ----------------------------------------------------------------

const statusSchema = z.object({ accountId: z.uuid(), status: z.enum(RESEARCH_STATUSES) });

/** Not researched yet / Being researched / Researched (audited). */
export async function setResearchStatusAction(input: z.input<typeof statusSchema>): Promise<ReviewActionResult> {
  try {
    await requireUser();
    const parsed = statusSchema.safeParse(input);
    if (!parsed.success) return { ok: false, message: "Pick a research status." };
    const supabase = await createClient();
    const { error } = await supabase.rpc("set_research_status", {
      p_account_id: parsed.data.accountId,
      p_status: parsed.data.status,
    });
    if (error) return { ok: false, message: plainError(error) };
    refresh(parsed.data.accountId);
    return { ok: true, message: "Saved." };
  } catch (err) {
    return failed(err, "save the research status");
  }
}

/** The 30 characters around the quote in the saved text, so the proof is found again even when the words repeat (R1). */
async function proofContext(itemId: string, quote: string): Promise<{ prefix: string; suffix: string }> {
  try {
    const supabase = await createClient();
    const { data } = await supabase.from("source_item").select("snapshot_path").eq("id", itemId).maybeSingle();
    const text = await readSnapshot(supabase, data?.snapshot_path ?? null);
    if (!text) return { prefix: "", suffix: "" };
    const hit = checkQuote({ pageText: text, quote });
    if (!hit.found) return { prefix: "", suffix: "" };
    return { prefix: text.slice(Math.max(0, hit.start - 30), hit.start), suffix: text.slice(hit.end, hit.end + 30) };
  } catch {
    return { prefix: "", suffix: "" };
  }
}
