import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { SCUBA_PARTS, scubaTotal, tierCutoffsSchema, tierFor, type ScubaPart } from "@/modules/accounts";
import type { Json } from "@/shared/db/types";
import { anonClient, cleanupRun, expectData, loose, newAccount, runDbTests, serviceClient, signInAs, type Db } from "./helpers";

/**
 * P6b SCUBA (owner decision 7, S-local-9): save_scuba_suggestion validates the
 * five parts and needs a DFR profile; a part set by hand wins in the total and
 * clearing it falls back to the suggestion; a reason is required; tier
 * cut-offs; anon cannot call the RPCs; set_scuba_part and set_way_in write
 * audit_log; the stored score/tier equals the TS rule (parity).
 */

type Parts = Record<ScubaPart, number>;
const breakdown = (p: Parts): Json =>
  Object.fromEntries(SCUBA_PARTS.map((k) => [k, { value: p[k], reason: `test ${k}` }])) as Json;
const all = (v: number): Parts => ({ scale: v, clarity: v, urgency: v, budget: v, authority: v });

describe.skipIf(!runDbTests)("P6b SCUBA score", () => {
  let member: Db;
  let ruleVersionId: string;
  let cutoffs = { tier1Min: 11, tier2Min: 7 };

  beforeAll(async () => {
    member = await signInAs("member");
    const now = new Date().toISOString();
    const rv = expectData(
      await member
        .from("rule_version")
        .select("id, params")
        .eq("rule", "score_weights")
        .eq("program", "dfr")
        .lte("valid_from", now)
        .or(`valid_to.is.null,valid_to.gt.${now}`)
        .order("version", { ascending: false })
        .limit(1)
        .single(),
      "score_weights rule",
    );
    ruleVersionId = rv.id;
    const tc = expectData(
      await member
        .from("rule_version")
        .select("params")
        .eq("rule", "tier_cutoffs")
        .eq("program", "dfr")
        .lte("valid_from", now)
        .or(`valid_to.is.null,valid_to.gt.${now}`)
        .order("version", { ascending: false })
        .limit(1)
        .single(),
      "tier_cutoffs rule",
    );
    cutoffs = tierCutoffsSchema.parse(tc.params);
  }, 30_000);

  afterAll(async () => {
    await cleanupRun();
  }, 120_000);

  async function agency(): Promise<string> {
    const id = await newAccount(member);
    const { error } = await member.rpc("set_dfr_profile", { p_account_id: id, p_agency_type: "police_local" });
    expect(error).toBeNull();
    return id;
  }

  async function profile(id: string) {
    return expectData(
      await member.from("account_dfr_profile").select("score, tier, scuba_manual, path_in, next_step").eq("account_id", id).single(),
      "read profile",
    );
  }

  const save = (id: string, p: Json) =>
    member.rpc("save_scuba_suggestion", { p_account_id: id, p_breakdown: p, p_rule_version_id: ruleVersionId });

  const setPart = (id: string, part: string, value: number | null, reason?: string) =>
    member.rpc("set_scuba_part", {
      p_account_id: id,
      p_part: part,
      // null clears the part; the generated types mark it as a number.
      p_value: value as number,
      p_reason: reason,
    });

  it("save_scuba_suggestion validates the parts", async () => {
    const id = await agency();
    const bad = await save(id, { ...(breakdown(all(1)) as Record<string, Json>), budget: { value: 4, reason: "x" } });
    expect(bad.error?.code).toBe("22023");
    const missing = { ...(breakdown(all(1)) as Record<string, Json>) };
    delete missing.authority;
    expect((await save(id, missing)).error?.code).toBe("22023");
    const text = await save(id, { ...(breakdown(all(1)) as Record<string, Json>), scale: { value: "3", reason: "x" } });
    expect(text.error?.code).toBe("22023");
  });

  it("save_scuba_suggestion needs a DFR profile", async () => {
    const id = await newAccount(member);
    const res = await save(id, breakdown(all(1)));
    expect(res.error?.hint).toBe("no_profile");
  });

  it("a part set by hand wins in the total; clearing it falls back to the suggestion", async () => {
    const id = await agency();
    expect((await save(id, breakdown(all(2)))).error).toBeNull();
    expect(await profile(id)).toMatchObject({ score: 10, tier: 2 });

    expect((await setPart(id, "budget", 3, "Budget line in the council minutes")).error).toBeNull();
    expect((await setPart(id, "authority", 3, "Chief signs drone budget")).error).toBeNull();
    expect(await profile(id)).toMatchObject({ score: 12, tier: 1 });

    // A new suggestion never touches the hand-set parts.
    expect((await save(id, breakdown(all(0)))).error).toBeNull();
    expect(await profile(id)).toMatchObject({ score: 6, tier: 3 });

    expect((await setPart(id, "budget", null)).error).toBeNull();
    const after = await profile(id);
    expect(after).toMatchObject({ score: 3, tier: 3 });
    expect(Object.keys(after.scuba_manual as Record<string, unknown>)).toEqual(["authority"]);
  });

  it("a reason is required when setting a part", async () => {
    const id = await agency();
    expect((await setPart(id, "scale", 2)).error).not.toBeNull();
    expect((await setPart(id, "scale", 2, "   ")).error).not.toBeNull();
    expect((await setPart(id, "nonsense", 2, "why")).error?.code).toBe("22023");
    expect((await setPart(id, "scale", 5, "why")).error?.code).toBe("22023");
  });

  it.each([
    [6, 3],
    [7, 2],
    [10, 2],
    [11, 1],
  ])("total %i is Tier %i", async (total, tier) => {
    const id = await agency();
    // Spread the total over the parts, 3 max each.
    const values = SCUBA_PARTS.map((_, i) => Math.max(0, Math.min(3, total - 3 * i)));
    const p = Object.fromEntries(SCUBA_PARTS.map((k, i) => [k, values[i] ?? 0])) as Parts;
    expect((await save(id, breakdown(p))).error).toBeNull();
    expect(await profile(id)).toMatchObject({ score: total, tier });
  });

  it("anon cannot call the SCUBA RPCs", async () => {
    const anon = loose(anonClient());
    const zero = "00000000-0000-0000-0000-000000000000";
    const calls = [
      anon.rpc("save_scuba_suggestion", { p_account_id: zero, p_breakdown: {}, p_rule_version_id: zero }),
      anon.rpc("set_scuba_part", { p_account_id: zero, p_part: "scale", p_value: 1, p_reason: "x" }),
      anon.rpc("set_way_in", { p_account_id: zero, p_path_in: "x", p_next_step: "y" }),
      anon.rpc("scuba_recalc", { p_account_id: zero }),
    ];
    for (const res of await Promise.all(calls)) {
      expect(res.error).not.toBeNull();
    }
  });

  it("set_scuba_part and set_way_in write audit rows", async () => {
    const id = await agency();
    expect((await save(id, breakdown(all(1)))).error).toBeNull();
    expect((await setPart(id, "urgency", 3, "Tender closes next month")).error).toBeNull();
    expect(
      (await member.rpc("set_way_in", { p_account_id: id, p_path_in: "Warm intro via Lisbon fire", p_next_step: "Meet the drone lead" })).error,
    ).toBeNull();
    expect(await profile(id)).toMatchObject({ path_in: "Warm intro via Lisbon fire", next_step: "Meet the drone lead" });

    const audit = expectData(
      await serviceClient()
        .from("audit_log")
        .select("field, reason, new_value, actor_user_id")
        .eq("entity_table", "account_dfr_profile")
        .eq("entity_id", id),
      "read audit",
    );
    const part = audit.find((a) => a.field === "scuba.urgency");
    expect(part).toMatchObject({ reason: "Tender closes next month", new_value: 3 });
    expect(part?.actor_user_id).toBeTruthy();
    expect(audit.some((a) => a.field === "way_in")).toBe(true);
  });

  it("parity: the stored score and tier equal the TS rule", async () => {
    const cases: Array<{ suggestion: Parts; manual: Partial<Parts> }> = [
      { suggestion: { scale: 3, clarity: 3, urgency: 2, budget: 1, authority: 0 }, manual: {} },
      { suggestion: { scale: 1, clarity: 0, urgency: 0, budget: 2, authority: 1 }, manual: { clarity: 3, authority: 3 } },
      { suggestion: { scale: 2, clarity: 2, urgency: 2, budget: 2, authority: 2 }, manual: { scale: 0 } },
      { suggestion: all(3), manual: { urgency: 0, budget: 0 } },
    ];
    for (const c of cases) {
      const id = await agency();
      expect((await save(id, breakdown(c.suggestion))).error).toBeNull();
      for (const [part, value] of Object.entries(c.manual)) {
        expect((await setPart(id, part, value, "parity test")).error).toBeNull();
      }
      const stored = await profile(id);
      const parts = Object.fromEntries(SCUBA_PARTS.map((k) => [k, { value: c.suggestion[k] }]));
      const manual = Object.fromEntries(Object.entries(c.manual).map(([k, v]) => [k, { value: v }]));
      const total = scubaTotal(parts, manual);
      expect(stored.score).toBe(total);
      expect(stored.tier).toBe(total === null ? null : tierFor(total, cutoffs));
    }
  }, 60_000);
});
