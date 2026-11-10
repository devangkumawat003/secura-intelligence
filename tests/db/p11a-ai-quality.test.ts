import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { anonClient, cleanupRun, expectData, loose, runDbTests, serviceClient, signInAs, token, type Db } from "./helpers";

/**
 * P11a (S-local-23a): ai_alert is raised only by jobs (service role), read by
 * members, resolved by an approver (audited); set_ai_switch may be called by
 * the auto-pause job and is audited as 'job'; a Kundli prompt version cannot
 * go live without a person's review of a trial and passing checks;
 * v_ai_acceptance is not readable by anon.
 */
const mine = { alerts: new Set<string>(), prompts: new Set<string>(), switchKeys: new Set<string>() };

describe.skipIf(!runDbTests)("P11a AI quality", { timeout: 60_000 }, () => {
  let member: Db;
  let approver: Db;
  let admin: Db;
  const svc = serviceClient();

  beforeAll(async () => {
    [member, approver, admin] = await Promise.all([signInAs("member"), signInAs("approver"), signInAs("admin")]);
  }, 30_000);

  afterAll(async () => {
    const s = loose(svc);
    const ids = [...mine.alerts, ...mine.prompts];
    if (ids.length) await s.from("audit_log").delete().in("entity_id", ids);
    if (mine.alerts.size) await s.from("ai_alert").delete().in("id", [...mine.alerts]);
    if (mine.prompts.size) await s.from("prompt_version").delete().in("id", [...mine.prompts]);
    for (const key of mine.switchKeys) {
      const row = await s.from("ai_switch").select("id").eq("scope", "source").eq("key", key).maybeSingle();
      if (row.data?.id) await s.from("audit_log").delete().eq("entity_id", row.data.id);
      await s.from("ai_switch").delete().eq("scope", "source").eq("key", key);
    }
    await cleanupRun();
  }, 120_000);

  it("anon reads no alerts and no acceptance rows", async () => {
    for (const table of ["ai_alert", "v_ai_acceptance"]) {
      const { data, error } = await loose(anonClient()).from(table).select("*").limit(1);
      expect(error !== null || (data ?? []).length === 0).toBe(true);
    }
  });

  it("only the service role raises an alert; one open alert per target; an approver resolves it, audited", async () => {
    const key = `test-${token()}`;
    const denied = await member.rpc("raise_ai_alert", { p_kind: "auto_pause", p_scope: "source", p_key: key, p_detail: {} });
    expect(denied.error).not.toBeNull();
    const id = expectData(await svc.rpc("raise_ai_alert", { p_kind: "auto_pause", p_scope: "source", p_key: key, p_detail: { label: "x", why: "first" } }), "raise");
    mine.alerts.add(id);
    const again = expectData(await svc.rpc("raise_ai_alert", { p_kind: "auto_pause", p_scope: "source", p_key: key, p_detail: { label: "x", why: "second" } }), "raise again");
    expect(again).toBe(id);
    const seen = expectData(await member.from("ai_alert").select("detail, resolved_at").eq("id", id).single(), "member reads");
    expect((seen.detail as { why: string }).why).toBe("second");
    expect((await member.rpc("resolve_ai_alert", { p_id: id })).error?.code).toBe("42501");
    expect((await approver.rpc("resolve_ai_alert", { p_id: id, p_note: "source fixed" })).error).toBeNull();
    const done = expectData(await member.from("ai_alert").select("resolved_by, resolved_note").eq("id", id).single(), "resolved");
    expect(done.resolved_by).not.toBeNull();
    expect(done.resolved_note).toBe("source fixed");
    const audit = expectData(await svc.from("audit_log").select("field").eq("entity_table", "ai_alert").eq("entity_id", id), "audit");
    expect(audit.map((a) => a.field).sort()).toEqual(["raised", "resolved"]);
  });

  it("the auto-pause job switches a source off, audited as 'job'; a member cannot", async () => {
    const key = crypto.randomUUID();
    mine.switchKeys.add(key);
    expect((await member.rpc("set_ai_switch", { p_scope: "source", p_key: key, p_enabled: false })).error?.code).toBe("42501");
    expect((await svc.rpc("set_ai_switch", { p_scope: "source", p_key: key, p_enabled: false, p_reason: "Paused automatically: test" })).error).toBeNull();
    const row = expectData(await member.from("ai_switch").select("id, enabled").eq("scope", "source").eq("key", key).single(), "switch");
    expect(row.enabled).toBe(false);
    const audit = expectData(await svc.from("audit_log").select("actor_source, reason").eq("entity_table", "ai_switch").eq("entity_id", row.id), "audit");
    expect(audit[0]).toEqual({ actor_source: "job", reason: "Paused automatically: test" });
    expect(expectData(await member.rpc("ai_enabled", { p_step: "reader", p_source_id: key }), "enabled")).toBe(false);
  });

  it("a Kundli version needs a reviewed trial and passing checks before it can go live", async () => {
    const id = expectData(await admin.rpc("create_prompt_version", { p_step: "kundli", p_body: `Test kundli prompt ${token()} — every fact line cites a page. `.repeat(3), p_note: "p11a test" }), "draft");
    mine.prompts.add(id);
    expect((await svc.rpc("record_prompt_eval", { p_id: id, p_score: { gatePassed: false, why: ["x"], trials: 1 } })).error).toBeNull();
    expect((await admin.rpc("set_prompt_live", { p_id: id })).error?.hint).toBe("not_reviewed");
    expect((await approver.rpc("mark_prompt_reviewed", { p_id: id })).error?.code).toBe("42501");
    expect((await admin.rpc("mark_prompt_reviewed", { p_id: id, p_note: "read the Politiet trial" })).error).toBeNull();
    expect((await admin.rpc("set_prompt_live", { p_id: id })).error?.hint).toBe("checks_failed");
    const row = expectData(await member.from("prompt_version").select("status, owner_reviewed_by").eq("id", id).single(), "row");
    expect(row.status).toBe("draft");
    expect(row.owner_reviewed_by).not.toBeNull();
  });
});
