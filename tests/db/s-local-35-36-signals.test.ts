import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { DEFAULT_SIGNAL_PRIORITY_PARAMS, signalPriority, SIGNAL_TYPES, type SignalPriorityInput, type SignalPriorityParams, type SignalType } from "@/modules/recommendations";
import { addEvidence, addItem, anonClient, cleanupRun, expectData, loose, newAccount, newClaim, runDbTests, serviceClient, signInAs, token, userIdOf, type Db } from "./helpers";

/**
 * V7-3 (S-local-35/36, rule 9.15): v_signal's priority equals the TS rule for
 * every row (whole dev DB) and in a scenario on a private test country (QS):
 * a new Verified DJI dock and a stage moved up are Priority, a competitor dock
 * and a stage moved down are not. Watch / notifications are own-rows only;
 * write_notifications notifies a new DJI dock once. Anon reads nothing.
 */
const CC = "QS";

type ViewRow = { signal_key: string; signal_type: string; reviewed: boolean; priority: boolean; priority_rule: string | null; detail: Record<string, unknown> | null };

function tsRule(r: ViewRow, p: SignalPriorityParams, now: Date) {
  const d = (r.detail ?? {}) as Record<string, unknown>;
  const input = { ...d, type: r.signal_type as SignalType, reviewed: r.reviewed } as SignalPriorityInput;
  return signalPriority(input, p, now);
}

describe.skipIf(!runDbTests)("V7-3 signals, watch and notifications", { timeout: 180_000 }, () => {
  let member: Db;
  let approver: Db;
  const svc = serviceClient();
  const changeIds: string[] = [];
  let accountId = "";
  let djiDock = "";
  let oldDock = "";

  beforeAll(async () => {
    [member, approver] = await Promise.all([signInAs("member"), signInAs("approver")]);
    accountId = await newAccount(member, { name: `Signal agency ${token()}`, country: CC });
    djiDock = await newClaim(member, { p_claim_type: "dock_deployment", p_subject_account_id: accountId, p_value: { vendor: "DJI", model: "Dock 3", count: 1 } });
    // S-local-77: a dock is "new" by when it happened (event date, else the proof page's publish date), never the save day.
    const page = await addItem(member, `v7-3/dock/${token()}`, "primary", undefined, new Date().toISOString().slice(0, 10));
    await addEvidence(member, djiDock, page.item_id, "supports", "The agency operates one DJI Dock 3.");
    // Accepted today, but the page says it happened two years ago: not a new dock.
    oldDock = await newClaim(member, { p_claim_type: "dock_deployment", p_subject_account_id: accountId, p_value: { vendor: "DJI", model: "Dock 2", count: 2, site: "North station" } });
    const oldPage = await addItem(member, `v7-3/old-dock/${token()}`, "primary", undefined, new Date(Date.now() - 730 * 86_400_000).toISOString().slice(0, 10));
    await addEvidence(member, oldDock, oldPage.item_id, "supports", "Two DJI Dock 2 units cover the north station.");
    const rival = await newClaim(member, { p_claim_type: "dock_deployment", p_subject_account_id: accountId, p_value: { vendor: "Skydio", model: "Dock for X10", count: 1 } });
    const page2 = await addItem(member, `v7-3/rival/${token()}`, "primary");
    await addEvidence(member, rival, page2.item_id, "supports", "A Skydio dock is on the roof.");
    // Stage moves as the nightly job writes them (service key: the job's own table).
    const rows = expectData(
      await svc
        .from("account_change")
        .insert([
          { account_id: accountId, field: "dock_stage", from_value: "intent", to_value: "pilot", source: "job" },
          { account_id: accountId, field: "dock_stage", from_value: "deployed", to_value: "pilot", source: "job" },
        ])
        .select("id"),
      "seed account_change",
    );
    changeIds.push(...rows.map((r) => r.id));
  }, 120_000);

  afterAll(async () => {
    const s = loose(svc);
    await s.from("notification").delete().like("dedupe_key", `claim:${djiDock}%`);
    await s.from("notification").delete().in("dedupe_key", changeIds.map((id) => `change:${id}`));
    await cleanupRun();
  }, 180_000);

  it("anon reads nothing from the new tables and views", async () => {
    for (const t of ["v_signal", "account_change", "account_derived_snapshot", "signal_summary", "account_watch", "notification"]) {
      const { data, error } = await loose(anonClient()).from(t).select("*").limit(1);
      expect(error !== null || (data ?? []).length === 0, t).toBe(true);
    }
  });

  it("people cannot write the tables directly; the job RPCs are not theirs", async () => {
    expect((await loose(member).from("account_change").insert({ account_id: accountId, field: "tier", from_value: "1", to_value: "2" })).error).not.toBeNull();
    expect((await loose(member).from("notification").insert({ user_id: await userIdOf("member"), kind: "new_dock", ref: "/x", title: "x", dedupe_key: "x" })).error).not.toBeNull();
    expect((await member.rpc("detect_account_changes", { p_run_id: crypto.randomUUID(), p_priority: {} })).error?.code).toBe("42501");
    expect((await loose(member).rpc("write_notifications", { p_since: new Date().toISOString() })).error).not.toBeNull();
  });

  it("scenario: new Verified DJI dock and stage moved up are Priority; competitor and stage down are not", async () => {
    const rows = expectData(await member.from("v_signal_live").select("signal_key, signal_type, reviewed, priority, priority_rule, detail").eq("account_id", accountId), "v_signal") as ViewRow[];
    const by = new Map(rows.map((r) => [r.signal_key, r]));
    expect(by.get(`claim:${djiDock}`)).toMatchObject({ signal_type: "new_dock", priority: true, priority_rule: "new_verified_dji_dock" });
    expect(by.get(`claim:${oldDock}`)).toMatchObject({ signal_type: "new_dock", priority: false, priority_rule: null });
    const competitor = rows.find((r) => r.signal_type === "competitor");
    expect(competitor?.priority).toBe(false);
    expect(by.get(`change:${changeIds[0]}`)).toMatchObject({ signal_type: "stage_moved", priority: true, priority_rule: "stage_moved_up" });
    expect(by.get(`change:${changeIds[1]}`)).toMatchObject({ signal_type: "stage_moved", priority: false });
    expect(rows.every((r) => r.signal_type !== "money" || r.reviewed)).toBe(true);
    const country = expectData(await member.from("v_signal_live").select("country_code").eq("signal_key", `claim:${djiDock}`).single(), "country");
    expect(country.country_code).toBe(CC);
  });

  it("parity: v_signal.priority_rule equals the TS rule for every row", async () => {
    const rule = expectData(await member.from("rule_version").select("params").eq("rule", "signal_priority").is("valid_to", null).single(), "rule");
    const params = { ...DEFAULT_SIGNAL_PRIORITY_PARAMS, ...(rule.params as Partial<SignalPriorityParams>) };
    const all: ViewRow[] = [];
    for (let from = 0; from < 20_000; from += 1000) {
      const { data, error } = await member.from("v_signal_live").select("signal_key, signal_type, reviewed, priority, priority_rule, detail").order("signal_key").range(from, from + 999);
      if (error) throw new Error(error.message);
      all.push(...((data ?? []) as ViewRow[]));
      if ((data ?? []).length < 1000) break;
    }
    expect(all.length).toBeGreaterThan(10);
    const now = new Date();
    for (const r of all) {
      expect(SIGNAL_TYPES).toContain(r.signal_type);
      expect(tsRule(r, params, now), r.signal_key).toBe(r.priority_rule);
      expect(r.priority, r.signal_key).toBe(r.priority_rule !== null);
      if (!r.reviewed) expect(r.priority, r.signal_key).toBe(false);
    }
  });

  it("watch: own rows only, idempotent, audited; unwatch removes it", async () => {
    const id1 = expectData(await member.rpc("watch_account", { p_account_id: accountId }), "watch");
    const id2 = expectData(await member.rpc("watch_account", { p_account_id: accountId }), "watch again");
    expect(id2).toBe(id1);
    expect(expectData(await member.from("account_watch").select("id").eq("account_id", accountId), "own").length).toBe(1);
    expect(expectData(await approver.from("account_watch").select("id").eq("account_id", accountId), "other").length).toBe(0);
    const audit = expectData(await svc.from("audit_log").select("id").eq("entity_table", "account_watch").eq("entity_id", id1), "audit");
    expect(audit.length).toBeGreaterThan(0);
    expect((await member.rpc("unwatch_account", { p_account_id: accountId })).error).toBeNull();
    expect(expectData(await member.from("account_watch").select("id").eq("account_id", accountId), "gone").length).toBe(0);
    await svc.from("audit_log").delete().eq("entity_table", "account_watch").eq("entity_id", id1);
  });

  it("notifications: watched change and new DJI dock once each; mark read touches own rows only", async () => {
    expectData(await member.rpc("watch_account", { p_account_id: accountId }), "watch");
    const since = new Date(Date.now() - 3_600_000).toISOString();
    // S-local-48: write_notifications reads the precomputed v_signal, as the nightly job does after a refresh.
    expect((await svc.rpc("refresh_read_model", { p_force: true })).error).toBeNull();
    expect((await svc.rpc("write_notifications", { p_since: since })).error).toBeNull();
    expect((await svc.rpc("write_notifications", { p_since: since })).error).toBeNull();
    const memberId = await userIdOf("member");
    const mine = expectData(await member.from("notification").select("id, kind, ref, title, dedupe_key").eq("user_id", memberId).in("dedupe_key", [`claim:${djiDock}`, ...changeIds.map((id) => `change:${id}`)]), "mine");
    expect(mine.filter((n) => n.kind === "new_dock")).toHaveLength(1);
    expect(mine.filter((n) => n.kind === "account_change")).toHaveLength(2);
    expect(mine.find((n) => n.kind === "new_dock")?.ref).toBe(`/signals?signal=claim:${djiDock}`);
    // Another person sees none of mine.
    expect(expectData(await approver.from("notification").select("id").in("id", mine.map((n) => n.id)), "other").length).toBe(0);
    // The approver marking "all" read leaves mine unread.
    expectData(await approver.rpc("mark_notifications_read", { p_ids: mine.map((n) => n.id) }), "approver mark");
    expect(expectData(await member.from("notification").select("id").in("id", mine.map((n) => n.id)).is("read_at", null), "still unread").length).toBe(mine.length);
    const n = expectData(await member.rpc("mark_notifications_read", { p_ids: mine.map((n) => n.id) }), "mark");
    expect(n).toBe(mine.length);
    await svc.from("audit_log").delete().eq("entity_table", "notification").eq("field", "read_at").in("entity_id", [memberId]);
    await member.rpc("unwatch_account", { p_account_id: accountId });
  });
});
