import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Json } from "@/shared/db/types";
import { anonClient, cleanupRun, expectData, newAccount, newPerson, runDbTests, serviceClient, signInAs, token, type Db } from "./helpers";

/**
 * P6c warm paths from the Argus CRM (owner decision 8, S-local-10):
 * crm_link upsert keeps a person's match; contacts link by exact work email;
 * refresh_warm_paths upserts / marks gone / never touches decided rows;
 * use_warm_path fills path_in and marks used; dismiss_warm_path needs a
 * reason and is never re-suggested; set_reference_ok is audited; CRM
 * suppression rows reach v_suppression_effective and expire when dropped;
 * job_begin / job_finish / job_switch; anon reads nothing.
 */

const crmId = (seed: string) => `test-${token()}-${seed}`;

/** For RPCs that return void: fail only on an error. */
function ok(res: { error: { message: string } | null }, what: string): void {
  if (res.error) throw new Error(`${what}: ${res.error.message}`);
}

describe.skipIf(!runDbTests)("P6c CRM warm paths", () => {
  let member: Db;
  let approver: Db;
  let svc: Db;
  let target: string;
  let customer: string;
  let person: string;
  const linkIds: string[] = [];

  async function audited(table: string, id: string, field?: string): Promise<number> {
    let q = svc.from("audit_log").select("id", { count: "exact", head: true }).eq("entity_table", table).eq("entity_id", id);
    if (field) q = q.eq("field", field);
    const { count, error } = await q;
    if (error) throw new Error(error.message);
    return count ?? 0;
  }

  beforeAll(async () => {
    member = await signInAs("member");
    approver = await signInAs("approver");
    svc = serviceClient();
    target = await newAccount(member, { name: `Target ${token()}`, country: "ZZ" });
    customer = await newAccount(member, { name: `Customer ${token()}`, country: "ZZ" });
    person = await newPerson(member);
  }, 60_000);

  afterAll(async () => {
    await svc.from("warm_path").delete().or(`target_account_id.eq.${target},connector_account_id.eq.${customer}`);
    await svc.from("crm_link").delete().or(`account_id.eq.${target},account_id.eq.${customer},candidate_account_id.eq.${target},candidate_account_id.eq.${customer}`);
    if (linkIds.length) await svc.from("crm_link").delete().in("id", linkIds);
    await svc.from("suppression").delete().eq("source", "crm:test");
    await cleanupRun();
  }, 120_000);

  it("anon reads nothing from crm_link, warm_path or job_switch", async () => {
    const anon = anonClient();
    for (const table of ["crm_link", "warm_path", "job_switch"] as const) {
      const { data, error } = await anon.from(table).select("*").limit(1);
      expect(error ?? data).not.toBeNull();
      expect(data ?? []).toEqual([]);
    }
  });

  it("a member cannot upsert CRM links; the service role can, and a re-sync keeps the match", async () => {
    const id = crmId("c1");
    const rows: Json = [{ crm_system: "argus", kind: "customer", crm_id: id, crm_name: "Test Customer", crm_status: "live", details: { domain: null } }];
    const denied = await member.rpc("upsert_crm_links", { p_rows: rows });
    expect(denied.error?.code).toBe("42501");

    expect(expectData(await svc.rpc("upsert_crm_links", { p_rows: rows }), "upsert")).toBe(1);
    const { data: link } = await svc.from("crm_link").select("id, account_id").eq("crm_id", id).single();
    if (!link) throw new Error("no link");
    linkIds.push(link.id);
    // A person's match (simulated) survives the next sync.
    await svc.from("crm_link").update({ account_id: customer }).eq("id", link.id);
    expectData(await svc.rpc("upsert_crm_links", { p_rows: [{ crm_system: "argus", kind: "customer", crm_id: id, crm_name: "Renamed", crm_status: "live" }] as Json }), "upsert 2");
    const { data: again } = await svc.from("crm_link").select("account_id, crm_name").eq("id", link.id).single();
    expect(again).toEqual({ account_id: customer, crm_name: "Renamed" });
  });

  it("a contact is linked only by an exact work email; nobody is created", async () => {
    const email = `${token()}@agency.invalid`;
    expectData(await member.rpc("add_person_email", { p_person_id: person, p_email: email }), "add_person_email");
    const id = crmId("p1");
    expectData(
      await svc.rpc("upsert_crm_links", { p_rows: [{ crm_system: "argus", kind: "contact", crm_id: id, crm_name: "Some Contact", crm_status: "live", details: { email: email.toUpperCase() } }] as Json }),
      "upsert contact",
    );
    const { data } = await svc.from("crm_link").select("id, person_id").eq("crm_id", id).single();
    if (!data) throw new Error("no contact link");
    linkIds.push(data.id);
    expect(data.person_id).toBe(person);
    const unknown = crmId("p2");
    expectData(await svc.rpc("upsert_crm_links", { p_rows: [{ crm_system: "argus", kind: "contact", crm_id: unknown, crm_name: "Nobody", crm_status: "other", details: { email: "nobody@nowhere.invalid" } }] as Json }), "upsert unknown");
    const { data: u } = await svc.from("crm_link").select("id, person_id").eq("crm_id", unknown).single();
    if (u) linkIds.push(u.id);
    expect(u?.person_id).toBeNull();
    const { count } = await svc.from("person").select("id", { count: "exact", head: true }).eq("full_name", "Nobody");
    expect(count).toBe(0);
  });

  describe("warm_path lifecycle", () => {
    const path = (over: Record<string, unknown> = {}): Json => ({
      target_person_id: null,
      connector_account_id: customer,
      connector_person_id: null,
      link_type: "nearby_customer",
      strength: "nearby",
      words: "Customer is a Secura customer in the same region (Test).",
      evidence: [{ kind: "account", id: customer }],
      ...over,
    });

    it("refresh upserts, re-seeing keeps one row, and a missing path becomes gone, then comes back", async () => {
      const r1 = expectData(await svc.rpc("refresh_warm_paths", { p_target_account_id: target, p_paths: [path()] as Json }), "refresh 1");
      expect(r1).toMatchObject({ added: 1, gone: 0, seen: 1 });
      const r2 = expectData(await svc.rpc("refresh_warm_paths", { p_target_account_id: target, p_paths: [path({ words: "Updated words." })] as Json }), "refresh 2");
      expect(r2).toMatchObject({ added: 0, gone: 0, seen: 1 });
      const { data: rows } = await member.from("warm_path").select("id, status, words").eq("target_account_id", target);
      expect(rows).toHaveLength(1);
      expect(rows?.[0]).toMatchObject({ status: "suggested", words: "Updated words." });

      const r3 = expectData(await svc.rpc("refresh_warm_paths", { p_target_account_id: target, p_paths: [] as Json }), "refresh 3");
      expect(r3).toMatchObject({ gone: 1 });
      const { data: gone } = await member.from("warm_path").select("status").eq("target_account_id", target).single();
      expect(gone?.status).toBe("gone");

      expectData(await svc.rpc("refresh_warm_paths", { p_target_account_id: target, p_paths: [path()] as Json }), "refresh 4");
      const { data: back } = await member.from("warm_path").select("status").eq("target_account_id", target).single();
      expect(back?.status).toBe("suggested");
      expect(await audited("account", target, "warm_paths")).toBeGreaterThanOrEqual(2);
    });

    it("use_warm_path fills path_in with the person's words and marks used; a refresh leaves it", async () => {
      const { data: row } = await member.from("warm_path").select("id").eq("target_account_id", target).single();
      if (!row) throw new Error("no path");
      const noProfile = await member.rpc("use_warm_path", { p_path_id: row.id, p_path_in: "Ask Customer for an intro" });
      if (noProfile.error) {
        expect(noProfile.error.hint).toBe("no_profile");
        await svc.from("account_dfr_profile").insert({ account_id: target, agency_type: "police_local" });
        ok(await member.rpc("use_warm_path", { p_path_id: row.id, p_path_in: "Ask Customer for an intro" }), "use");
      }
      const { data: prof } = await member.from("account_dfr_profile").select("path_in").eq("account_id", target).single();
      expect(prof?.path_in).toBe("Ask Customer for an intro");
      const { data: used } = await member.from("warm_path").select("status, decided_at").eq("id", row.id).single();
      expect(used?.status).toBe("used");
      expect(used?.decided_at).not.toBeNull();
      expect(await audited("warm_path", row.id, "status")).toBe(1);
      expect(await audited("account_dfr_profile", target, "path_in")).toBeGreaterThanOrEqual(1);

      expectData(await svc.rpc("refresh_warm_paths", { p_target_account_id: target, p_paths: [] as Json }), "refresh after use");
      const { data: still } = await member.from("warm_path").select("status").eq("id", row.id).single();
      expect(still?.status).toBe("used");
    });

    it("dismiss_warm_path needs a reason, sets not_useful, and a refresh never re-suggests it", async () => {
      const second = path({ link_type: "formal_tie", strength: "strong", words: "Target is part of Customer (a Secura customer)." });
      expectData(await svc.rpc("refresh_warm_paths", { p_target_account_id: target, p_paths: [second] as Json }), "refresh second");
      const { data: row } = await member.from("warm_path").select("id").eq("target_account_id", target).eq("link_type", "formal_tie").single();
      if (!row) throw new Error("no second path");
      const short = await member.rpc("dismiss_warm_path", { p_path_id: row.id, p_reason: "no" });
      expect(short.error?.hint).toBe("reason_needed");
      ok(await member.rpc("dismiss_warm_path", { p_path_id: row.id, p_reason: "They left on bad terms" }), "dismiss");
      expectData(await svc.rpc("refresh_warm_paths", { p_target_account_id: target, p_paths: [second] as Json }), "refresh again");
      const { data: after } = await member.from("warm_path").select("status, reason").eq("id", row.id).single();
      expect(after).toEqual({ status: "not_useful", reason: "They left on bad terms" });
      const { count } = await member.from("warm_path").select("id", { count: "exact", head: true }).eq("target_account_id", target).eq("link_type", "formal_tie");
      expect(count).toBe(1);
    });
  });

  describe("silent matching (S-local-15): exact links, candidates, a person's word is final", () => {
    let exactId: string;
    let similarId: string;
    let targetName: string;

    beforeAll(async () => {
      const { data: a } = await svc.from("account").select("canonical_name").eq("id", target).single();
      targetName = a?.canonical_name ?? "";
      await svc.from("account").update({ domain: `${token()}.example` }).eq("id", target);
    });

    it("links by exact domain or exact name without creating anything; a similar name becomes a candidate", async () => {
      const { data: acc } = await svc.from("account").select("domain").eq("id", target).single();
      exactId = crmId("ff-exact");
      similarId = crmId("ff-similar");
      const rows: Json = [
        { crm_system: "flytforce", kind: "prospect", crm_id: exactId, crm_name: "Totally Different Name", crm_status: "open_deal", details: { domain: acc?.domain, country: "ZZ" } },
        { crm_system: "flytforce", kind: "prospect", crm_id: similarId, crm_name: `${targetName}s`, crm_status: "prospect", details: { domain: null, country: "ZZ" } },
      ];
      expectData(await svc.rpc("upsert_crm_links", { p_rows: rows }), "upsert ff");
      const r = expectData(await svc.rpc("match_crm_links", { p_crm_system: "flytforce" }), "match");
      expect(r).toMatchObject({ linked: expect.any(Number), candidates: expect.any(Number) });
      // No name went to To do: the CRM rows carry no mention and no secura://crm item was written for them.
      const { data: noMentions } = await svc.from("crm_link").select("mention_id").in("crm_id", [exactId, similarId]);
      expect(noMentions?.map((l) => l.mention_id)).toEqual([null, null]);

      const { data: exact } = await svc.from("crm_link").select("id, account_id, candidate_account_id").eq("crm_id", exactId).single();
      if (exact) linkIds.push(exact.id);
      expect(exact?.account_id).toBe(target);
      expect(await audited("crm_link", exact?.id ?? "", "account_id")).toBe(1);

      const { data: similar } = await svc.from("crm_link").select("id, account_id, candidate_account_id, candidate_score").eq("crm_id", similarId).single();
      if (similar) linkIds.push(similar.id);
      expect(similar?.account_id).toBeNull();
      expect(similar?.candidate_account_id).toBe(target);
      expect(Number(similar?.candidate_score)).toBeGreaterThanOrEqual(0.6);
    }, 120_000); // the first pass after a sync may check thousands of CRM rows

    it("reject_crm_link clears the candidate and a re-match never suggests it again; confirm links it", async () => {
      const { data: similar } = await svc.from("crm_link").select("id").eq("crm_id", similarId).single();
      if (!similar) throw new Error("no similar link");
      ok(await member.rpc("reject_crm_link", { p_link_id: similar.id, p_account_id: target }), "reject");
      expectData(await svc.rpc("match_crm_links", { p_crm_system: "flytforce" }), "re-match");
      const { data: after } = await svc.from("crm_link").select("candidate_account_id, rejected_account_ids").eq("id", similar.id).single();
      expect(after?.candidate_account_id).toBeNull();
      expect(after?.rejected_account_ids).toContain(target);

      ok(await member.rpc("confirm_crm_link", { p_link_id: similar.id, p_account_id: customer }), "confirm");
      const { data: confirmed } = await svc.from("crm_link").select("account_id").eq("id", similar.id).single();
      expect(confirmed?.account_id).toBe(customer);
      expect(await audited("crm_link", similar.id, "account_id")).toBe(1);
      const { data: crm } = await member.from("v_account_crm").select("systems").eq("account_id", customer).single();
      expect(crm?.systems).toContain("flytforce");
    }, 60_000);

    it("set_crm_policy needs collector.manage and is audited; other_crm rows reach v_suppression_effective", async () => {
      const denied = await member.rpc("set_crm_policy", { p_system: "flytforce", p_policy: "all", p_hide_by_default: true });
      expect(denied.error?.code).toBe("42501");
      ok(await approver.rpc("set_crm_policy", { p_system: "flytforce", p_policy: "all", p_hide_by_default: false, p_reason: "test" }), "policy");
      try {
        const { data: sys } = await member.from("crm_system").select("id, suppress_policy, hide_by_default").eq("system", "flytforce").single();
        expect(sys).toMatchObject({ suppress_policy: "all", hide_by_default: false });
        expect(await audited("crm_system", sys?.id ?? "", "policy")).toBeGreaterThanOrEqual(1);
      } finally {
        ok(await approver.rpc("set_crm_policy", { p_system: "flytforce", p_policy: "deals_and_leads", p_hide_by_default: true, p_reason: "test reset" }), "policy reset");
      }
      const r = expectData(await svc.rpc("sync_crm_suppression", { p_source: "crm:test", p_rows: [{ account_id: target, reason: "other_crm" }] as Json }), "other_crm");
      expect(r).toMatchObject({ added: 1 });
      const { data: eff } = await member.from("v_suppression_effective").select("reason").eq("account_id", target);
      expect(eff).toContainEqual({ reason: "other_crm" });
      expectData(await svc.rpc("sync_crm_suppression", { p_source: "crm:test", p_rows: [] as Json }), "clear");
    });
  });

  it("set_reference_ok needs a profile, is audited, and records who", async () => {
    const noProfile = await member.rpc("set_reference_ok", { p_account_id: customer, p_ok: true });
    expect(noProfile.error?.hint).toBe("no_profile");
    await svc.from("account_dfr_profile").insert({ account_id: customer, agency_type: "police_local" });
    ok(await member.rpc("set_reference_ok", { p_account_id: customer, p_ok: true, p_reason: "Chief said yes at the summit" }), "set_reference_ok");
    const { data } = await member.from("account_dfr_profile").select("reference_ok, reference_ok_by, reference_ok_at").eq("account_id", customer).single();
    expect(data?.reference_ok).toBe(true);
    expect(data?.reference_ok_by).not.toBeNull();
    expect(await audited("account_dfr_profile", customer, "reference_ok")).toBe(1);
  });

  it("sync_crm_suppression adds, refreshes, and expires rows; they reach v_suppression_effective", async () => {
    const rows: Json = [{ account_id: customer, reason: "customer" }];
    const r1 = expectData(await svc.rpc("sync_crm_suppression", { p_source: "crm:test", p_rows: rows }), "sync 1");
    expect(r1).toMatchObject({ added: 1, refreshed: 0, expired: 0 });
    const { data: eff } = await member.from("v_suppression_effective").select("account_id, reason").eq("account_id", customer);
    expect(eff).toContainEqual({ account_id: customer, reason: "customer" });
    const r2 = expectData(await svc.rpc("sync_crm_suppression", { p_source: "crm:test", p_rows: rows }), "sync 2");
    expect(r2).toMatchObject({ added: 0, refreshed: 1, expired: 0 });
    const r3 = expectData(await svc.rpc("sync_crm_suppression", { p_source: "crm:test", p_rows: [] as Json }), "sync 3");
    expect(r3).toMatchObject({ expired: 1 });
    const { data: after } = await member.from("v_suppression_effective").select("account_id").eq("account_id", customer);
    expect(after).toEqual([]);
    const bad = await svc.rpc("sync_crm_suppression", { p_source: "manual", p_rows: rows });
    expect(bad.error).not.toBeNull();
  });

  it("job_begin takes one run at a time, honours the switch, and job_finish closes it", async () => {
    const job = "crm_sync_argus";
    const memberDenied = await member.rpc("job_begin", { p_job: job });
    expect(memberDenied.error?.code).toBe("42501");

    const b1 = expectData(await svc.rpc("job_begin", { p_job: job }), "begin 1");
    const first = b1[0];
    if (!first) throw new Error("no claim");
    if (first.outcome === "already_running") {
      // Another run is live on the dev project; nothing more to assert safely.
      return;
    }
    expect(first.outcome).toBe("started");
    const b2 = expectData(await svc.rpc("job_begin", { p_job: job }), "begin 2");
    expect(b2[0]?.outcome).toBe("already_running");
    ok(await svc.rpc("job_finish", { p_run_id: first.run_id as string, p_status: "succeeded", p_rows_in: 3, p_rows_out: 2 }), "finish");
    const { data: run } = await approver.from("job_run").select("status, rows_in, finished_at").eq("id", first.run_id as string).single();
    expect(run).toMatchObject({ status: "succeeded", rows_in: 3 });
    expect(run?.finished_at).not.toBeNull();

    const memberSwitch = await member.rpc("set_job_switch", { p_job: job, p_enabled: false, p_reason: "test" });
    expect(memberSwitch.error?.code).toBe("42501");
    ok(await approver.rpc("set_job_switch", { p_job: job, p_enabled: false, p_reason: "test off" }), "switch off");
    try {
      const b3 = expectData(await svc.rpc("job_begin", { p_job: job }), "begin 3");
      expect(b3[0]?.outcome).toBe("disabled");
    } finally {
      ok(await approver.rpc("set_job_switch", { p_job: job, p_enabled: true, p_reason: "test on" }), "switch on");
    }
    const { data: sw } = await svc.from("job_switch").select("id").eq("job", job).single();
    expect(await audited("job_switch", sw?.id ?? "", "enabled")).toBeGreaterThanOrEqual(2);
  });
});
