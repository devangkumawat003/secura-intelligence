import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { DEFAULT_FRESHNESS_PARAMS, freshnessParamsSchema } from "@/modules/accounts/rules/freshness";
import { anonClient, cleanupRun, expectData, loose, newAccount, runDbTests, signInAs, token, userIdOf, type Db } from "./helpers";

/** V7-2: set_account_owner (rule 9.11, Accounts › Assign owner) and the rule 9.5 freshness rule version. */
describe.skipIf(!runDbTests)("V7-2 accounts", { timeout: 60_000 }, () => {
  let admin: Db;
  let member: Db;
  beforeAll(async () => {
    [admin, member] = await Promise.all([signInAs("admin"), signInAs("member")]);
  }, 30_000);
  afterAll(async () => {
    await cleanupRun();
  }, 120_000);

  it("a member assigns an owner to several accounts; one audit row per changed account; unchanged ones are skipped", async () => {
    const [a, b] = await Promise.all([newAccount(admin, { name: `Polizei Owner A ${token()}` }), newAccount(admin, { name: `Polizei Owner B ${token()}` })]);
    const approver = await userIdOf("approver");
    const r = await member.rpc("set_account_owner", { p_account_ids: [a, b], p_owner_user_id: approver });
    expect(r.error?.message ?? null).toBeNull();
    expect(r.data).toBe(2);
    const rows = expectData(await admin.from("account").select("id, owner_user_id").in("id", [a, b]), "accounts");
    expect(rows.every((x) => x.owner_user_id === approver)).toBe(true);
    const again = await member.rpc("set_account_owner", { p_account_ids: [a, b], p_owner_user_id: approver });
    expect(again.data).toBe(0);
    const audit = expectData(await admin.from("audit_log").select("entity_id, field, actor_source").in("entity_id", [a, b]).eq("field", "owner_user_id"), "audit");
    expect(audit.length).toBe(2);
    expect(audit.every((x) => x.actor_source === "ui")).toBe(true);
  });

  it("refuses an empty list and an unknown owner; anon cannot call it", async () => {
    const id = await newAccount(admin, { name: `Feuerwehr Owner ${token()}` });
    const empty = await member.rpc("set_account_owner", { p_account_ids: [], p_owner_user_id: await userIdOf("member") });
    expect(empty.error?.message).toMatch(/at least one/);
    const unknown = await member.rpc("set_account_owner", { p_account_ids: [id], p_owner_user_id: "00000000-0000-0000-0000-000000000000" });
    expect(unknown.error?.message).toMatch(/active user/);
    const anon = await loose(anonClient()).rpc("set_account_owner", { p_account_ids: [id], p_owner_user_id: "00000000-0000-0000-0000-000000000000" });
    expect(anon.error).not.toBeNull();
  });

  it("the live freshness rule version matches the TS defaults (parity)", async () => {
    const row = expectData(await member.from("rule_version").select("params").eq("rule", "freshness").is("valid_to", null).single(), "rule_version");
    const params = freshnessParamsSchema.parse(row.params);
    expect(params).toEqual(DEFAULT_FRESHNESS_PARAMS);
  });
});
