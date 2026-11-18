import "server-only";
import { parseProofQuoteParams, type ProofQuoteParams } from "@/modules/claims";
import type { Db } from "./db";

/**
 * The live `rule_version 'proof_quote'` params (S-local-68: boilerplate form labels, the dock maker window) for the
 * answer check; the claims defaults when no live row is readable (never throws).
 */
export async function loadProofQuoteParams(db: Db): Promise<ProofQuoteParams> {
  const now = new Date().toISOString();
  try {
    const { data } = await db
      .from("rule_version")
      .select("params")
      .eq("rule", "proof_quote")
      .eq("program", "dfr")
      .lte("valid_from", now)
      .or(`valid_to.is.null,valid_to.gt.${now}`)
      .order("version", { ascending: false })
      .limit(1)
      .maybeSingle();
    return parseProofQuoteParams(data?.params);
  } catch {
    return parseProofQuoteParams(null);
  }
}
