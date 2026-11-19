import { createClient } from "@supabase/supabase-js";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Database } from "@/shared/db/types";
import { anonClient, cleanupRun, expectData, newAccount, newClaim, runDbTests, serviceClient, setScore, signInAs, userIdOf, type Db } from "./helpers";

/**
 * S-local-79 (remediation plan Phase 5 items 1 and 2):
 * - set_account_tier: anon and member refused, approver sets and resets with a reason, every change audited
 *   (field fit_override, reason, actor), tier_set_by_hand shows who / when / why to a member, the Auto-accept user is
 *   refused, and scoring (save_account_score) never changes the hand-set tier.
 * - account_view_counts matches the list's own filters on the precomputed list; has_dock follows a live dock fact.
 */

const BOT_EMAIL = "auto-accept@flytbase.com";
const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.SUPABASE_ANON_KEY ?? "";
const PARTNER_KINDS = ["vendor", "si", "dsp", "other"];

describe.skipIf(!runDbTests)("S-local-79 tier set by hand and the precomputed account list", { timeout: 180_000 }, () => {
  let member: Db;
  let approver: Db;
  let bot: Db | null = null;
  const svc = serviceClient();

  beforeAll(async () => {
    [member, approver] = await Promise.all([signInAs("member"), signInAs("approver")]);
    if (process.env.AUTO_ACCEPT_PASSWORD) {
      const b = createClient<Database>(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
      const { error } = await b.auth.signInWithPassword({ email: BOT_EMAIL, password: process.env.AUTO_ACCEPT_PASSWORD });
      if (!error) bot = b;
    }
  }, 30_000);

  afterAll(async () => {
    await cleanupRun();
  }, 180_000);

  async function agency(): Promise<string> {
    const id = await newAccount(member);
    expect((await member.rpc("set_dfr_profile", { p_account_id: id, p_agency_type: "police_local" })).error).toBeNull();
    return id;
  }

  const profile = async (id: string) =>
    expectData(await svc.from("account_dfr_profile").select("tier, fit_override").eq("account_id", id).single(), "profile");
  const audits = async (id: string) =>
    expectData(
      await svc.from("audit_log").select("old_value, new_value, reason, actor_user_id, actor_source").eq("entity_table", "account_dfr_profile").eq("entity_id", id).eq("field", "fit_override").order("at"),
      "audit",
    );

  it("anon and member are refused", async () => {
    const id = await agency();
    const anon = await anonClient().rpc("set_account_tier", { p_account_id: id, p_tier: 1, p_reason: "checked by hand" });
    expect(anon.error).not.toBeNull();
    const m = await member.rpc("set_account_tier", { p_account_id: id, p_tier: 1, p_reason: "checked by hand" });
    expect(m.error?.code).toBe("42501");
    expect((await profile(id)).fit_override).toBeNull();
  });

  it("an approver sets the tier with a reason; audited; a member sees who set it; scoring keeps it", async () => {
    const id = await agency();
    await setScore(member, id, 30, 20); // computed Tier 3
    const noReason = await approver.rpc("set_account_tier", { p_account_id: id, p_tier: 2, p_reason: " " });
    expect(noReason.error?.hint).toBe("reason");
    const bad = await approver.rpc("set_account_tier", { p_account_id: id, p_tier: 4, p_reason: "a reason" });
    expect(bad.error?.code).toBe("22023");

    const set = expectData(await approver.rpc("set_account_tier", { p_account_id: id, p_tier: 2, p_reason: "Pilot confirmed on a call" }), "set");
    expect(set).toMatchObject({ tier: 2, changed: true });
    expect(await profile(id)).toMatchObject({ tier: 3, fit_override: 2 });

    const rows = await audits(id);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ old_value: null, new_value: 2, reason: "Pilot confirmed on a call", actor_user_id: await userIdOf("approver"), actor_source: "ui" });

    const seen = expectData(await member.rpc("tier_set_by_hand", { p_account_id: id }), "tier_set_by_hand");
    expect(seen).toHaveLength(1);
    expect(seen[0]).toMatchObject({ tier: 2, reason: "Pilot confirmed on a call" });
    expect(seen[0]?.by_name).toBeTruthy();
    expect(seen[0]?.at).toBeTruthy();

    // A person always wins: re-scoring changes the computed tier, never the hand-set one.
    const scored = await setScore(member, id, 90, 90);
    expect(scored.tier).toBe(1);
    expect(await profile(id)).toMatchObject({ tier: 1, fit_override: 2 });
    const effective = expectData(await approver.from("v_dfr_account_profile_live").select("tier, computed_tier, fit_override").eq("account_id", id).single(), "live");
    expect(effective.tier).toBe(2);

    // Same value again: no change, no audit row.
    expect(expectData(await approver.rpc("set_account_tier", { p_account_id: id, p_tier: 2, p_reason: "again" }), "again")).toMatchObject({ changed: false });
    expect(await audits(id)).toHaveLength(1);

    // Reset to the computed tier.
    const reset = expectData(await approver.rpc("set_account_tier", { p_account_id: id, p_tier: null as unknown as number, p_reason: "back to computed" }), "reset");
    expect(reset).toMatchObject({ tier: 1, changed: true });
    expect((await profile(id)).fit_override).toBeNull();
    const after = await audits(id);
    expect(after).toHaveLength(2);
    expect(after[1]).toMatchObject({ old_value: 2, new_value: null, reason: "back to computed" });
    expect(expectData(await member.rpc("tier_set_by_hand", { p_account_id: id }), "cleared")).toHaveLength(0);
  });

  it("an account with no profile says so", async () => {
    const id = await newAccount(member);
    const r = await approver.rpc("set_account_tier", { p_account_id: id, p_tier: 1, p_reason: "a reason" });
    expect(r.error?.hint).toBe("no_profile");
  });

  it("the Auto-accept user is refused", async () => {
    if (!bot) return; // AUTO_ACCEPT_PASSWORD not set on this machine
    const id = await agency();
    const r = await bot.rpc("set_account_tier", { p_account_id: id, p_tier: 1, p_reason: "a reason" });
    expect(r.error?.code).toBe("42501");
  });

  it("account_view_counts matches the list filters; has_dock follows a live dock fact", async () => {
    const withDock = await agency();
    await newClaim(member, { p_claim_type: "dock_deployment", p_subject_account_id: withDock, p_value: { vendor: "DJI", model: "Dock 3", count: 1 } });
    const tier2 = await agency();
    await setScore(member, tier2, 80, 10);
    expect((await approver.rpc("refresh_account_profile")).error).toBeNull();

    const rows = expectData(await approver.from("v_dfr_account_profile").select("account_id, has_dock, tier").in("account_id", [withDock, tier2]), "rows");
    expect(rows.find((r) => r.account_id === withDock)?.has_dock).toBe(true);
    expect(rows.find((r) => r.account_id === tier2)).toMatchObject({ has_dock: false, tier: 2 });

    const counts = expectData(await member.rpc("account_view_counts", { p_country: "ZZ", p_exclude_kinds: PARTNER_KINDS, p_hidden_crm: ["flytforce"] }).single(), "counts");
    const base = () =>
      member
        .from("v_dfr_account_profile")
        .select("account_id", { count: "exact", head: true })
        .eq("country_code", "ZZ")
        .or(`kind.not.in.(${PARTNER_KINDS.join(",")})`)
        .or("block_strength.is.null,block_strength.neq.never");
    const shown = () => base().or("crm_systems.is.null,crm_systems.not.cs.{flytforce}");
    const n = async (q: PromiseLike<{ count: number | null; error: unknown }>) => {
      const r = await q;
      expect(r.error).toBeNull();
      return r.count ?? 0;
    };
    expect(counts.all_accounts).toBe(await n(shown()));
    expect(counts.dock).toBe(await n(shown().eq("has_dock", true)));
    expect(counts.tier1).toBe(await n(shown().eq("tier", 1)));
    expect(counts.tier2).toBe(await n(shown().eq("tier", 2)));
    expect(counts.flytforce).toBe(await n(base().contains("crm_systems", ["flytforce"])));
    expect(counts.dock).toBeGreaterThanOrEqual(1);
    expect(counts.tier2).toBeGreaterThanOrEqual(1);

    const anon = await anonClient().rpc("account_view_counts", { p_country: "ZZ" });
    expect(anon.error).not.toBeNull();
  });
});
