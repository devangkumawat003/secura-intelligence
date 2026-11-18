import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { DEFAULT_SCORING_PARAMS } from "@/modules/accounts";
import { anonClient, cleanupRun, expectData, loose, newAccount, runDbTests, serviceClient, setScore, signInAs, type Db } from "./helpers";

/**
 * S-local-56 (owner decision 25, rule 9.7 v2): save_account_score stores Fit, Intent, the 0–100 score and the tier
 * (Tier 1 = both at the cut-off, Tier 2 = one of them, Tier 3 = neither, the same rule as fit-intent.ts); a tier
 * change is audited; values outside 0–100 and an unknown rule version are refused; anon cannot call it.
 */
describe.skipIf(!runDbTests)("S-local-56 Fit + Intent", { timeout: 90_000 }, () => {
  let member: Db;
  const svc = serviceClient();

  beforeAll(async () => {
    member = await signInAs("member");
  }, 30_000);

  afterAll(async () => {
    await cleanupRun();
  }, 60_000);

  async function profiled(): Promise<string> {
    const id = await newAccount(member);
    expect((await member.rpc("set_dfr_profile", { p_account_id: id, p_agency_type: "police_local" })).error).toBeNull();
    return id;
  }

  it("tiers follow the cut-off rule (parity with fit-intent.ts) and the score is the average", async () => {
    const cut = DEFAULT_SCORING_PARAMS.tierCutoff;
    const id = await profiled();
    for (const [fit, intent, tier] of [
      [cut, cut, 1],
      [80, cut - 1, 2],
      [cut - 1, 90, 2],
      [10, 10, 3],
    ] as const) {
      const r = await setScore(member, id, fit, intent);
      expect(r.tier).toBe(tier);
      const row = expectData(await member.from("account_dfr_profile").select("fit_score, intent_score, score, tier").eq("account_id", id).single(), "profile");
      expect(row).toMatchObject({ fit_score: fit, intent_score: intent, score: Math.round((fit + intent) / 2), tier });
    }
  });

  it("a tier change is audited", async () => {
    const id = await profiled();
    await setScore(member, id, 10, 10);
    await setScore(member, id, 90, 90);
    const audits = expectData(await svc.from("audit_log").select("old_value, new_value").eq("entity_id", id).eq("field", "tier"), "audit");
    expect(audits.some((a) => a.new_value === 1)).toBe(true);
  });

  it("refuses values outside 0–100, an unknown rule version, and anon", async () => {
    const id = await profiled();
    const rule = expectData(await svc.from("rule_version").select("id").eq("rule", "scoring").is("valid_to", null).limit(1).single(), "rule");
    const bad = await member.rpc("save_account_score", { p_account_id: id, p_fit: 101, p_intent: 0, p_breakdown: {}, p_rule_version_id: rule.id });
    expect(bad.error?.code).toBe("22023");
    const other = expectData(await svc.from("rule_version").select("id").eq("rule", "radar").limit(1).single(), "other rule");
    expect((await member.rpc("save_account_score", { p_account_id: id, p_fit: 50, p_intent: 50, p_breakdown: {}, p_rule_version_id: other.id })).error?.code).toBe("22023");
    const anon = await loose(anonClient()).rpc("save_account_score", { p_account_id: id, p_fit: 50, p_intent: 50, p_breakdown: {}, p_rule_version_id: rule.id });
    expect(anon.error).not.toBeNull();
  });
});
