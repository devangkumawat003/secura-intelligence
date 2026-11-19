import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { DEFAULT_SCORING_PARAMS, tierOf } from "@/modules/accounts";
import { cleanupRun, expectData, newAccount, runDbTests, serviceClient, setScore, signInAs, type Db } from "./helpers";

/**
 * S-local-88 (owner decision 19 Nov 2026, Tier 2 = option B; rule 9.7 v3): save_account_score's tier equals
 * fit-intent.ts › tierOf on the boundaries, the live 'scoring' row carries tier2IntentAboveWithFit = the TS default,
 * and a tier set by hand (fit_override) is never changed by scoring.
 */
describe.skipIf(!runDbTests)("S-local-88 Tier 2 option B", { timeout: 120_000 }, () => {
  let member: Db;
  let approver: Db;
  const svc = serviceClient();

  beforeAll(async () => {
    member = await signInAs("member");
    approver = await signInAs("approver");
  }, 30_000);

  afterAll(async () => {
    await cleanupRun();
  }, 60_000);

  it("the live scoring row has the option B param (= the TS default)", async () => {
    const row = expectData(await svc.from("rule_version").select("version, params").eq("rule", "scoring").eq("program", "dfr").is("valid_to", null).single(), "rule");
    const params = row.params as Record<string, unknown>;
    expect(params.tier2IntentAboveWithFit).toBe(DEFAULT_SCORING_PARAMS.tier2IntentAboveWithFit);
    expect(params.tierCutoff).toBe(DEFAULT_SCORING_PARAMS.tierCutoff);
  });

  it("SQL tier = tierOf on the boundaries (parity)", async () => {
    const id = await newAccount(member);
    expect((await member.rpc("set_dfr_profile", { p_account_id: id, p_agency_type: "police_local" })).error).toBeNull();
    const c = DEFAULT_SCORING_PARAMS.tierCutoff;
    const grid: [number, number][] = [
      [c, c],
      [c, 0],
      [c, 1],
      [c, c - 1],
      [100, 0],
      [c - 1, 1],
      [0, c],
      [c - 1, c],
      [0, c - 1],
      [0, 0],
      [100, 100],
    ];
    for (const [fit, intent] of grid) {
      const r = await setScore(member, id, fit, intent);
      expect({ fit, intent, tier: r.tier }).toEqual({ fit, intent, tier: tierOf(fit, intent) });
    }
    // The owner's boundaries, stated outright.
    expect((await setScore(member, id, 60, 0)).tier).toBe(3);
    expect((await setScore(member, id, 60, 1)).tier).toBe(2);
    expect((await setScore(member, id, 0, 60)).tier).toBe(2);
  });

  it("a tier set by hand survives a re-score under option B", async () => {
    const id = await newAccount(member);
    expect((await member.rpc("set_dfr_profile", { p_account_id: id, p_agency_type: "police_local" })).error).toBeNull();
    await setScore(member, id, 80, 30);
    expect((await approver.rpc("set_account_tier", { p_account_id: id, p_tier: 2, p_reason: "S-local-88 test" })).error).toBeNull();
    const r = await setScore(member, id, 80, 0); // computed Tier 3 under option B
    expect(r.tier).toBe(3);
    const row = expectData(await svc.from("account_dfr_profile").select("tier, fit_override").eq("account_id", id).single(), "profile");
    expect(row).toMatchObject({ tier: 3, fit_override: 2 });
  });
});
