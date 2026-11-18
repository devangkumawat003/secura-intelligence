"use server";

import { unstable_rethrow } from "next/navigation";
import { refresh } from "next/cache";
import { z } from "zod";
import { refreshScore } from "@/modules/accounts/server";
import { requireUser } from "@/shared/auth/session";
import { plainCaught } from "@/shared/db-errors";
import { rescoreAgencies } from "@/shared/rescore";
import type { Json } from "@/shared/db/types";
import { createClient } from "@/shared/supabase/server";
import { HAND_CLAIM_TYPES, validateClaimDraft } from "../../rules/claim-types";
import { stageScopeFromWords, withStageScope } from "../../rules/stage-scope";
import { DEFAULT_CONFIDENCE_PARAMS, computeConfidence } from "../../rules/confidence";
import { factSentence } from "../../rules/fact-words";
import { CLAIM_TYPES, DATE_PRECISIONS, DFR_STAGES, SOURCE_TIERS, STANCES } from "../../rules/vocab";
import { claimDbMessage, draftClaimKey } from "./errors";
import { CLAIM_COLUMNS, searchClaimsQuery, searchSubjectsQuery, toClaimOptions } from "./queries";
import { archiveEmptyFact, findUndatedTwins, quoteOnPage, readDateFromWords, setStatedDate, wordsOnPage } from "./steps";
import type { AddQuoteResult, ClaimSaved, ClaimSearchResult, CreateClaimResult, SubjectSearchResult } from "./types";

// Server Actions for quote → claim on a saved page (P5, PRD 6.6 step 6,
// FR-SIG-1/2, FR-AIC-1 manual twin). Each validates with Zod, checks the
// session and calls the audited RPCs create_claim / add_evidence (the same
// ones the AI writer will use, captured_via = manual). Confidence is never
// set here: the DB recomputes it and we read it back.

type Supabase = Awaited<ReturnType<typeof createClient>>;

const quoteFields = {
  itemId: z.uuid(),
  quote: z.string().trim().min(1, "Select a quote in the page first.").max(4000, "Quote a sentence or a short passage (4,000 characters max)."),
  prefix: z.string().max(80),
  suffix: z.string().max(80),
  translation: z
    .string()
    .trim()
    .max(4000)
    .optional()
    .transform((v) => (v ? v : undefined)),
};

const proofRowSchema = z.object({
  stance: z.enum(STANCES),
  quote: z.string(),
  source_item: z.object({ id: z.uuid(), origin_item_id: z.uuid().nullable(), tier: z.enum(SOURCE_TIERS) }),
});

/**
 * The fact as saved: its effective status (the DB recomputed it), the plain
 * sentence and what the proof adds up to ("one more trusted source…").
 */
async function readSaved(supabase: Supabase, claimId: string): Promise<ClaimSaved | null> {
  const [claimRes, proofRes] = await Promise.all([
    supabase.from("claim").select(CLAIM_COLUMNS).eq("id", claimId).maybeSingle(),
    supabase.from("claim_evidence").select("stance, quote, source_item(id, origin_item_id, tier)").eq("claim_id", claimId).limit(500),
  ]);
  if (claimRes.error || !claimRes.data || proofRes.error) return null;
  const [claim] = await toClaimOptions(supabase, [claimRes.data]);
  const proof = z.array(proofRowSchema).safeParse(proofRes.data ?? []);
  if (!claim || !proof.success) return null;
  const computed = computeConfidence(
    proof.data.map((p) => ({
      sourceItemId: p.source_item.id,
      originItemId: p.source_item.origin_item_id,
      tier: p.source_item.tier,
      stance: p.stance,
      quote: p.quote,
    })),
    DEFAULT_CONFIDENCE_PARAMS,
  );
  return {
    claimId,
    confidence: claim.confidence,
    isManual: claim.isManual,
    disputed: claim.disputed,
    sentence: factSentence(claim),
    proof: {
      label: claim.confidence,
      disputed: claim.disputed,
      supportingOrigins: computed.supportingOrigins,
      strongOriginsToConfirm: DEFAULT_CONFIDENCE_PARAMS.strongOriginsToConfirm,
    },
  };
}

/** When the read-back fails, still answer with what we know. */
const fallbackSaved = (claimId: string): ClaimSaved => ({
  claimId,
  confidence: "single_weak_source",
  isManual: false,
  disputed: false,
  sentence: "The fact is saved.",
  proof: { label: "single_weak_source", disputed: false, supportingOrigins: { primary: 0, strong: 0, weak: 0 }, strongOriginsToConfirm: DEFAULT_CONFIDENCE_PARAMS.strongOriginsToConfirm },
});

// ---------------------------------------------------------------------------
// New claim from a quote
// ---------------------------------------------------------------------------

const createInput = z.object({
  ...quoteFields,
  claimType: z.enum(CLAIM_TYPES),
  subjectAccountId: z.uuid().nullable(),
  subjectPersonId: z.uuid().nullable(),
  stage: z.enum(DFR_STAGES).nullable(),
  /**
   * "The page says when": the words on this page that state the date, and how
   * exact to keep it (null = as exact as the words). Null = "The page doesn't
   * say": no date; screens show when it was seen (S-local-12).
   */
  date: z
    .object({
      words: z.string().trim().min(1, "Copy the words from the page that say when.").max(500),
      precision: z.enum(DATE_PRECISIONS).nullable().default(null),
    })
    .nullable()
    .default(null),
  value: z.record(z.string(), z.unknown()),
  /** The person saw the same-key suggestion (9.4) and chose to create anyway. */
  allowDuplicate: z.boolean().default(false),
});

export type CreateClaimFromQuoteInput = z.input<typeof createInput>;

/**
 * validateClaimDraft → (same-fact suggestion) → create_claim (no date) →
 * add_evidence (supports, manual) → set_claim_date when the page says when.
 * Returns every validation problem at once.
 *
 * Same-fact suggestion: with no stated date, an existing fact with the same
 * agency + kind (+ stage, + person); with a stated date, the claim key (9.4).
 */
export async function createClaimFromQuote(input: CreateClaimFromQuoteInput): Promise<CreateClaimResult> {
  await requireUser();
  const parsed = createInput.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      kind: "invalid",
      message: "Check the highlighted fields.",
      problems: parsed.error.issues.map((i) => ({ field: i.path.join(".") || "form", message: i.message })),
    };
  }
  const d = parsed.data;
  if (!HAND_CLAIM_TYPES.includes(d.claimType)) {
    return {
      ok: false,
      kind: "invalid",
      message: "This kind of fact can't be added by hand yet.",
      problems: [{ field: "claimType", message: "Pick one of the kinds of fact offered here." }],
    };
  }

  const draft = validateClaimDraft({
    claimType: d.claimType,
    subjectAccountId: d.subjectAccountId,
    subjectPersonId: d.subjectPersonId,
    stage: d.stage,
    eventDate: null,
    datePrecision: null,
    value: d.value,
    quote: d.quote,
  });
  const problems = draft.ok ? [] : [...draft.problems];

  // The date only from the page's own words (S-local-12).
  const stated = d.date ? readDateFromWords(d.date.words, d.date.precision) : null;
  if (stated && !stated.ok) problems.push({ field: "dateWords", message: stated.message });
  if (!draft.ok || problems.length > 0) return { ok: false, kind: "invalid", message: "Check the highlighted fields.", problems };

  const supabase = await createClient();
  // Quote or nothing: the selection the browser sent must be in the saved page text.
  const onPage = await quoteOnPage(supabase, d.itemId, d.quote);
  if (!onPage.ok) {
    return { ok: false, kind: "invalid", message: "Check the highlighted fields.", problems: [{ field: "quote", message: onPage.message }] };
  }
  if (stated?.ok && !(await wordsOnPage(supabase, d.itemId, stated.words, d.quote))) {
    return {
      ok: false,
      kind: "invalid",
      message: "Check the highlighted fields.",
      problems: [{ field: "dateWords", message: "These words are not on this page. Copy them exactly as the page writes them." }],
    };
  }

  // A matching fact only SUGGESTS adding this page as proof to it.
  if (!d.allowDuplicate) {
    let rows: unknown[] = [];
    if (stated?.ok) {
      const key = draftClaimKey({
        subjectAccountId: draft.subjectAccountId,
        claimType: draft.claimType,
        eventDate: stated.eventDate,
        datePrecision: stated.precision,
      });
      if (key) {
        const { data, error } = await supabase
          .from("claim")
          .select(CLAIM_COLUMNS)
          .eq("claim_key", key)
          .neq("status", "archived")
          .order("created_at", { ascending: false })
          .limit(5);
        if (error) return { ok: false, kind: "error", message: claimDbMessage(error, "Could not check whether you already have this fact") };
        rows = data ?? [];
      }
    } else {
      const twins = await findUndatedTwins(supabase, draft, d.itemId);
      if (twins.error) return { ok: false, kind: "error", message: twins.error };
      rows = twins.rows;
    }
    if (rows.length > 0) {
      return {
        ok: false,
        kind: "duplicate",
        message: "You already have this fact. Add this page as proof instead?",
        duplicates: await toClaimOptions(supabase, rows),
      };
    }
  }

  const { data: claimId, error: createError } = await supabase.rpc("create_claim", {
    p_claim_type: draft.claimType,
    p_subject_account_id: draft.subjectAccountId ?? undefined,
    p_subject_person_id: draft.subjectPersonId ?? undefined,
    // S-local-45: a stage fact is marked dock / drones from its quote's words unless the person chose.
    p_value: withStageScope(draft.claimType, draft.value as Record<string, unknown>, d.quote) as Json, // plain JSON object validated by CLAIM_VALUE_SCHEMAS
    p_stage: draft.stage ?? undefined,
    p_program: "dfr", // never a date here: set_claim_date adds it with its words, after the proof

  });
  if (createError || !claimId) {
    return {
      ok: false,
      kind: "error",
      message: createError ? claimDbMessage(createError, "The fact could not be saved") : "The fact could not be saved. Try again.",
    };
  }

  const { error: evidenceError } = await supabase.rpc("add_evidence", {
    p_claim_id: claimId,
    p_source_item_id: d.itemId,
    p_quote: d.quote,
    p_stance: "supports",
    p_quote_prefix: d.prefix || undefined,
    p_quote_suffix: d.suffix || undefined,
    p_quote_translation: d.translation,
    p_captured_via: "manual",
  });
  if (evidenceError) {
    // Evidence or nothing: a claim must not stand without its quote. Archive it (no hard deletes).
    const archive = await archiveEmptyFact(supabase, claimId);
    refresh();
    const why = claimDbMessage(evidenceError, "The proof could not be attached");
    return {
      ok: false,
      kind: "evidence_failed",
      claimId,
      archived: archive.archived,
      message: !archive.archived
        ? `The fact was saved but this page could not be added as its proof (${why}). Setting it aside also failed (${archive.message}), so it has no proof: open it and add the proof or set it aside.`
        : `The fact was saved but this page could not be added as its proof (${why}). The empty fact was set aside so it does not count. Try again.`,
    };
  }

  let message = "Fact saved, with this page as proof.";
  if (stated?.ok) {
    const set = await setStatedDate(supabase, claimId, { ...stated, itemId: d.itemId }, "manual");
    message = set.ok
      ? "Fact saved, with this page as proof and the date it states."
      : `Fact saved, with this page as proof. The date was not saved (${set.message}); add it on the fact page.`;
  }

  const saved = await readSaved(supabase, claimId);
  refresh();
  await rescoreAgencies(refreshScore, { claimIds: [claimId] });
  return { ok: true, message, ...(saved ?? fallbackSaved(claimId)) };
}

// ---------------------------------------------------------------------------
// Add a quote to an existing claim
// ---------------------------------------------------------------------------

const addInput = z.object({
  ...quoteFields,
  claimId: z.uuid({ error: "Pick a fact." }),
  stance: z.enum(STANCES, { error: "Say whether this page agrees or disagrees." }),
});

export type AddQuoteToClaimInput = z.input<typeof addInput>;

/** add_evidence (manual) → the recomputed confidence and disputed flag. */
export async function addQuoteToClaim(input: AddQuoteToClaimInput): Promise<AddQuoteResult> {
  await requireUser();
  const parsed = addInput.safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "That selection can't be used as proof." };
  const d = parsed.data;
  const supabase = await createClient();

  const { data: claim, error: claimError } = await supabase.from("claim").select("status, claim_type").eq("id", d.claimId).maybeSingle();
  if (claimError) return { ok: false, message: claimDbMessage(claimError, "Could not load the fact") };
  if (!claim) return { ok: false, message: "That fact no longer exists." };
  if (claim.status === "archived") return { ok: false, message: "That fact was set aside. Pick another one." };

  // Quote or nothing: the selection the browser sent must be in the saved page text.
  const onPage = await quoteOnPage(supabase, d.itemId, d.quote);
  if (!onPage.ok) return { ok: false, message: onPage.message };

  const { error } = await supabase.rpc("add_evidence", {
    p_claim_id: d.claimId,
    p_source_item_id: d.itemId,
    p_quote: d.quote,
    p_stance: d.stance,
    p_quote_prefix: d.prefix || undefined,
    p_quote_suffix: d.suffix || undefined,
    p_quote_translation: d.translation,
    p_captured_via: "manual",
  });
  if (error) return { ok: false, message: claimDbMessage(error, "The proof could not be added") };
  // S-local-45: supporting proof about the dock marks a stage fact as about the dock (code; never over a person's choice).
  if (claim.claim_type === "stage" && d.stance === "supports" && stageScopeFromWords(d.quote) === "dock") {
    await supabase.rpc("set_stage_scope", { p_claim_id: d.claimId, p_scope: "dock", p_by_hand: false, p_reason: "S-local-45: the new proof names a dock, drone-in-a-box or DFR" });
  }

  await rescoreAgencies(refreshScore, { claimIds: [d.claimId] });
  const saved = await readSaved(supabase, d.claimId);
  refresh();
  return {
    ok: true,
    message: d.stance === "supports" ? "Added as proof: this page agrees." : "Added as proof: this page disagrees.",
    ...(saved ?? fallbackSaved(d.claimId)),
  };
}

// ---------------------------------------------------------------------------
// Searches for the pickers
// ---------------------------------------------------------------------------

const searchInput = z.object({ kind: z.enum(["account", "person"]), q: z.string().trim().max(200) });

/** Any organisation or person by name (≤ 20), for the subject pickers. */
export async function searchQuoteSubjects(input: z.input<typeof searchInput>): Promise<SubjectSearchResult> {
  await requireUser();
  const parsed = searchInput.safeParse(input);
  if (!parsed.success) return { ok: false, message: "That search can't be run." };
  try {
    const supabase = await createClient();
    return { ok: true, hits: await searchSubjectsQuery(supabase, parsed.data.kind, parsed.data.q) };
  } catch (err) {
    unstable_rethrow(err); // let Next's redirect / request-time signals through
    return { ok: false, message: plainCaught(err, "Search failed. Try again.") };
  }
}

const claimSearchInput = z.object({ q: z.string().trim().max(200) });

/** Claims about organisations or people whose name contains `q` (≤ 20, non-archived). */
export async function searchQuoteClaims(input: z.input<typeof claimSearchInput>): Promise<ClaimSearchResult> {
  await requireUser();
  const parsed = claimSearchInput.safeParse(input);
  if (!parsed.success) return { ok: false, message: "That search can't be run." };
  try {
    const supabase = await createClient();
    return { ok: true, hits: await searchClaimsQuery(supabase, parsed.data.q) };
  } catch (err) {
    unstable_rethrow(err); // let Next's redirect / request-time signals through
    return { ok: false, message: plainCaught(err, "Search failed. Try again.") };
  }
}
