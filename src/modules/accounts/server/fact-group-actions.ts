"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { z } from "zod";
import { addProofToFactWith } from "@/modules/claims/server";
import { requireUser } from "@/shared/auth/session";
import { createClient } from "@/shared/supabase/server";
import { draftFromGroup, type AnswerGroup } from "../rules/answers";
import { acceptDbMessage, acceptGroupWith, proofContextWith, type AcceptDb } from "./accept-core";
import { clusterAccount } from "./fact-groups";
import { refreshScore } from "./scoring";

/**
 * Actions on a whole fact group (plan Part A). The same write path as accepting one page group:
 * - **Accept:** the lead page group becomes the fact (`acceptGroupWith`); every other page group of it is added as
 *   a proof on that fact (`add_evidence`) and its rows are marked accepted with that claim.
 * - **Add as proof** (a group that repeats an accepted fact): each page group is added as a proof on that fact.
 * A page that already proves the fact is not added again (its suggestions are only marked accepted with the fact).
 * A page group whose words do not hold its values (it cannot be built) is left open and named in the reply.
 * Reject: use `rejectAnswerGroupAction` with the group's `answerIds` (it takes any open answers of the account).
 */

export type FactGroupActionResult = { ok: true; message: string; claimId: string; proofsAdded: number; leftOpen: number } | { ok: false; message: string };

const schema = z.object({ accountId: z.uuid(), answerIds: z.array(z.uuid()).min(1).max(500) });

const STALE = "Someone already decided some of these suggestions. Reload the page.";

function refresh(accountId: string) {
  revalidatePath("/accounts");
  revalidatePath(`/accounts/${accountId}`);
  revalidatePath(`/accounts/${accountId}/review`);
  revalidatePath("/todo");
}

/** The pages already proving `claimId` (a page is added once; its other suggestions are just marked accepted). */
async function proofPagesOf(db: AcceptDb, claimId: string): Promise<Set<string>> {
  const { data, error } = await db.from("claim_evidence").select("source_item_id").eq("claim_id", claimId).limit(1000);
  if (error) throw new Error(`Could not read the fact's proof: ${error.message}`);
  return new Set((data ?? []).map((r) => r.source_item_id));
}

/** Adds one page group as a proof on `claimId` (unless that page already proves it) and marks its rows accepted with that claim. */
async function addGroupAsProof(db: AcceptDb, claimId: string, g: AnswerGroup, proofPages: Set<string>): Promise<"added" | "already" | "left_open" | { error: string }> {
  const built = draftFromGroup(g);
  if (!built.ok) return "left_open";
  const p = built.draft.proof;
  const already = proofPages.has(p.itemId);
  if (!already) {
    const added = await addProofToFactWith(db, { claimId, proof: { itemId: p.itemId, quote: p.quote, translation: p.translation, ...(await proofContextWith(db, p.itemId, p.quote)) }, origin: built.draft.origin });
    if (!added.ok) return { error: added.message };
    proofPages.add(p.itemId);
  }
  for (const id of built.draft.decidedIds) {
    const { error } = await db.rpc("decide_answer", { p_answer_id: id, p_status: "accepted", p_claim_id: claimId });
    if (error) return { error: acceptDbMessage(error) };
  }
  return already ? "already" : "added";
}

async function run(input: z.input<typeof schema>, mode: "accept" | "proof"): Promise<FactGroupActionResult> {
  try {
    await requireUser();
    const parsed = schema.safeParse(input);
    if (!parsed.success) return { ok: false, message: "Some values are missing." };
    const { accountId, answerIds } = parsed.data;
    const supabase = await createClient();
    const r = await clusterAccount(supabase, accountId, { answerIds });
    if (!r) return { ok: false, message: "This account no longer exists." };
    const ids = new Set(answerIds);
    const found = new Set(r.clusters.flatMap((c) => c.answerIds));
    if (found.size !== ids.size || ![...ids].every((id) => found.has(id))) return { ok: false, message: STALE };
    if (r.clusters.length !== 1) return { ok: false, message: "These suggestions are no longer one fact. Reload the page." };
    const cluster = r.clusters[0]!; // safe: length checked above

    let claimId: string;
    let rest: AnswerGroup[];
    if (mode === "proof") {
      if (cluster.status !== "known" || !cluster.matchedClaimId) return { ok: false, message: "This fact is not one we already hold, so it cannot be added as proof. Accept it instead." };
      claimId = cluster.matchedClaimId;
      rest = cluster.groups;
    } else {
      const lead = await acceptGroupWith(supabase, accountId, cluster.lead, {});
      if (!lead.ok) return { ok: false, message: lead.message };
      claimId = lead.claimId;
      rest = cluster.groups.slice(1);
    }

    let proofsAdded = 0;
    let leftOpen = 0;
    const proofPages = await proofPagesOf(supabase, claimId);
    for (const g of rest) {
      const out = await addGroupAsProof(supabase, claimId, g, proofPages);
      if (out === "added") proofsAdded += 1;
      else if (out === "already") continue;
      else if (out === "left_open") leftOpen += 1;
      else return { ok: false, message: `${mode === "accept" ? "The fact was saved, but " : ""}a page could not be added as proof: ${out.error}` };
    }
    await refreshScore(accountId);
    refresh(accountId);
    const pages = (n: number) => `${n} page${n === 1 ? "" : "s"}`;
    const base = mode === "accept" ? (proofsAdded ? `Accepted, with ${pages(proofsAdded)} more as proof.` : "Accepted.") : `Added ${pages(proofsAdded)} as proof.`;
    return { ok: true, message: leftOpen ? `${base} ${pages(leftOpen)} left for review: the words do not hold the values.` : base, claimId, proofsAdded, leftOpen };
  } catch (err) {
    unstable_rethrow(err);
    console.error(`accounts fact groups: ${mode} failed`, err);
    return { ok: false, message: mode === "accept" ? "Could not accept the fact. Try again." : "Could not add the proof. Try again." };
  }
}

/** Accept a fact group: its lead page becomes the fact, its other pages become proofs on it. */
export async function acceptFactGroupAction(input: z.input<typeof schema>): Promise<FactGroupActionResult> {
  return run(input, "accept");
}

/** Add a known fact group's pages as proofs on the fact we already hold. */
export async function addFactGroupAsProofAction(input: z.input<typeof schema>): Promise<FactGroupActionResult> {
  return run(input, "proof");
}
