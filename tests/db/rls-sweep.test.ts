import { describe, expect, it } from "vitest";
import { anonClient, loose, runDbTests, serviceClient } from "./helpers";

/**
 * P12 RLS sweep (S-local-24, NFR-9, PRD § 18): every table and view in `public`,
 * read from the catalog (rls_report), so a new table cannot ship without RLS.
 *  - every table has row level security on;
 *  - no policy is for anon or public (policies use `TO authenticated`);
 *  - anon holds no privilege on any table or view;
 *  - an anon select on every relation returns nothing.
 */
type Rel = { relname: string; relkind: string; rls_enabled: boolean; policy_roles: string[]; anon_privileges: string[] };

describe.skipIf(!runDbTests)("RLS sweep", { timeout: 120_000 }, () => {
  it("every relation: RLS on (tables), no anon/public policy, no anon privilege, anon reads nothing", async () => {
    const { data, error } = await loose(serviceClient()).rpc("rls_report");
    expect(error).toBeNull();
    const rels = (data ?? []) as Rel[];
    expect(rels.length).toBeGreaterThan(50);
    const problems: string[] = [];
    for (const r of rels) {
      if (r.relkind === "table" && !r.rls_enabled) problems.push(`${r.relname}: RLS off`);
      if (r.policy_roles.some((x) => x === "anon" || x === "public")) problems.push(`${r.relname}: policy for ${r.policy_roles.join(",")}`);
      if (r.anon_privileges.length) problems.push(`${r.relname}: anon may ${r.anon_privileges.join(",")}`);
    }
    const anon = loose(anonClient());
    for (const r of rels) {
      const res = await anon.from(r.relname).select("*").limit(1);
      if (!res.error && (res.data ?? []).length > 0) problems.push(`${r.relname}: anon read a row`);
    }
    expect(problems).toEqual([]);
  });

  it("only the service role may call rls_report", async () => {
    expect((await loose(anonClient()).rpc("rls_report")).error).not.toBeNull();
  });
});
