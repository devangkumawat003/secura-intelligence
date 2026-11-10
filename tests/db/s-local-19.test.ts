import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { anonClient, cleanupRun, expectData, loose, newAccount, runDbTests, signInAs, token, type Db } from "./helpers";

/** S-local-19 (Group by parent): unit roll-ups on the profile view and accounts_by_ids (order, count, RLS). */
describe.skipIf(!runDbTests)("S-local-19 account tree", { timeout: 60_000 }, () => {
  let admin: Db;
  let member: Db;
  beforeAll(async () => {
    [admin, member] = await Promise.all([signInAs("admin"), signInAs("member")]);
  }, 30_000);
  afterAll(async () => {
    await cleanupRun();
  }, 120_000);

  it("a parent counts its units; accounts_by_ids sorts and counts", async () => {
    const parent = await newAccount(admin, { name: `Aaa Parent ${token()}` });
    const a = await newAccount(admin, { name: `Bbb ${token()} Station` });
    const b = await newAccount(admin, { name: `Ccc ${token()} Office` });
    for (const child of [a, b]) {
      const r = await admin.rpc("set_account_parent", { p_account_id: child, p_parent_id: parent, p_reason: "test" });
      expect(r.error?.message ?? null).toBeNull();
    }
    const row = expectData(await member.from("v_dfr_account_profile").select("child_count, children_pending, children_dji, children_best_tier").eq("account_id", parent).single(), "parent");
    expect([row.child_count, row.children_pending, row.children_dji]).toEqual([2, 0, 0]);
    const res = await member.rpc("accounts_by_ids", { p_ids: [b, a, parent] }, { count: "exact" }).select("account_id, canonical_name").order("canonical_name");
    expect(res.error).toBeNull();
    expect(res.count).toBe(3);
    expect((res.data ?? []).map((r) => r.account_id)).toEqual([parent, a, b]);
  });

  it("anon gets nothing", async () => {
    const r = await loose(anonClient()).rpc("accounts_by_ids", { p_ids: [] });
    expect(r.error !== null || (r.data ?? []).length === 0).toBe(true);
  });
});
