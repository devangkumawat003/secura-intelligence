"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { z } from "zod";
import { createFactFromProof } from "@/modules/claims/server";
import { certificateFacts } from "@/modules/collectors";
import { getSavedPage, getSnapshotText } from "@/modules/evidence/server";
import { checkQuote } from "@/modules/extraction";
import { requireUser } from "@/shared/auth/session";
import { createClient } from "@/shared/supabase/server";
import { WAIVER_WORDS as W } from "@/shared/ui/words";
import { typeTags } from "../rules/sections";

export type WaiverActionResult = { ok: true; message: string; claimId?: string } | { ok: false; message: string };

/**
 * "Add as fact" (P9d, manual twin; S-local-22): a person turns a Certificate
 * of Waiver of a matched operator into a `waiver` fact of the account. The
 * proof is the certificate's own words ("Waiver Number: …") on the saved PDF
 * text, checked like any quote; same write path as every fact.
 */
export async function addWaiverFactAction(input: { waiverId: string }): Promise<WaiverActionResult> {
  try {
    await requireUser();
    const id = z.uuid().safeParse(input.waiverId);
    if (!id.success) return { ok: false, message: "Unknown waiver." };
    const supabase = await createClient();
    const { data: w, error } = await supabase.from("v_waiver_list").select("id, source_item_id, reference, account_id, issued_on, expires_on, waiver_sections").eq("id", id.data).maybeSingle();
    if (error) throw error;
    if (!w?.source_item_id) return { ok: false, message: "Unknown waiver." };
    if (!w.account_id) return { ok: false, message: W.needsAccount };
    const lookup = await getSavedPage(w.source_item_id);
    if (lookup.status !== "ok") return { ok: false, message: "The certificate is not in Saved pages." };
    const snap = await getSnapshotText(lookup.page);
    if (snap.status !== "ok") return { ok: false, message: snap.message };
    const facts = certificateFacts(snap.text);
    const words = facts.numberWords;
    if (!words || !checkQuote({ quote: words, pageText: snap.text }).found) return { ok: false, message: "The certificate's waiver number is not in its saved text, so it cannot be the proof. Add the fact by hand from the page." };
    const sections = (w.waiver_sections ?? []).filter((s): s is string => typeof s === "string");
    const res = await createFactFromProof({
      claimType: "waiver",
      subjectAccountId: w.account_id,
      subjectPersonId: null,
      stage: null,
      value: {
        authority: "FAA",
        reference: facts.waiverNumber ?? w.reference ?? "",
        sections,
        typeTags: typeTags(sections),
        ...(w.issued_on ? { issued: w.issued_on } : {}),
        ...(w.expires_on ? { expires: w.expires_on } : {}),
      },
      proof: { itemId: w.source_item_id, quote: words, prefix: "", suffix: "" },
      origin: "manual",
    });
    if (!res.ok) return { ok: false, message: res.message };
    revalidatePath("/waivers");
    revalidatePath(`/accounts/${w.account_id}`);
    return { ok: true, message: W.factAdded, claimId: res.claimId };
  } catch (err) {
    unstable_rethrow(err);
    console.error("waivers: add fact failed", err);
    return { ok: false, message: "Could not add the fact. Try again." };
  }
}
