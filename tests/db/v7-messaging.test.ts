import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { anonClient, expectData, loose, runDbTests, serviceClient, signInAs, token, type Db } from "./helpers";

/**
 * V7-5c (S-local-39 `messaging_cell`): signed-in people read cells, anon reads
 * nothing; nobody writes the table directly; set_messaging_cell picks a
 * playbook by hand (confirmed by that person, null clears it) and
 * confirm_messaging_cell stores the code suggestion with its reason. Both are
 * audited and refuse unknown segments, countries and playbooks.
 */
const CC = "QY";
const made = { playbooks: new Set<string>(), cells: new Set<string>() };

describe.skipIf(!runDbTests)("V7-5c messaging matrix", { timeout: 120_000 }, () => {
  let member: Db;
  let admin: Db;
  const svc = loose(serviceClient());

  beforeAll(async () => {
    [member, admin] = await Promise.all([signInAs("member"), signInAs("admin")]);
    expect((await admin.rpc("upsert_country", { p_iso2: CC, p_name: "Test country Y", p_region: "Test", p_eu: false, p_eea: false, p_languages: [] })).error).toBeNull();
  }, 60_000);

  afterAll(async () => {
    const { data } = await svc.from("messaging_cell").select("id").eq("country", CC);
    const cellIds = ((data ?? []) as { id: string }[]).map((r) => r.id);
    const ids = [...cellIds, ...made.playbooks];
    if (ids.length) await svc.from("audit_log").delete().in("entity_id", ids);
    await svc.from("messaging_cell").delete().eq("country", CC);
    if (made.playbooks.size) {
      await svc.from("outreach_playbook_version").delete().in("playbook_id", [...made.playbooks]);
      await svc.from("outreach_playbook").delete().in("id", [...made.playbooks]);
    }
    const { data: c } = await svc.from("country").select("id").eq("iso2", CC).maybeSingle();
    if (c) await svc.from("audit_log").delete().eq("entity_id", (c as { id: string }).id);
    await svc.from("country").delete().eq("iso2", CC);
  }, 120_000);

  const newPlaybook = async () => {
    const r = expectData(
      await member.rpc("save_playbook_version", {
        p_playbook_id: null as unknown as string,
        p_name: `ZZ messaging ${token()}`,
        p_fits: "",
        p_fits_view_id: null as unknown as string,
        p_status: "ready",
        p_steps: [],
        p_variables: [],
        p_talking_points: "",
      }),
      "save_playbook_version",
    ) as { playbook_id: string };
    made.playbooks.add(r.playbook_id);
    return r.playbook_id;
  };

  it("anon reads nothing and cannot call the RPCs; signed-in people cannot write directly", async () => {
    const { data } = await loose(anonClient()).from("messaging_cell").select("*").limit(1);
    expect(data ?? []).toEqual([]);
    const anonCall = await anonClient().rpc("set_messaging_cell", { p_country: CC, p_segment: "police", p_playbook_id: null as unknown as string, p_note: "" });
    expect(anonCall.error).not.toBeNull();
    const direct = await loose(member).from("messaging_cell").insert({ country: CC, segment: "police" });
    expect(direct.error).not.toBeNull();
  });

  it("a member picks a playbook by hand, which is confirmed by them and audited; null clears it", async () => {
    const pb = await newPlaybook();
    const id = expectData(await member.rpc("set_messaging_cell", { p_country: CC, p_segment: "police", p_playbook_id: pb, p_note: "Lead with the fleet" }), "set") as string;
    made.cells.add(id);
    const row = expectData(await member.from("messaging_cell").select("*").eq("id", id).single(), "cell");
    expect(row.playbook_id).toBe(pb);
    expect(row.confirmed_by).not.toBeNull();
    expect(row.suggested_by).toBeNull();
    expect(row.note).toBe("Lead with the fleet");
    const audit = await svc.from("audit_log").select("id").eq("entity_id", id);
    expect(((audit.data ?? []) as unknown[]).length).toBeGreaterThan(0);

    expect((await member.rpc("set_messaging_cell", { p_country: CC, p_segment: "police", p_playbook_id: null as unknown as string, p_note: "" })).error).toBeNull();
    const cleared = expectData(await member.from("messaging_cell").select("playbook_id, confirmed_by").eq("id", id).single(), "cell");
    expect(cleared).toEqual({ playbook_id: null, confirmed_by: null });
  });

  it("confirming a code suggestion stores the suggestion and its reason", async () => {
    const pb = await newPlaybook();
    const id = expectData(await member.rpc("confirm_messaging_cell", { p_country: CC, p_segment: "fire", p_playbook_id: pb, p_reason: "Suggested because test" }), "confirm") as string;
    const row = expectData(await member.from("messaging_cell").select("*").eq("id", id).single(), "cell");
    expect(row).toMatchObject({ playbook_id: pb, suggested_playbook_id: pb, suggested_by: "code", suggestion_reason: "Suggested because test" });
    expect(row.confirmed_at).not.toBeNull();
    expect((await member.rpc("confirm_messaging_cell", { p_country: CC, p_segment: "fire", p_playbook_id: pb, p_reason: " " })).error?.code).toBe("22023");
  });

  it("refuses an unknown segment, country or playbook", async () => {
    const pb = await newPlaybook();
    expect((await member.rpc("set_messaging_cell", { p_country: CC, p_segment: "ems", p_playbook_id: pb, p_note: "" })).error?.code).toBe("22023");
    expect((await member.rpc("set_messaging_cell", { p_country: "QQ", p_segment: "police", p_playbook_id: pb, p_note: "" })).error?.code).toBe("P0002");
    expect((await member.rpc("set_messaging_cell", { p_country: CC, p_segment: "other", p_playbook_id: "00000000-0000-0000-0000-000000000000", p_note: "" })).error?.code).toBe("P0002");
  });
});
