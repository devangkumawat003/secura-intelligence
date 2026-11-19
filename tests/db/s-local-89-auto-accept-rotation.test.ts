import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { anonClient, cleanupRun, expectData, newAccount, runDbTests, serviceClient, signInAs, type Db } from "./helpers";

/**
 * S-local-89 (remediation plan Phase 7): the Auto-accept job records what it looked at (auto_accept_look) through
 * record_auto_accept_looks, service role only; people and anon cannot write it; anon cannot read it; the queue views
 * read for the job.
 */
describe.skipIf(!runDbTests)("S-local-89 Auto-accept rotation", { timeout: 120_000 }, () => {
  let member: Db;
  const svc = serviceClient();
  const anon = anonClient();
  let accountId = "";

  beforeAll(async () => {
    member = await signInAs("member");
    accountId = await newAccount(member);
  }, 30_000);

  afterAll(async () => {
    await svc.from("auto_accept_look").delete().eq("subject_id", accountId);
    await cleanupRun();
  }, 60_000);

  it("the job (service role) records a look and updates it in place", async () => {
    const first = await svc.rpc("record_auto_accept_looks", { p_kind: "account", p_looks: [{ id: accountId, newestSeenAt: "2026-11-19T08:00:00Z", outcome: "nothing" }] });
    expect(first.error).toBeNull();
    expect(first.data).toBe(1);
    const again = await svc.rpc("record_auto_accept_looks", { p_kind: "account", p_looks: [{ id: accountId, newestSeenAt: "2026-11-19T09:00:00Z", outcome: "acted" }] });
    expect(again.error).toBeNull();
    const row = expectData(await svc.from("auto_accept_look").select("subject_kind, newest_seen_at, outcome").eq("subject_id", accountId).single(), "look");
    expect(row.subject_kind).toBe("account");
    expect(row.outcome).toBe("acted");
    expect(Date.parse(row.newest_seen_at ?? "")).toBe(Date.parse("2026-11-19T09:00:00Z"));
  });

  it("refuses a bad kind", async () => {
    const r = await svc.rpc("record_auto_accept_looks", { p_kind: "claim", p_looks: [] });
    expect(r.error).not.toBeNull();
  });

  it("a person cannot write looks", async () => {
    const r = await member.rpc("record_auto_accept_looks", { p_kind: "account", p_looks: [{ id: accountId, newestSeenAt: null, outcome: "nothing" }] });
    expect(r.error).not.toBeNull();
  });

  it("anon reads nothing", async () => {
    const r = await anon.from("auto_accept_look").select("subject_id").eq("subject_id", accountId);
    expect(r.data ?? []).toEqual([]);
  });

  it("the queue views read for the job", async () => {
    expect((await svc.from("v_auto_accept_accounts").select("account_id, oldest_open_at, newest_open_at, looked_at").order("account_id").limit(1)).error).toBeNull();
    expect((await svc.from("v_auto_accept_names").select("mention_id, country_code, newest_open_at").order("mention_id").limit(1)).error).toBeNull();
  });
});
