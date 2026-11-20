import { beforeAll, describe, expect, it } from "vitest";
import { anonClient, runDbTests, signInAs, type Db } from "./helpers";

/**
 * S-local-95 (page speed, 19 Nov 2026): the grouped read-only RPCs that replace whole-view reads.
 * - anon is refused every function (grant: authenticated, service_role only).
 * - Signed in, each function's groups add up to the same totals as counting the view directly with the same filters,
 *   so the screens show the numbers they showed before. Read-only: no rows are written.
 */

const COUNTRY = "BE";

describe.skipIf(!runDbTests)("S-local-95 grouped counts for the list pages", { timeout: 120_000 }, () => {
  let approver: Db;
  const anon = anonClient();

  beforeAll(async () => {
    approver = await signInAs("approver");
  }, 30_000);

  it("refuses anon", async () => {
    expect((await anon.rpc("contact_list_summary", { p_country: COUNTRY })).error).not.toBeNull();
    expect((await anon.rpc("lead_state_counts", { p_country: COUNTRY, p_exclude: [] })).error).not.toBeNull();
    expect((await anon.rpc("signals_by_day", { p_country: COUNTRY, p_since: new Date(Date.now() - 84 * 86_400_000).toISOString(), p_hidden_crm: [] })).error).not.toBeNull();
  });

  it("contact_list_summary: groups add up to the view's rows, per status and tier, and lists each account once", async () => {
    const { data, error } = await approver.rpc("contact_list_summary", { p_country: COUNTRY });
    expect(error).toBeNull();
    const sum = data as { groups: Array<{ contact_status: string | null; tier: number | null; n: number }>; accounts: Array<{ id: string; name: string }> };
    const total = sum.groups.reduce((s, g) => s + Number(g.n), 0);
    const all = await approver.from("v_contact_list").select("person_id", { count: "exact", head: true }).eq("country_code", COUNTRY);
    const champions = await approver.from("v_contact_list").select("person_id", { count: "exact", head: true }).eq("country_code", COUNTRY).eq("contact_status", "champion");
    const tier12 = await approver.from("v_contact_list").select("person_id", { count: "exact", head: true }).eq("country_code", COUNTRY).in("tier", [1, 2]);
    expect(total).toBe(all.count);
    expect(sum.groups.filter((g) => g.contact_status === "champion").reduce((s, g) => s + Number(g.n), 0)).toBe(champions.count);
    expect(sum.groups.filter((g) => g.tier === 1 || g.tier === 2).reduce((s, g) => s + Number(g.n), 0)).toBe(tier12.count);
    expect(new Set(sum.accounts.map((a) => a.id)).size).toBe(sum.accounts.length);
  });

  it("lead_state_counts: per-state counts equal the view's, and excluded accounts are left out", async () => {
    const { data, error } = await approver.rpc("lead_state_counts", { p_country: COUNTRY, p_exclude: [] });
    expect(error).toBeNull();
    const rows = (data ?? []) as Array<{ lead_state: string; n: number }>;
    for (const r of rows) {
      const direct = await approver.from("v_lead_board").select("account_id", { count: "exact", head: true }).eq("country_code", COUNTRY).eq("lead_state", r.lead_state);
      expect(Number(r.n)).toBe(direct.count);
    }
    const one = await approver.from("v_lead_board").select("account_id, lead_state").eq("country_code", COUNTRY).not("account_id", "is", null).limit(1);
    const first = one.data?.[0];
    if (first?.account_id) {
      const without = await approver.rpc("lead_state_counts", { p_country: COUNTRY, p_exclude: [first.account_id] });
      const before = rows.find((r) => r.lead_state === first.lead_state)?.n ?? 0;
      const after = ((without.data ?? []) as Array<{ lead_state: string; n: number }>).find((r) => r.lead_state === first.lead_state)?.n ?? 0;
      expect(Number(after)).toBe(Number(before) - 1);
    }
  });

  it("signals_by_day: days add up to the reviewed signals in the window", async () => {
    const since = new Date(Date.now() - 84 * 86_400_000).toISOString();
    const until = new Date(Date.now() + 86_400_000).toISOString();
    const { data, error } = await approver.rpc("signals_by_day", { p_country: COUNTRY, p_since: since, p_hidden_crm: [] });
    expect(error).toBeNull();
    const total = ((data ?? []) as Array<{ n: number }>).reduce((s, d) => s + Number(d.n), 0);
    const direct = await approver.from("v_signal").select("signal_key", { count: "exact", head: true }).eq("country_code", COUNTRY).eq("reviewed", true).gte("occurred_at", since).lte("occurred_at", until);
    // now() in SQL and Date.now() here differ by a moment; a row landing in between could differ by one.
    expect(Math.abs(total - (direct.count ?? 0))).toBeLessThanOrEqual(1);
  });
});
