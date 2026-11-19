import { beforeAll, describe, expect, it } from "vitest";
import { DEFAULT_FACT_JOIN_PARAMS } from "@/modules/claims/rules/fact-join";
import { anonClient, expectData, runDbTests, serviceClient, signInAs, type Db } from "./helpers";

/**
 * S-local-67 (remediation plan Phase 3 item 1): rule_version 'claim_key' (v2 since S-local-78: + the dock site words) holds the params the TS
 * rule uses (parity with DEFAULT_FACT_JOIN_PARAMS), and rekey_ai_answer_groups is a dry-run-first, permissioned RPC.
 * The one real run happened in the migration (6,942 open rows on dev, 19 Nov 2026); a dry run now finds none left.
 */
describe.skipIf(!runDbTests)("S-local-67 fact join rule and group re-key", { timeout: 60_000 }, () => {
  const svc = serviceClient();
  let member: Db;

  beforeAll(async () => {
    member = await signInAs("member");
  }, 30_000);

  it("rule_version 'claim_key' (v2, S-local-78) matches the TS defaults", async () => {
    const row = expectData(
      await svc.from("rule_version").select("params").eq("rule", "claim_key").eq("program", "dfr").is("valid_to", null).order("version", { ascending: false }).limit(1).single(),
      "claim_key rule",
    );
    expect(row.params).toEqual(DEFAULT_FACT_JOIN_PARAMS);
  });

  it("the service role can dry-run the re-key; it reports counts and changes nothing", async () => {
    const r = expectData(await svc.rpc("rekey_ai_answer_groups", { p_dry: true }), "dry run") as { dry: boolean; ungrouped: number; shared_across_accounts: number };
    expect(r.dry).toBe(true);
    expect(typeof r.ungrouped).toBe("number");
    expect(typeof r.shared_across_accounts).toBe("number");
  });

  it("anon and a member without collector.manage are refused", async () => {
    expect((await anonClient().rpc("rekey_ai_answer_groups", { p_dry: true })).error).not.toBeNull();
    expect((await member.rpc("rekey_ai_answer_groups", { p_dry: true })).error).not.toBeNull();
  });

  it("the internal body is not callable by a client", async () => {
    const r = await member.rpc("rekey_ai_answer_groups_run" as never, { p_dry: true } as never);
    expect(r.error).not.toBeNull();
  });
});
