import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { currentStage, dockStage, type StageClaimInput } from "@/modules/claims";
import { addEvidence, anonClient, cleanupRun, created, expectData, fakeHash, loose, newAccount, newClaim, runDbTests, signInAs, testUrl, token, type Db } from "./helpers";

/**
 * S-local-45 (rule 9.3 v2): the stage only goes up; order = stated date, else publish date, never the saved day;
 * an undated Ended is held; Expansion after live; Dock stage over facts with value.scope = dock.
 * Parity: v_dfr_account_profile ↔ claims/rules/stage.ts on the same facts. Plus set_stage_scope.
 */
type F = { stage: StageClaimInput["stage"]; published: string | null; scope?: "dock" | "drones" };

const SCENARIOS: Array<[string, F[]]> = [
  ["only goes up: Procurement then Pilot", [{ stage: "procurement", published: "2025-01-10" }, { stage: "pilot", published: "2026-01-10" }]],
  ["Deployed then a plan → Expansion: Intent", [{ stage: "deployed", published: "2025-03-01" }, { stage: "intent", published: "2026-06-01" }]],
  ["a newer Ended ends it", [{ stage: "deployed", published: "2024-01-01" }, { stage: "ended", published: "2025-05-01" }]],
  ["a fact after the Ended restarts", [{ stage: "deployed", published: "2024-01-01" }, { stage: "ended", published: "2025-05-01" }, { stage: "pilot", published: "2026-02-01" }]],
  ["same month: Ended wins", [{ stage: "expanded", published: "2026-05-28" }, { stage: "ended", published: "2026-05-02" }]],
  ["an undated Ended is held", [{ stage: "deployed", published: "2024-01-01" }, { stage: "ended", published: null }]],
  ["undated after a dated Ended does not restart", [{ stage: "deployed", published: "2024-01-01" }, { stage: "ended", published: "2025-01-01" }, { stage: "pilot", published: null }]],
  ["Dock stage apart from Drone stage", [
    { stage: "deployed", published: "2018-01-01", scope: "drones" },
    { stage: "pilot", published: "2026-03-01", scope: "dock" },
    { stage: "intent", published: "2026-08-01", scope: "dock" },
  ]],
  ["dock live then a tender for more", [
    { stage: "deployed", published: "2025-02-01", scope: "dock" },
    { stage: "procurement", published: "2026-04-01", scope: "dock" },
    { stage: "intent", published: "2026-02-01", scope: "dock" },
  ]],
];

describe.skipIf(!runDbTests)("S-local-45 stage v2", { timeout: 120_000 }, () => {
  let approver: Db;
  let member: Db;
  beforeAll(async () => {
    [approver, member] = await Promise.all([signInAs("approver"), signInAs("member")]);
  }, 30_000);
  afterAll(() => cleanupRun(), 120_000);

  /** A primary page (one primary origin → Verified), with a publish date or none. */
  async function page(published: string | null): Promise<string> {
    const path = `s45/${token()}`;
    const rows = expectData(
      await approver.rpc("add_source_item", {
        p_url: testUrl(path),
        p_normalized_url: testUrl(path),
        p_content_hash: fakeHash(path),
        p_tier: "primary",
        p_publish_date: published ?? undefined,
      }),
      "add_source_item",
    );
    const row = rows[0];
    if (!row) throw new Error("add_source_item: no row");
    created.items.add(row.item_id);
    return row.item_id;
  }

  async function fact(account: string, f: F): Promise<string> {
    const id = await newClaim(approver, {
      p_claim_type: "stage",
      p_subject_account_id: account,
      p_stage: f.stage,
      p_program: "dfr",
      p_value: f.scope ? { scope: f.scope } : {},
    });
    await addEvidence(approver, id, await page(f.published), "supports", `Stage words ${token()}`);
    return id;
  }

  it.each(SCENARIOS)("view = rule: %s", async (_name, facts) => {
    const account = await newAccount(approver, { name: `Stage v2 ${token()}` });
    const ids: string[] = [];
    for (const f of facts) ids.push(await fact(account, f));
    const inputs: StageClaimInput[] = facts.map((f, i) => ({
      id: ids[i]!, // same length as facts
      stage: f.stage,
      orderDate: f.published ? new Date(`${f.published}T00:00:00Z`) : null,
      confidence: "verified",
      scope: f.scope,
    }));
    const drone = currentStage(inputs);
    const dock = dockStage(inputs);
    const row = expectData(
      await approver
        .from("v_dfr_account_profile")
        .select("stage, anchor_claim_id, expansion_stage, expansion_claim_id, dock_stage, dock_stage_anchor_claim_id, dock_expansion_stage, dock_expansion_claim_id, stage_held_ended")
        .eq("account_id", account)
        .single(),
      "profile",
    );
    expect(row).toEqual({
      stage: drone?.stage ?? null,
      anchor_claim_id: drone?.anchorClaimId ?? null,
      expansion_stage: drone?.expansion?.stage ?? null,
      expansion_claim_id: drone?.expansion?.claimId ?? null,
      dock_stage: dock?.stage ?? null,
      dock_stage_anchor_claim_id: dock?.anchorClaimId ?? null,
      dock_expansion_stage: dock?.expansion?.stage ?? null,
      dock_expansion_claim_id: dock?.expansion?.claimId ?? null,
      stage_held_ended: drone?.heldEndedIds.length ?? 0,
    });
  });

  it("set_stage_scope: code marks dock, a person's choice locks it, code never overrides the person", async () => {
    const account = await newAccount(approver, { name: `Scope ${token()}` });
    const id = await fact(account, { stage: "pilot", published: "2026-01-01" });
    const scope = async () => expectData(await approver.from("claim").select("value, locked_fields").eq("id", id).single(), "claim");

    expect(expectData(await member.rpc("set_stage_scope", { p_claim_id: id, p_scope: "dock", p_by_hand: false, p_reason: "from the quote" }), "code")).toBe(true);
    expect((await scope()).value).toMatchObject({ scope: "dock" });
    expect((await scope()).locked_fields).not.toContain("scope");

    expect(expectData(await member.rpc("set_stage_scope", { p_claim_id: id, p_scope: "drones", p_by_hand: true, p_reason: "the quote is about handheld drones" }), "hand")).toBe(true);
    expect((await scope()).locked_fields).toContain("scope");
    expect(expectData(await member.rpc("set_stage_scope", { p_claim_id: id, p_scope: "dock", p_by_hand: false, p_reason: "code again" }), "code again")).toBe(false);
    expect((await scope()).value).toMatchObject({ scope: "drones" });

    const audit = expectData(await approver.from("audit_log").select("actor_source").eq("entity_id", id).eq("field", "stage_scope").order("at"), "audit");
    expect(audit.map((a) => a.actor_source)).toEqual(["job", "ui"]);

    const tender = await newClaim(approver, { p_claim_type: "tender", p_subject_account_id: account, p_value: { title: "Drones" } });
    expect((await member.rpc("set_stage_scope", { p_claim_id: tender, p_scope: "dock", p_by_hand: true, p_reason: "x" })).error?.message).toMatch(/only a stage fact/);
    expect((await loose(anonClient()).rpc("set_stage_scope", { p_claim_id: id, p_scope: "dock", p_by_hand: true, p_reason: "anon" })).error).not.toBeNull();
  });
});
