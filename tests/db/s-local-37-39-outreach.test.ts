import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { EU_EEA_COUNTRIES } from "@/modules/outreach";
import { anonClient, expectData, loose, runDbTests, serviceClient, signInAs, token, type Db } from "./helpers";

/**
 * S-local-37 (saved views) and S-local-39 (outreach, screens and data only):
 * private views stay private, shared ones are seen, only the owner or an
 * admin deletes; every playbook save is a new version; a campaign can only be
 * Draft or Ready (launch blocked); only an admin records the GDPR sign-off;
 * is_eu_eea() agrees with the TS list; anon reads nothing.
 */

const mine = { views: new Set<string>(), playbooks: new Set<string>(), campaigns: new Set<string>(), signoffs: new Set<string>() };

async function cleanup() {
  if (!runDbTests) return;
  const svc = loose(serviceClient());
  const ids = [...mine.views, ...mine.playbooks, ...mine.campaigns, ...mine.signoffs];
  if (ids.length) await svc.from("audit_log").delete().in("entity_id", ids);
  if (mine.campaigns.size) {
    await svc.from("campaign_contact").delete().in("campaign_id", [...mine.campaigns]);
    await svc.from("campaign").delete().in("id", [...mine.campaigns]);
  }
  if (mine.playbooks.size) {
    await svc.from("outreach_playbook_version").delete().in("playbook_id", [...mine.playbooks]);
    await svc.from("outreach_playbook").delete().in("id", [...mine.playbooks]);
  }
  if (mine.signoffs.size) await svc.from("compliance_signoff").delete().in("id", [...mine.signoffs]);
  if (mine.views.size) await svc.from("saved_view").delete().in("id", [...mine.views]);
}

describe.skipIf(!runDbTests)("S-local-37 saved views, S-local-39 outreach", { timeout: 90_000 }, () => {
  let member: Db;
  let approver: Db;
  let admin: Db;

  beforeAll(async () => {
    [member, approver, admin] = await Promise.all([signInAs("member"), signInAs("approver"), signInAs("admin")]);
  }, 30_000);
  afterAll(cleanup, 120_000);

  it("anon reads nothing and cannot call the RPCs", async () => {
    const anon = anonClient();
    for (const t of ["saved_view", "outreach_playbook", "campaign", "campaign_contact", "resource", "compliance_signoff", "v_outreach_contact", "v_campaign_contact"]) {
      const { data } = await loose(anon).from(t).select("*").limit(1);
      expect(data ?? []).toEqual([]);
    }
    expect((await anon.rpc("save_view", { p_page: "accounts", p_name: "x", p_filters: {}, p_shared: false })).error).not.toBeNull();
  });

  it("a private view is the owner's; a shared view is everyone's; only the owner or an admin deletes", async () => {
    const priv = expectData(await member.rpc("save_view", { p_page: "accounts", p_name: `ZZ private ${token()}`, p_filters: { country: "NO", page: "3" }, p_shared: false }), "save_view");
    const shared = expectData(await member.rpc("save_view", { p_page: "accounts", p_name: `ZZ shared ${token()}`, p_filters: { stage: "deployed" }, p_shared: true }), "save_view");
    mine.views.add(priv).add(shared);
    const seen = (await approver.from("saved_view").select("id").in("id", [priv, shared])).data?.map((r) => r.id) ?? [];
    expect(seen).toEqual([shared]);
    const own = (await member.from("saved_view").select("filters").eq("id", priv).single()).data;
    expect(own?.filters).toEqual({ country: "NO" }); // page is never saved
    expect((await approver.rpc("delete_view", { p_id: shared })).error?.code).toBe("42501");
    expect((await admin.rpc("delete_view", { p_id: shared })).error).toBeNull();
    expect((await member.rpc("delete_view", { p_id: priv })).error).toBeNull();
    expect((await member.from("saved_view").select("archived_at").eq("id", priv).single()).data?.archived_at).not.toBeNull();
  });

  it("every playbook save is a new version; bad steps are refused", async () => {
    const steps = [{ kind: "email", subject: "Hi {{first_name}}", body: "b", attachments: [] }, { kind: "wait", days: 3 }];
    const first = expectData(
      await member.rpc("save_playbook_version", { p_playbook_id: null as unknown as string, p_name: `ZZ playbook ${token()}`, p_fits: "", p_fits_view_id: null as unknown as string, p_status: "draft", p_steps: steps, p_variables: ["first_name"], p_talking_points: "Ask" }),
      "save_playbook_version",
    ) as { playbook_id: string; version: number };
    mine.playbooks.add(first.playbook_id);
    expect(first.version).toBe(1);
    const second = expectData(
      await member.rpc("save_playbook_version", { p_playbook_id: first.playbook_id, p_name: "ZZ renamed", p_fits: "", p_fits_view_id: null as unknown as string, p_status: "ready", p_steps: steps, p_variables: [], p_talking_points: "" }),
      "save_playbook_version",
    ) as { playbook_id: string; version: number };
    expect(second).toEqual({ playbook_id: first.playbook_id, version: 2 });
    const bad = await member.rpc("save_playbook_version", { p_playbook_id: first.playbook_id, p_name: "x", p_fits: "", p_fits_view_id: null as unknown as string, p_status: "draft", p_steps: [{ kind: "sms" }], p_variables: [], p_talking_points: "" });
    expect(bad.error?.code).toBe("22023");
  });

  it("a campaign is Draft or Ready only: launch is blocked", async () => {
    const view = expectData(await member.rpc("save_view", { p_page: "accounts", p_name: `ZZ audience ${token()}`, p_filters: { country: "NO" }, p_shared: true }), "save_view");
    mine.views.add(view);
    const id = expectData(await member.rpc("create_campaign", { p_name: "ZZ campaign", p_audience_view_id: view, p_audience_account_id: null as unknown as string }), "create_campaign");
    mine.campaigns.add(id);
    expect((await member.rpc("set_campaign_status", { p_campaign_id: id, p_status: "ready" })).error).toBeNull();
    for (const s of ["running", "paused", "stopped"]) {
      const r = await member.rpc("set_campaign_status", { p_campaign_id: id, p_status: s });
      expect(r.error?.code).toBe("22023");
      expect(r.error?.hint).toBe("launch_blocked");
    }
    expect((await member.rpc("set_campaign_status", { p_campaign_id: id, p_status: "draft" })).error).toBeNull();
    // Teammates read the audience view of a campaign even if it were private.
    expect((await approver.from("saved_view").select("id").eq("id", view)).data).toHaveLength(1);
  });

  it("only an admin records the GDPR sign-off", async () => {
    const args = { p_region: "eu_eea", p_signed_by: "ZZ test counsel", p_signed_on: "2026-11-10", p_document: "ZZ test document" };
    expect((await member.rpc("record_compliance_signoff", args)).error?.code).toBe("42501");
    expect((await approver.rpc("record_compliance_signoff", args)).error?.code).toBe("42501");
    const id = expectData(await admin.rpc("record_compliance_signoff", args), "record_compliance_signoff");
    mine.signoffs.add(id);
    await loose(serviceClient()).from("compliance_signoff").delete().eq("id", id);
  });

  it("is_eu_eea() agrees with the TS list (parity)", async () => {
    for (const cc of [...EU_EEA_COUNTRIES, "GB", "CH", "US", "no"]) {
      const { data } = await member.rpc("is_eu_eea", { p_country: cc });
      expect(data, cc).toBe(["GB", "CH", "US"].includes(cc) ? false : true);
    }
  });

  it("a contact without a valid email is never Ready", async () => {
    const { data, error } = await member.from("v_outreach_contact").select("email, sending_state").is("email", null).limit(20);
    expect(error).toBeNull();
    for (const r of data ?? []) expect(["needs_email", "opted_out"]).toContain(r.sending_state);
  });
});
