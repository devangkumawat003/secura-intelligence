import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { cleanupRun, expectData, loose, runDbTests, serviceClient, signInAs, token, type Db } from "./helpers";

/**
 * S-local-86 (19 Nov 2026): set_prompt_live compares a reader score only with a live score made by the same scorer on
 * the same test set. The draft here always carries another scorer (99), so it is refused and never goes live.
 */
const mine = new Set<string>();

describe.skipIf(!runDbTests)("S-local-86 prompt gate, like with like", { timeout: 60_000 }, () => {
  let admin: Db;
  const svc = serviceClient();
  beforeAll(async () => {
    admin = await signInAs("admin");
  }, 30_000);
  afterAll(async () => {
    const s = loose(svc);
    if (mine.size) {
      await s.from("audit_log").delete().in("entity_id", [...mine]);
      await s.from("prompt_version").delete().in("id", [...mine]);
    }
    await cleanupRun();
  });

  it("refuses a reader score from another scorer or test set (scores_not_comparable)", async () => {
    const id = expectData(await admin.rpc("create_prompt_version", { p_step: "reader", p_body: `S-local-86 test reader ${token()} — never live. `.repeat(3), p_note: "s-local-86 test" }), "draft");
    mine.add(id);
    const best = { precision: 1, recall: 1, quotesFound: 1, overstated: 0, inventedDates: 0, cases: 120, scorer: 99, goldVersion: 99 };
    expect((await svc.rpc("record_prompt_eval", { p_id: id, p_score: best })).error).toBeNull();
    const live = expectData(await svc.from("prompt_version").select("id").eq("step", "reader").eq("status", "live").maybeSingle(), "live");
    if (!live) return; // no live reader on this database: nothing to compare with
    expect((await admin.rpc("set_prompt_live", { p_id: id })).error?.hint).toBe("scores_not_comparable");
    const row = expectData(await svc.from("prompt_version").select("status").eq("id", id).single(), "row");
    expect(row.status).toBe("draft");
  });
});
