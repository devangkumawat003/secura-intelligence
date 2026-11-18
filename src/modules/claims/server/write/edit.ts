"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { z } from "zod";
import { refreshScore } from "@/modules/accounts/server";
import { requireUser } from "@/shared/auth/session";
import type { Json } from "@/shared/db/types";
import { rescoreAgencies } from "@/shared/rescore";
import { createClient } from "@/shared/supabase/server";
import { CLAIM_TYPE_SPECS, CLAIM_VALUE_SCHEMAS } from "../../rules/claim-types";
import { stageWordingViolation } from "../../rules/stage";
import { CLAIM_TYPES, DATE_PRECISIONS, DFR_STAGES } from "../../rules/vocab";
import type { ActionResult } from "../read/types";
import { claimDbMessage } from "./errors";
import { readDateFromWords, setStatedDate, wordsOnPage } from "./steps";

// "Edit" on the fact page (S-local-12): a person changes a fact's fields, its
// stage and its date, with a reason. update_claim_fields and set_claim_date
// lock what they change, so automation never overwrites it.

const editSchema = z.object({
  claimId: z.uuid(),
  /** The type's guided fields; null = leave as is. */
  value: z.record(z.string(), z.unknown()).nullable(),
  stage: z.enum(DFR_STAGES).nullable(),
  date: z.discriminatedUnion("mode", [
    z.object({ mode: z.literal("keep") }),
    z.object({ mode: z.literal("none") }),
    z.object({
      mode: z.literal("stated"),
      words: z.string().trim().min(1, "Copy the words from the page that say when.").max(500),
      precision: z.enum(DATE_PRECISIONS).nullable(),
      itemId: z.uuid({ error: "Pick the page that says when." }),
    }),
  ]),
  reason: z.string().trim().min(3, "Say why you changed it.").max(500),
});

export type EditFactInput = z.input<typeof editSchema>;

const claimSchema = z.object({
  claim_type: z.enum(CLAIM_TYPES),
  status: z.string(),
  value: z.record(z.string(), z.unknown()).nullable().catch(null),
  stage: z.enum(DFR_STAGES).nullable(),
  event_date: z.string().nullable(),
  date_precision: z.enum(DATE_PRECISIONS).nullable(),
  date_quote: z.string().nullable(),
  date_source_item_id: z.uuid().nullable(),
  subject_account_id: z.uuid().nullable(),
});

/** Stable JSON for "did it change?" (key order does not matter). */
const stable = (v: Record<string, unknown>) =>
  JSON.stringify(Object.fromEntries(Object.entries(v).sort(([a], [b]) => a.localeCompare(b))));

export async function editFactAction(input: EditFactInput): Promise<ActionResult> {
  await requireUser();
  const parsed = editSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Some fields are missing or invalid." };
  const d = parsed.data;

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("claim")
      .select("claim_type, status, value, stage, event_date, date_precision, date_quote, date_source_item_id, subject_account_id")
      .eq("id", d.claimId)
      .maybeSingle();
    if (error) return { ok: false, message: claimDbMessage(error, "Could not load the fact") };
    if (!data) return { ok: false, message: "Fact not found." };
    const c = claimSchema.parse(data);
    if (c.status === "archived") return { ok: false, message: "This fact is set aside. Bring it back before editing it." };
    const spec = CLAIM_TYPE_SPECS[c.claim_type];

    // Fields: the type's fixed schema has the last word.
    let newValue: Record<string, unknown> | null = null;
    if (d.value) {
      const v = CLAIM_VALUE_SCHEMAS[c.claim_type].safeParse(d.value);
      if (!v.success) return { ok: false, message: v.error.issues.map((i) => i.message).join(" ") };
      const merged = { ...(c.value ?? {}), ...(v.data as Record<string, unknown>) };
      // Optional fields cleared in the form are removed.
      for (const key of Object.keys(CLAIM_VALUE_SCHEMAS[c.claim_type].shape)) {
        if (!(key in (v.data as Record<string, unknown>))) delete merged[key];
      }
      if (stable(merged) !== stable(c.value ?? {})) newValue = merged;
    }

    // Stage: only stage facts; "will / plans to" never supports "Using it".
    let newStage: (typeof DFR_STAGES)[number] | null = null;
    if (d.stage && spec.hasStage && d.stage !== c.stage) {
      const { data: quotes, error: qErr } = await supabase
        .from("claim_evidence")
        .select("quote")
        .eq("claim_id", d.claimId)
        .eq("stance", "supports")
        .limit(500);
      if (qErr) return { ok: false, message: claimDbMessage(qErr, "Could not load the proof") };
      const list = (quotes ?? []).map((q) => q.quote);
      if (list.length > 0 && list.every((q) => stageWordingViolation(d.stage as (typeof DFR_STAGES)[number], q).length > 0)) {
        return { ok: false, message: "Every proof talks about a plan (“will”, “plans to”), not something they do now. Pick an earlier stage." };
      }
      newStage = d.stage;
    }

    // Date: from the page's own words only.
    let date: { eventDate: string; precision: (typeof DATE_PRECISIONS)[number]; words: string; itemId: string } | null | undefined;
    if (d.date.mode === "none") date = c.event_date ? null : undefined;
    if (d.date.mode === "stated") {
      const read = readDateFromWords(d.date.words, d.date.precision);
      if (!read.ok) return { ok: false, message: read.message };
      if (!(await wordsOnPage(supabase, d.date.itemId, read.words))) {
        return { ok: false, message: "These words are not on that page. Copy them exactly as the page writes them." };
      }
      const same =
        c.event_date === read.eventDate && c.date_precision === read.precision && c.date_quote === read.words && c.date_source_item_id === d.date.itemId;
      date = same ? undefined : { eventDate: read.eventDate, precision: read.precision, words: read.words, itemId: d.date.itemId };
    }

    if (newValue === null && newStage === null && date === undefined) return { ok: false, message: "Nothing changed." };

    if (newValue !== null || newStage !== null) {
      const { error: upErr } = await supabase.rpc("update_claim_fields", {
        p_claim_id: d.claimId,
        p_value: (newValue ?? undefined) as Json | undefined, // plain JSON object validated above
        p_stage: newStage ?? undefined,
        p_reason: d.reason,
      });
      if (upErr) return { ok: false, message: claimDbMessage(upErr, "The fact could not be changed") };
    }
    if (date !== undefined) {
      const set = await setStatedDate(supabase, d.claimId, date, "manual", d.reason);
      if (!set.ok) return { ok: false, message: set.message };
    }

    await rescoreAgencies(refreshScore, { claimIds: [d.claimId] });
    revalidatePath("/claims/[id]", "page");
    revalidatePath("/accounts/[id]", "page");
    revalidatePath("/todo");
    return { ok: true, message: "Saved. Your change is marked as set by hand." };
  } catch (err) {
    unstable_rethrow(err); // let Next's redirect / request-time signals through
    return { ok: false, message: err instanceof Error ? err.message : "The fact could not be changed." };
  }
}
