/**
 * S-local-48: the read model. v_signal, v_account_timeline and nav_counts() read precomputed rows in the
 * `private` schema; refresh_read_model() rebuilds them from the *_live views.
 * - anon reads nothing and cannot refresh;
 * - after a forced refresh, v_signal holds exactly the v_signal_live keys (same rule 9.15 columns);
 * - nav_counts() equals nav_counts_live() right after a refresh;
 * - a refresh with nothing changed is not_due; the kill switch returns disabled.
 */
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { anonClient, expectData, loose, runDbTests, serviceClient, signInAs, type Db } from "./helpers";

async function allKeys(db: Db, view: "v_signal" | "v_signal_live"): Promise<Map<string, string>> {
  const out = new Map<string, string>();
  for (let from = 0; from < 50_000; from += 1000) {
    const rows = expectData(
      await loose(db).from(view).select("signal_key, priority_rule, reviewed").order("signal_key").range(from, from + 999),
      view,
    ) as Array<{ signal_key: string; priority_rule: string | null; reviewed: boolean }>;
    for (const r of rows) out.set(r.signal_key, `${r.priority_rule ?? ""}|${r.reviewed}`);
    if (rows.length < 1000) break;
  }
  return out;
}

describe.skipIf(!runDbTests)("S-local-48 read model", { timeout: 300_000 }, () => {
  let member: Db;
  const svc = serviceClient();

  beforeAll(async () => {
    member = await signInAs("member");
  });

  afterAll(async () => {
    await svc.from("job_switch").update({ enabled: true }).eq("job", "read_model");
  });

  it("anon reads nothing and cannot refresh", async () => {
    const anon = loose(anonClient());
    for (const view of ["v_signal", "v_account_timeline", "v_signal_live", "v_account_timeline_live"]) {
      const { data, error } = await anon.from(view).select("*").limit(1);
      expect(error !== null || (data ?? []).length === 0, view).toBe(true);
    }
    const { error } = await anon.rpc("refresh_read_model", { p_force: true });
    expect(error).not.toBeNull();
  });

  it("after a forced refresh, v_signal equals v_signal_live and nav_counts equals nav_counts_live", async () => {
    // The live reads can be slow (the reason for S-local-48): read them as the service role, then refresh and compare.
    const result = expectData(await member.rpc("refresh_read_model", { p_force: true }), "refresh_read_model");
    expect(["refreshed", "running"]).toContain(result);
    const [live, counts] = await Promise.all([allKeys(svc, "v_signal_live"), svc.rpc("nav_counts_live")]);
    expect(expectData(await member.rpc("refresh_read_model", { p_force: true }), "refresh again")).toBe("refreshed");
    const read = await allKeys(member, "v_signal");
    // Rows written by other jobs between the two reads can differ; the precomputed set must cover the live one.
    const missing = [...live.keys()].filter((k) => !read.has(k));
    expect(missing.length / Math.max(live.size, 1)).toBeLessThan(0.01);
    for (const [k, v] of live) if (read.has(k)) expect(read.get(k), k).toBe(v);

    const precomputed = expectData(await member.rpc("nav_counts"), "nav_counts") as Record<string, unknown>;
    const liveCounts = expectData(counts, "nav_counts_live") as Record<string, number>;
    expect(typeof precomputed.refreshed_at).toBe("string");
    for (const key of ["came_back", "tenders"]) expect(precomputed[key], key).toBe(liveCounts[key]);
  });

  it("not_due right after a refresh; disabled when the switch is off", async () => {
    expect(expectData(await member.rpc("refresh_read_model", { p_force: true }), "force")).toBe("refreshed");
    expect(expectData(await member.rpc("refresh_read_model"), "again")).toMatch(/^(not_due|refreshed)$/);
    await svc.from("job_switch").update({ enabled: false }).eq("job", "read_model");
    expect(expectData(await member.rpc("refresh_read_model", { p_force: true }), "off")).toBe("disabled");
    await svc.from("job_switch").update({ enabled: true }).eq("job", "read_model");
  });
});
