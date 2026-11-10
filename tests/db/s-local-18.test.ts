import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { addItem, anonClient, cleanupRun, expectData, loose, newAccount, runDbTests, serviceClient, signInAs, type Db } from "./helpers";

/**
 * S-local-18 (Accounts overview): the profile view's new columns and
 * account_overview(): a new account counts in the universe and "added this
 * week", an open AI suggestion counts as pending review, nothing for anon.
 */
type Overview = { funnel: { universe: number }; needs: { new_7d: number; pending_review: number }; added_weekly: { n: number }[] };

describe.skipIf(!runDbTests)("S-local-18 accounts overview", { timeout: 60_000 }, () => {
  let member: Db;
  const svc = serviceClient();
  beforeAll(async () => {
    member = await signInAs("member");
  }, 30_000);
  afterAll(async () => {
    await cleanupRun();
  }, 120_000);

  const overview = async () => expectData(await member.rpc("account_overview", { p_show_blocked: true, p_show_crm: true }), "overview") as unknown as Overview;

  it("anon cannot call it", async () => {
    const r = await loose(anonClient()).rpc("account_overview", {});
    expect(r.error).not.toBeNull();
  });

  it("a new account counts in the universe, this week and the last weekly bar", async () => {
    const before = await overview();
    const id = await newAccount(member);
    const after = await overview();
    // Other sessions may add accounts at the same time on the dev project: at least one more.
    expect(after.funnel.universe).toBeGreaterThanOrEqual(before.funnel.universe + 1);
    expect(after.needs.new_7d).toBeGreaterThanOrEqual(before.needs.new_7d + 1);
    expect(after.added_weekly.length).toBe(12);
    expect((after.added_weekly.at(-1)?.n ?? 0) - (before.added_weekly.at(-1)?.n ?? 0)).toBeGreaterThanOrEqual(1);
    const row = expectData(await member.from("v_dfr_account_profile").select("created_at, dji_dock_proven, open_answers").eq("account_id", id).single(), "row");
    expect(row.created_at).not.toBeNull();
    expect([row.dji_dock_proven, row.open_answers]).toEqual([false, 0]);
  });

  it("an open AI suggestion makes the account pending review", async () => {
    const id = await newAccount(member);
    const before = await overview();
    const page = await addItem(member, `s18/${Date.now()}`, "strong");
    expectData(
      await svc.rpc("propose_answer", { p_account_id: id, p_question: "dock", p_field: "vendor", p_value: { vendor: "DJI" }, p_words: "DJI", p_source_item_id: page.item_id, p_quote_start: 0, p_quote_end: 3, p_origin: "import" }),
      "propose",
    );
    const after = await overview();
    expect(after.needs.pending_review).toBeGreaterThanOrEqual(before.needs.pending_review + 1);
    const row = expectData(await member.from("v_dfr_account_profile").select("open_answers").eq("account_id", id).single(), "row");
    expect(row.open_answers).toBe(1);
  });
});
