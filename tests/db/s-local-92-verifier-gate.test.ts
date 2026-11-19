import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { cleanupRun, expectData, loose, runDbTests, serviceClient, signInAs, token, type Db } from "./helpers";

/**
 * S-local-92 (19 Nov 2026): set_prompt_live gates a second-reader (verifier) draft on its own test set: same set and
 * row count as the live score, more rejected suggestions flagged, accepted ones flagged at most 0.02 more. Every draft
 * here is built to be refused, so none ever goes live.
 */
const mine = new Set<string>();

describe.skipIf(!runDbTests)("S-local-92 verifier gate", { timeout: 60_000 }, () => {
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

  const draft = async (score: { [k: string]: number | undefined } | null) => {
    const id = expectData(await admin.rpc("create_prompt_version", { p_step: "verifier", p_body: `S-local-92 test verifier ${token()} — never live. `.repeat(3), p_note: "s-local-92 test" }), "draft");
    mine.add(id);
    if (score) expect((await svc.rpc("record_prompt_eval", { p_id: id, p_score: score })).error).toBeNull();
    return id;
  };
  const statusOf = async (id: string) => expectData(await svc.from("prompt_version").select("status").eq("id", id).single(), "row").status;

  it("refuses a draft with no verifier score (no_eval)", async () => {
    const id = await draft({ precision: 1, recall: 1, quotesFound: 1, cases: 1 });
    expect((await admin.rpc("set_prompt_live", { p_id: id })).error?.hint).toBe("no_eval");
    expect(await statusOf(id)).toBe("draft");
  });

  it("refuses a score from another test set, or one that flags fewer rejected suggestions", async () => {
    const live = expectData(await svc.from("prompt_version").select("id, eval_score").eq("step", "verifier").eq("status", "live").maybeSingle(), "live");
    if (!live) return; // no live verifier on this database
    const ls = live.eval_score as { setVersion?: number; cases?: number; scorer?: number; flaggedRejected?: number } | null;
    const other = await draft({ flaggedRejected: 1, flaggedAccepted: 0, cases: 1, setVersion: 999, scorer: 1 });
    const hint = (await admin.rpc("set_prompt_live", { p_id: other })).error?.hint;
    expect(hint).toBe(ls?.flaggedRejected === undefined ? "live_not_scored" : "scores_not_comparable");
    expect(await statusOf(other)).toBe("draft");
    if (ls?.flaggedRejected === undefined) return;
    const lower = await draft({ flaggedRejected: -1, flaggedAccepted: 0, cases: ls.cases, setVersion: ls.setVersion, scorer: ls.scorer ?? 1 });
    expect((await admin.rpc("set_prompt_live", { p_id: lower })).error?.hint).toBe("scores_lower");
    const moreAccepted = await draft({ flaggedRejected: 2, flaggedAccepted: 2, cases: ls.cases, setVersion: ls.setVersion, scorer: ls.scorer ?? 1 });
    expect((await admin.rpc("set_prompt_live", { p_id: moreAccepted })).error?.hint).toBe("scores_lower");
    expect(await statusOf(lower)).toBe("draft");
    expect(await statusOf(moreAccepted)).toBe("draft");
  });
});
