import "server-only";
import { unstable_rethrow } from "next/navigation";
import { createClient } from "@/shared/supabase/server";

/**
 * After a fact or champion changes, re-check the agency's score (Fit + Intent)
 * (owner decision 25). Best effort: a failed re-check never fails the action
 * the person took; the score card's "Re-check score" stays available.
 *
 * The scorer is passed in (accounts' `refreshScore`) so shared/ never imports
 * a module; callers resolve which agency to re-check.
 */
export type Rescore = (accountId: string) => Promise<unknown>;

export async function rescoreAgencies(
  rescore: Rescore,
  ref: { accountIds?: (string | null | undefined)[]; claimIds?: string[]; evidenceIds?: string[]; championIds?: string[] },
): Promise<void> {
  try {
    const supabase = await createClient();
    const ids = new Set<string>((ref.accountIds ?? []).filter((x): x is string => !!x));
    const claimIds = [...(ref.claimIds ?? [])];
    if (ref.evidenceIds?.length) {
      const { data } = await supabase.from("claim_evidence").select("claim_id").in("id", ref.evidenceIds);
      for (const r of data ?? []) claimIds.push(r.claim_id);
    }
    if (claimIds.length) {
      const { data } = await supabase.from("claim").select("subject_account_id").in("id", claimIds);
      for (const r of data ?? []) if (r.subject_account_id) ids.add(r.subject_account_id);
    }
    if (ref.championIds?.length) {
      const { data } = await supabase.from("champion").select("agency_account_id").in("id", ref.championIds);
      for (const r of data ?? []) ids.add(r.agency_account_id);
    }
    for (const id of ids) await rescore(id);
  } catch (err) {
    unstable_rethrow(err);
    console.error("rescoreAgencies failed", err);
  }
}
