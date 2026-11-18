import "server-only";
import { unstable_rethrow } from "next/navigation";
import { z } from "zod";
import { statedDateMatches } from "@/modules/extraction";
import { requireUser } from "@/shared/auth/session";
import { plainCaught } from "@/shared/db-errors";
import type { Json } from "@/shared/db/types";
import { createClient } from "@/shared/supabase/server";
import { validateClaimDraft } from "../../rules/claim-types";
import { stageScopeFromWords, withStageScope } from "../../rules/stage-scope";
import { CLAIM_TYPES, DATE_PRECISIONS, DFR_STAGES } from "../../rules/vocab";
import { claimDbMessage } from "./errors";
import { archiveEmptyFact, boilerplateProblem, findDatedTwin, findUndatedTwins, setStatedDate } from "./steps";

/**
 * Create a fact from proof already on a saved page, through the SAME write path
 * as the fact form: create_claim (no date) → add_evidence (→ set_claim_date when
 * the page states the date). Used by the agency review screen to accept an answer.
 *
 * With no stated date, an existing non-archived fact with the same agency + kind
 * (+ stage, + person) gets this proof instead of a twin (`createdNew: false`).
 * With a stated date, a fact of the same agency + kind (+ stage, + person; docks: vendor and site) dated in the
 * same month gets this proof (owner decision 25, rule 9.4 v2); otherwise a new fact is created.
 */
export type FactFromProofInput = {
  claimType: string;
  subjectAccountId: string | null;
  subjectPersonId: string | null;
  stage: string | null;
  value: Record<string, unknown>;
  proof: { itemId: string; quote: string; prefix: string; suffix: string; translation?: string | null };
  /** Only when the page states it: the words and the date read from them. */
  date?: { eventDate: string; datePrecision: "day" | "month" | "year"; words: string; itemId: string } | null;
  origin: "manual" | "import" | "ai";
};

export type FactFromProofResult =
  /** `warning`: the fact was saved but a later step (its date) was not. */
  | { ok: true; claimId: string; createdNew: boolean; warning?: string }
  | { ok: false; message: string };

const inputSchema = z.object({
  claimType: z.enum(CLAIM_TYPES),
  subjectAccountId: z.uuid().nullable(),
  subjectPersonId: z.uuid().nullable(),
  stage: z.enum(DFR_STAGES).nullable(),
  value: z.record(z.string(), z.unknown()),
  proof: z.object({
    itemId: z.uuid(),
    quote: z.string().trim().min(1).max(4000),
    prefix: z.string().max(200),
    suffix: z.string().max(200),
    translation: z.string().trim().max(4000).nullish(),
  }),
  date: z
    .object({
      eventDate: z.iso.date(),
      datePrecision: z.enum(DATE_PRECISIONS),
      words: z.string().trim().min(1).max(500),
      itemId: z.uuid(),
    })
    .nullable()
    .optional(),
  origin: z.enum(["manual", "import", "ai"]),
});

/** captured_via allows manual | ai_extract: an approved import row is a person's decision, so "manual". */
const capturedVia = (origin: FactFromProofInput["origin"]) => (origin === "ai" ? "ai_extract" : "manual");

/** A Supabase client acting as a signed-in user (the person's request client, or the Auto-accept job's). */
export type FactWriteClient = Awaited<ReturnType<typeof createClient>>;

export async function createFactFromProof(input: FactFromProofInput): Promise<FactFromProofResult> {
  await requireUser();
  try {
    return await createFactFromProofWith(await createClient(), input);
  } catch (err) {
    unstable_rethrow(err); // let Next's redirect / request-time signals through
    return { ok: false, message: plainCaught(err, "The fact could not be saved. Try again.") };
  }
}

/**
 * The same steps with the caller's client (S-local-51: the Auto-accept job signs in as its own user and
 * calls exactly these RPCs). The caller has checked the session.
 */
export async function createFactFromProofWith(supabase: FactWriteClient, input: FactFromProofInput): Promise<FactFromProofResult> {
  const parsed = inputSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "The fact is missing something." };
  const d = parsed.data;

  const draft = validateClaimDraft({
    claimType: d.claimType,
    subjectAccountId: d.subjectAccountId,
    subjectPersonId: d.subjectPersonId,
    stage: d.stage,
    eventDate: null,
    datePrecision: null,
    value: d.value,
    quote: d.proof.quote,
  });
  if (!draft.ok) return { ok: false, message: draft.problems.map((p) => p.message).join(" ") };
  if (d.date && !statedDateMatches(d.date.words, d.date.eventDate, d.date.datePrecision)) {
    return { ok: false, message: "The date words don't give that date. A date needs words on the page that state it." };
  }
  const label = await boilerplateProblem(supabase, d.proof.quote);
  if (label) return { ok: false, message: label };

  try {
    const evidenceArgs = {
      p_source_item_id: d.proof.itemId,
      p_quote: d.proof.quote,
      p_stance: "supports",
      p_quote_prefix: d.proof.prefix || undefined,
      p_quote_suffix: d.proof.suffix || undefined,
      p_quote_translation: d.proof.translation || undefined,
      p_captured_via: capturedVia(d.origin),
    };

    // Same fact without a stated date: add the proof to it.
    if (!d.date) {
      const twins = await findUndatedTwins(supabase, draft, d.proof.itemId);
      if (twins.error) return { ok: false, message: twins.error };
      const twin = z.object({ id: z.uuid() }).safeParse(twins.rows[0]);
      if (twin.success) {
        const { error } = await supabase.rpc("add_evidence", { p_claim_id: twin.data.id, ...evidenceArgs });
        // Already proof for that fact: nothing to add, the fact stands.
        if (error && error.code !== "23505") return { ok: false, message: claimDbMessage(error, "The proof could not be added") };
        // S-local-45: new proof about the dock marks the stage fact as about the dock (code; never over a person's choice).
        if (d.claimType === "stage" && stageScopeFromWords(d.proof.quote) === "dock") {
          await supabase.rpc("set_stage_scope", {
            p_claim_id: twin.data.id,
            p_scope: "dock",
            p_by_hand: false,
            p_reason: "S-local-45: the new proof names a dock, drone-in-a-box or DFR",
          });
        }
        return { ok: true, claimId: twin.data.id, createdNew: false };
      }
    }

    // Owner decision 25: the same fact with a stated date in the same month gets this proof as well.
    if (d.date) {
      const twin = await findDatedTwin(supabase, draft, { eventDate: d.date.eventDate, precision: d.date.datePrecision });
      if (twin.error) return { ok: false, message: twin.error };
      if (twin.id) {
        const { error } = await supabase.rpc("add_evidence", { p_claim_id: twin.id, ...evidenceArgs });
        if (error && error.code !== "23505") return { ok: false, message: claimDbMessage(error, "The proof could not be added") };
        if (d.claimType === "stage" && stageScopeFromWords(d.proof.quote) === "dock") {
          await supabase.rpc("set_stage_scope", {
            p_claim_id: twin.id,
            p_scope: "dock",
            p_by_hand: false,
            p_reason: "S-local-45: the new proof names a dock, drone-in-a-box or DFR",
          });
        }
        return { ok: true, claimId: twin.id, createdNew: false };
      }
    }

    const { data: claimId, error: createError } = await supabase.rpc("create_claim", {
      p_claim_type: draft.claimType,
      p_subject_account_id: draft.subjectAccountId ?? undefined,
      p_subject_person_id: draft.subjectPersonId ?? undefined,
      // S-local-45: a stage fact is marked dock / drones from its proof quote unless a person chose.
      p_value: withStageScope(draft.claimType, draft.value as Record<string, unknown>, d.proof.quote) as Json, // plain JSON object validated by CLAIM_VALUE_SCHEMAS
      p_stage: draft.stage ?? undefined,
      p_program: "dfr",
    });
    if (createError || !claimId) {
      return { ok: false, message: createError ? claimDbMessage(createError, "The fact could not be saved") : "The fact could not be saved." };
    }

    const { error: evidenceError } = await supabase.rpc("add_evidence", { p_claim_id: claimId, ...evidenceArgs });
    if (evidenceError) {
      const archived = await archiveEmptyFact(supabase, claimId);
      const why = claimDbMessage(evidenceError, "The proof could not be attached");
      return {
        ok: false,
        message: archived.archived
          ? `The proof could not be attached (${why}). The empty fact was set aside.`
          : `The proof could not be attached (${why}), and setting the empty fact aside failed too (${archived.message}).`,
      };
    }

    if (d.date) {
      const set = await setStatedDate(
        supabase,
        claimId,
        { eventDate: d.date.eventDate, precision: d.date.datePrecision, words: d.date.words, itemId: d.date.itemId },
        d.origin,
      );
      if (!set.ok) return { ok: true, claimId, createdNew: true, warning: `The fact was saved with its proof, but not its date: ${set.message}` };
    }
    return { ok: true, claimId, createdNew: true };
  } catch (err) {
    unstable_rethrow(err); // let Next's redirect / request-time signals through
    return { ok: false, message: plainCaught(err, "The fact could not be saved. Try again.") };
  }
}

/**
 * A second proof from the same kind of source for a fact just created, e.g. the
 * sentence on the saved page that names the dock vendor when the suggestion's
 * quote does not (owner, 3 Nov 2026). Same RPC as every proof (add_evidence);
 * already proof for that fact (23505) is fine.
 */
export async function addProofToFact(input: {
  claimId: string;
  proof: FactFromProofInput["proof"];
  origin: FactFromProofInput["origin"];
}): Promise<{ ok: true } | { ok: false; message: string }> {
  await requireUser();
  try {
    return await addProofToFactWith(await createClient(), input);
  } catch (err) {
    unstable_rethrow(err);
    console.error("addProofToFact failed", err);
    return { ok: false, message: "The proof could not be added. Try again." };
  }
}

/** addProofToFact with the caller's client (S-local-51). */
export async function addProofToFactWith(
  supabase: FactWriteClient,
  input: { claimId: string; proof: FactFromProofInput["proof"]; origin: FactFromProofInput["origin"] },
): Promise<{ ok: true } | { ok: false; message: string }> {
  const parsed = z
    .object({ claimId: z.uuid(), proof: inputSchema.shape.proof, origin: inputSchema.shape.origin })
    .safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "The proof is missing something." };
  const { claimId, proof, origin } = parsed.data;
  try {
    const label = await boilerplateProblem(supabase, proof.quote);
    if (label) return { ok: false, message: label };
    const { error } = await supabase.rpc("add_evidence", {
      p_claim_id: claimId,
      p_source_item_id: proof.itemId,
      p_quote: proof.quote,
      p_stance: "supports",
      p_quote_prefix: proof.prefix || undefined,
      p_quote_suffix: proof.suffix || undefined,
      p_quote_translation: proof.translation || undefined,
      p_captured_via: capturedVia(origin),
    });
    if (error && error.code !== "23505") return { ok: false, message: claimDbMessage(error, "The proof could not be added") };
    return { ok: true };
  } catch (err) {
    unstable_rethrow(err);
    console.error("addProofToFact failed", err);
    return { ok: false, message: "The proof could not be added. Try again." };
  }
}
