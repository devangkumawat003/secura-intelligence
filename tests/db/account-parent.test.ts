import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { anonClient, cleanupRun, expectData, loose, newAccount, runDbTests, signInAs, token, type Db } from "./helpers";

/**
 * FR-ACCT-2, the account page's "Part of" picker: set_account_parent sets,
 * changes and removes a parent; approver/admin only; same country unless the
 * parent is a parent body; no loops; locks the field; audited as 'set_parent'.
 */
describe.skipIf(!runDbTests)("set_account_parent (Part of picker)", { timeout: 60_000 }, () => {
  let approver: Db;
  let member: Db;
  beforeAll(async () => {
    [approver, member] = await Promise.all([signInAs("approver"), signInAs("member")]);
  }, 30_000);
  afterAll(async () => {
    await cleanupRun();
  }, 120_000);

  const parentOf = async (id: string) =>
    expectData(await approver.from("account").select("parent_account_id, locked_fields").eq("id", id).single(), "account");

  it("sets, changes and removes a parent; locks the field; audits each change", async () => {
    const stateA = await newAccount(approver, { name: `State Police ${token()}` });
    const stateB = await newAccount(approver, { name: `Other State Police ${token()}` });
    const unit = await newAccount(approver, { name: `Police HQ ${token()}` });

    expect((await approver.rpc("set_account_parent", { p_account_id: unit, p_parent_id: stateA, p_reason: "listed as a unit" })).error).toBeNull();
    let a = await parentOf(unit);
    expect(a.parent_account_id).toBe(stateA);
    expect(a.locked_fields).toContain("parent_account_id");

    expect((await approver.rpc("set_account_parent", { p_account_id: unit, p_parent_id: stateB, p_reason: "moved in the 2026 reform" })).error).toBeNull();
    expect((await parentOf(unit)).parent_account_id).toBe(stateB);

    // null removes the parent (the generated types mark the argument as a string).
    expect((await approver.rpc("set_account_parent", { p_account_id: unit, p_parent_id: null as unknown as string, p_reason: "not a unit after all" })).error).toBeNull();
    a = await parentOf(unit);
    expect(a.parent_account_id).toBeNull();

    const audit = expectData(
      await approver.from("audit_log").select("reason, new_value").eq("entity_id", unit).eq("field", "set_parent").order("at"),
      "audit",
    );
    expect(audit.map((r) => r.reason)).toEqual(["listed as a unit", "moved in the 2026 reform", "not a unit after all"]);
  });

  it("refuses a member, a loop and another country", async () => {
    const top = await newAccount(approver, { name: `Top ${token()}` });
    const mid = await newAccount(approver, { name: `Mid ${token()}` });
    const abroad = await newAccount(approver, { name: `Abroad ${token()}`, country: "ZY" });
    expect((await approver.rpc("set_account_parent", { p_account_id: mid, p_parent_id: top, p_reason: "unit" })).error).toBeNull();

    const byMember = await member.rpc("set_account_parent", { p_account_id: mid, p_parent_id: null as unknown as string, p_reason: "try" });
    expect(byMember.error?.code).toBe("42501");

    const loop = await approver.rpc("set_account_parent", { p_account_id: top, p_parent_id: mid, p_reason: "loop" });
    expect(loop.error?.message).toMatch(/cycle/);

    const self = await approver.rpc("set_account_parent", { p_account_id: top, p_parent_id: top, p_reason: "self" });
    expect(self.error?.message).toMatch(/its own parent/);

    const other = await approver.rpc("set_account_parent", { p_account_id: top, p_parent_id: abroad, p_reason: "abroad" });
    expect(other.error?.hint).toBe("other_country");
  });

  it("anon cannot call it", async () => {
    const r = await loose(anonClient()).rpc("set_account_parent", {
      p_account_id: "00000000-0000-0000-0000-000000000000",
      p_parent_id: null,
      p_reason: "anon",
    });
    expect(r.error).not.toBeNull();
  });
});
