import { describe, expect, it } from "vitest";
import { anonClient, loose, runDbTests, serviceClient } from "./helpers";

/**
 * S-local-115: v_event_accounts.is_secura_crm is true exactly when the account has an un-gone FlytForce company link
 * (not a contact) whose pod is Secura. Checked against crm_link on the live rows (parity), and anon reads nothing.
 */
describe.skipIf(!runDbTests)("S-local-115 FlytForce accounts tagged Secura at events", { timeout: 90_000 }, () => {
  const svc = loose(serviceClient());

  it("anon cannot read the view", async () => {
    const { data } = await loose(anonClient()).from("v_event_accounts").select("account_id").limit(1);
    expect(data ?? []).toHaveLength(0);
  });

  it("the flag matches crm_link for every account at an event", async () => {
    const rows: Array<{ account_id: string; is_secura_crm: boolean }> = [];
    for (let f = 0; ; f += 1000) {
      const { data, error } = await svc.from("v_event_accounts").select("account_id, is_secura_crm").order("account_id").range(f, f + 999);
      expect(error).toBeNull();
      rows.push(...((data ?? []) as typeof rows));
      if ((data ?? []).length < 1000) break;
    }
    const links: Array<{ account_id: string }> = [];
    for (let f = 0; ; f += 1000) {
      const { data, error } = await svc
        .from("crm_link")
        .select("account_id")
        .eq("crm_system", "flytforce")
        .neq("kind", "contact")
        .ilike("pod", "secura")
        .is("gone_at", null)
        .not("account_id", "is", null)
        .order("id")
        .range(f, f + 999);
      expect(error).toBeNull();
      links.push(...((data ?? []) as typeof links));
      if ((data ?? []).length < 1000) break;
    }
    const secura = new Set(links.map((l) => l.account_id));
    const wrong = rows.filter((r) => r.is_secura_crm !== secura.has(r.account_id));
    expect(wrong).toEqual([]);
  });
});
