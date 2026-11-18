import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { orderFeedQueries } from "@/modules/collectors/rules/query-order";
import { upkeepMayEnable } from "@/modules/collectors/rules/radar";
import { cleanupRun, expectData, loose, newAccount, runDbTests, serviceClient, signInAs, token, type Db } from "./helpers";

/**
 * S-local-73 (remediation plan Phase 4 items 1 and 2): feed_query.position follows the template, so a re-inserted row
 * keeps its place (parity with rules/query-order.ts); feed_run_finish stores p_read_from and leaves it alone when null;
 * enable_account_watches() switches on account watches no person chose off (parity with upkeepMayEnable) and only the
 * service role may call it.
 */
const mine = new Set<string>();

async function cleanup() {
  const svc = loose(serviceClient());
  const ids = [...mine];
  if (!ids.length) return;
  const { data: runs } = await svc.from("job_run").select("id").in("feed_id", ids);
  const runIds = (runs ?? []).map((r: { id: string }) => r.id);
  if (runIds.length) await svc.from("job_run").delete().in("id", runIds);
  await svc.from("feed_query").delete().in("feed_id", ids);
  await svc.from("audit_log").delete().in("entity_id", ids);
  await svc.from("feed").delete().in("id", ids);
}

describe.skipIf(!runDbTests)("S-local-73 feed cursor, search order, watch upkeep", { timeout: 90_000 }, () => {
  const svc = serviceClient();
  let approver: Db;

  beforeAll(async () => {
    approver = await signInAs("approver");
  }, 30_000);

  afterAll(async () => {
    await cleanup();
    await cleanupRun();
  }, 120_000);

  async function topicFeed(): Promise<string> {
    const id = expectData(await svc.rpc("create_feed", { p_kind: "topic", p_lane: "news", p_name: `S-local-73 test ${token()}`, p_country: "ZZ", p_enabled: true, p_schedule: "manual", p_source_url: `test:s-local-73:${token()}` }), "create topic feed");
    mine.add(id);
    return id;
  }

  it("a changed template row keeps its template place (was: last by creation time)", async () => {
    const feed = await topicFeed();
    const t = (q: string) => ({ query: q, language: "en", country: "ZZ" });
    expectData(await svc.rpc("set_feed_queries", { p_feed_id: feed, p_queries: [t("dock search"), t("drone search"), t("vendor search")], p_origin: "template" }), "first template");
    // The 18 Nov plural change: the first search's text changes, so its row is retired and a new one inserted.
    expectData(await svc.rpc("set_feed_queries", { p_feed_id: feed, p_queries: [t("dock search OR docks"), t("drone search"), t("vendor search")], p_origin: "template" }), "second template");
    const rows = expectData(await svc.from("feed_query").select("id, query, position, created_at").eq("feed_id", feed).is("retired_at", null), "rows");
    expect(orderFeedQueries(rows).map((r) => r.query)).toEqual(["dock search OR docks", "drone search", "vendor search"]);
    expect(rows.find((r) => r.query === "dock search OR docks")?.position).toBe(0);
    // Creation order alone would have put it last.
    expect([...rows].sort((a, b) => a.created_at.localeCompare(b.created_at)).at(-1)?.query).toBe("dock search OR docks");
  });

  it("feed_run_finish stores read_from, and keeps it when none is passed", async () => {
    const feed = await topicFeed();
    const begin = expectData(await svc.rpc("feed_run_begin", { p_feed_id: feed }), "begin")[0];
    expect(begin?.outcome).toBe("started");
    const at = "2026-11-05T00:00:00.000Z";
    expect((await svc.rpc("feed_run_finish", { p_run_id: begin?.run_id ?? "", p_status: "failed", p_error: "test", p_stop_reason: "error", p_read_from: at })).error).toBeNull();
    const after = expectData(await svc.from("feed").select("read_from, last_run_at").eq("id", feed).single(), "feed");
    expect(new Date(after.read_from ?? "").toISOString()).toBe(at);
    expect(after.last_run_at).not.toBeNull();
    const again = expectData(await svc.rpc("feed_run_begin", { p_feed_id: feed }), "begin 2")[0];
    expect((await svc.rpc("feed_run_finish", { p_run_id: again?.run_id ?? "", p_status: "succeeded", p_stop_reason: "done" })).error).toBeNull();
    const kept = expectData(await svc.from("feed").select("read_from").eq("id", feed).single(), "feed 2");
    expect(new Date(kept.read_from ?? "").toISOString()).toBe(at);
  });

  it("enable_account_watches: service role only; switches on what no person chose off (parity with upkeepMayEnable)", async () => {
    const denied = await approver.rpc("enable_account_watches");
    expect(denied.error).not.toBeNull();

    // A: created off by a job (the research agent's watches). B: a person switched it off. C: a person created it off.
    // D: a person switched it off then on (latest person change = on), then something other than a person switched it off.
    const [a1, a2, a3, a4] = await Promise.all([newAccount(approver), newAccount(approver), newAccount(approver), newAccount(approver)]);
    const watch = async (db: Db, accountId: string, enabled: boolean) => {
      const id = expectData(await db.rpc("create_feed", { p_kind: "account_watch", p_lane: "news", p_name: `Watch: S-local-73 ${token()}`, p_account_id: accountId, p_country: "ZZ", p_enabled: enabled }), "watch");
      mine.add(id);
      return id;
    };
    const A = await watch(svc, a1, false);
    const B = await watch(svc, a2, true);
    expect((await approver.rpc("set_feed_enabled", { p_feed_id: B, p_enabled: false, p_reason: "S-local-73 test: a person's off" })).error).toBeNull();
    const C = await watch(approver, a3, false);
    const D = await watch(svc, a4, true);
    expect((await approver.rpc("set_feed_enabled", { p_feed_id: D, p_enabled: false, p_reason: "S-local-73 test" })).error).toBeNull();
    expect((await approver.rpc("set_feed_enabled", { p_feed_id: D, p_enabled: true, p_reason: "S-local-73 test" })).error).toBeNull();
    // Then switched off by a job (not a person): upkeep may switch it back on.
    await loose(svc).from("feed").update({ enabled: false }).eq("id", D);

    const n = await svc.rpc("enable_account_watches");
    expect(n.error).toBeNull();
    expect(n.data ?? 0).toBeGreaterThanOrEqual(2);
    const rows = expectData(await svc.from("feed").select("id, enabled").in("id", [A, B, C, D]), "feeds");
    const on = Object.fromEntries(rows.map((r) => [r.id, r.enabled]));
    expect({ A: on[A], B: on[B], C: on[C], D: on[D] }).toEqual({ A: true, B: false, C: false, D: true });

    // Parity: the TS rule decides the same for the same histories.
    const base = { kind: "account_watch", accountId: "x", enabled: false, schedule: "inherit" };
    expect(upkeepMayEnable({ ...base, createdOffByPerson: false, personChanges: [] })).toBe(true);
    expect(upkeepMayEnable({ ...base, createdOffByPerson: false, personChanges: [{ enabled: false, at: "2026-11-19T00:00:00Z" }] })).toBe(false);
    expect(upkeepMayEnable({ ...base, createdOffByPerson: true, personChanges: [] })).toBe(false);
    expect(upkeepMayEnable({ ...base, createdOffByPerson: false, personChanges: [{ enabled: false, at: "2026-11-19T00:00:00Z" }, { enabled: true, at: "2026-11-19T00:00:01Z" }] })).toBe(true);

    // The switch-on is audited as the job, with its reason.
    const audit = expectData(await svc.from("audit_log").select("actor_source, reason, new_value").eq("entity_table", "feed").eq("entity_id", A).eq("field", "enabled"), "audit");
    expect(audit.some((r) => r.actor_source === "job" && r.new_value === true && /Upkeep/.test(r.reason ?? ""))).toBe(true);
  });
});
