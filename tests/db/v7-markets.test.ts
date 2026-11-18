import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { countryPriority, type CountryPriorityParams } from "@/modules/markets";
import { addEvidence, addItem, anonClient, cleanupRun, expectData, loose, newAccount, newClaim, readClaim, runDbTests, serviceClient, signInAs, token, type Db } from "./helpers";

/**
 * V7-5 (S-local-31/32/40, rule 9.14): country, country_fact, framework and
 * market_report are readable by signed-in people only; writes go through RPCs
 * with role checks; v_country_market's computed priority matches the TS rule
 * (parity) for every country and in a scenario on a private test code (QX):
 * DJI docks raise the priority, hand-set Verified counts, a parent's dock does
 * not count at the unit, and an accepted ban covering police or fire lowers it.
 */
const CC = "QX";

describe.skipIf(!runDbTests)("V7-5 markets and countries", { timeout: 120_000 }, () => {
  let member: Db;
  let approver: Db;
  let admin: Db;
  const svc = serviceClient();

  beforeAll(async () => {
    [member, approver, admin] = await Promise.all([signInAs("member"), signInAs("approver"), signInAs("admin")]);
    expect((await admin.rpc("upsert_country", { p_iso2: CC, p_name: "Test country", p_region: "Test", p_eu: false, p_eea: false, p_languages: [] })).error).toBeNull();
  }, 60_000);

  afterAll(async () => {
    const s = loose(svc);
    const { data: f } = await s.from("country_fact").select("id").eq("country", CC);
    const { data: w } = await s.from("framework").select("id").eq("country", CC);
    const ids = [...((f ?? []) as { id: string }[]), ...((w ?? []) as { id: string }[])].map((r) => r.id);
    if (ids.length) await s.from("audit_log").delete().in("entity_id", ids);
    await s.from("country_fact").delete().eq("country", CC);
    await s.from("framework").delete().eq("country", CC);
    await s.from("market_report").delete().like("name", "Test report %");
    await cleanupRun();
    await s.from("country").delete().eq("iso2", CC);
  }, 120_000);

  it("anon reads nothing from the new tables and views", async () => {
    for (const t of ["country", "country_fact", "framework", "market_report", "v_country_market", "v_country_resellers"]) {
      const { data, error } = await loose(anonClient()).from(t).select("*").limit(1);
      expect(error !== null || (data ?? []).length === 0, t).toBe(true);
    }
  });

  it("signed-in people read countries, and cannot write tables directly", async () => {
    const rows = expectData(await member.from("country").select("iso2").in("iso2", ["BE", "NO"]), "countries");
    expect(rows.length).toBe(2);
    const { error } = await loose(member).from("country").update({ name: "x" }).eq("iso2", "BE");
    expect(error).not.toBeNull();
  });

  it("role checks: members propose, approvers decide and set priority, admins edit countries", async () => {
    expect((await member.rpc("upsert_country", { p_iso2: CC, p_name: "x", p_region: "x", p_eu: false, p_eea: false, p_languages: [] })).error?.code).toBe("42501");
    expect((await approver.rpc("upsert_country", { p_iso2: CC, p_name: "x", p_region: "x", p_eu: false, p_eea: false, p_languages: [] })).error?.code).toBe("42501");
    expect((await member.rpc("set_country_priority", { p_country: CC, p_priority: "high", p_reason: "test" })).error?.code).toBe("42501");
    const page = await addItem(member, `v7-5/fact/${token()}`, "primary");
    const id = expectData(
      await member.rpc("propose_country_fact", {
        p_country: CC, p_section: "basics", p_label: "Languages", p_fact: `Test ${token()}`, p_means_for_us: "", p_source_item_id: page.item_id, p_quote: "words",
      }),
      "propose",
    );
    expect((await member.rpc("decide_country_fact", { p_id: id, p_decision: "accepted" })).error?.code).toBe("42501");
    expect((await approver.rpc("decide_country_fact", { p_id: id, p_decision: "rejected" })).error).not.toBeNull(); // a rejection needs a reason
    expect((await approver.rpc("decide_country_fact", { p_id: id, p_decision: "rejected", p_reason: "irrelevant" })).error).toBeNull();
    const row = expectData(await member.from("country_fact").select("status, reject_reason, decided_by").eq("id", id).single(), "fact");
    expect(row.status).toBe("rejected");
    expect(row.reject_reason).toBe("irrelevant");
  });

  it("parity: v_country_market.computed_priority equals the TS rule for every country", async () => {
    const rule = expectData(await member.from("rule_version").select("params").eq("rule", "country_priority").is("valid_to", null).single(), "rule");
    const params = rule.params as CountryPriorityParams;
    const rows = expectData(await member.from("v_country_market").select("*"), "view");
    expect(rows.length).toBeGreaterThan(40);
    for (const r of rows) {
      const ts = countryPriority(
        { djiVerified: r.dji_verified ?? 0, djiNotVerified: r.dji_not_verified ?? 0, bindingRule: r.binding_rule ?? false, policeFireBan: r.police_fire_ban ?? false },
        params,
      );
      expect(r.computed_priority, r.country_code ?? "").toBe(ts);
    }
  });

  it("scenario: DJI docks, hand-set Verified, parent docks and a ban", async () => {
    const view = async () => expectData(await member.from("v_country_market").select("*").eq("country_code", CC).single(), "QX row");
    expect((await view()).computed_priority).toBe("low");

    // A Verified DJI dock at one account → Medium.
    const a1 = await newAccount(member, { country: CC });
    const c1 = await newClaim(member, { p_claim_type: "dock_deployment", p_subject_account_id: a1, p_value: { vendor: "DJI", model: "Dock 3", count: 1 } });
    await addEvidence(member, c1, (await addItem(member, `v7-5/dock/${token()}`, "primary")).item_id, "supports", "The agency operates one DJI Dock 3.");
    expect((await readClaim(member, c1)).confidence).toBe("verified");
    let r = await view();
    expect(r.dji_verified).toBe(1);
    expect(r.computed_priority).toBe("medium");

    // A second account whose DJI dock is only Verified by hand → High, labelled by hand.
    const a2 = await newAccount(member, { country: CC });
    const c2 = await newClaim(member, { p_claim_type: "dock_deployment", p_subject_account_id: a2, p_value: { vendor: "DJI", count: 1 } });
    await addEvidence(member, c2, (await addItem(member, `v7-5/weak/${token()}`, "weak")).item_id, "supports", "The agency operates one DJI Dock 3.");
    expect((await approver.rpc("set_confidence_override", { p_claim_id: c2, p_override: "verified", p_reason: "v7-5 test" })).error).toBeNull();
    r = await view();
    expect(r.dji_verified).toBe(2);
    expect(r.dji_verified_by_hand).toBe(1);
    expect(r.computed_priority).toBe("high");

    // A competitor and an unnamed dock are each counted once, never as DJI.
    const a3 = await newAccount(member, { country: CC });
    await newClaim(member, { p_claim_type: "dock_deployment", p_subject_account_id: a3, p_value: { vendor: "Citymesh", count: 1 } });
    await newClaim(member, { p_claim_type: "dock_deployment", p_subject_account_id: a3, p_value: { vendor: "Unknown", count: 1 } });
    r = await view();
    expect(r.accounts_with_dock).toBe(3);
    expect(r.competitor).toBe(1);
    expect(r.maker_not_named).toBe(0);

    // A proposed ban does not count; an accepted ban that covers police or fire → Low.
    const page = await addItem(member, `v7-5/ban/${token()}`, "primary");
    const ban = expectData(
      await member.rpc("propose_country_fact", {
        p_country: CC, p_section: "chinese_drones", p_label: "Ban", p_fact: "Police may not buy Chinese drones.", p_means_for_us: "", p_source_item_id: page.item_id, p_quote: "Police may not buy", p_rule_level: "ban",
      }),
      "propose ban",
    );
    expect((await view()).computed_priority).toBe("high");
    expect((await approver.rpc("decide_country_fact", { p_id: ban, p_decision: "accepted", p_covers_police_fire: true })).error).toBeNull();
    r = await view();
    expect(r.police_fire_ban).toBe(true);
    expect(r.chinese_rule_level).toBe("ban");
    expect(r.computed_priority).toBe("low");

    // A hand-set priority wins and keeps the computed value visible.
    expect((await approver.rpc("set_country_priority", { p_country: CC, p_priority: "medium", p_reason: "v7-5 test" })).error).toBeNull();
    r = await view();
    expect(r.priority_override).toBe("medium");
    expect(r.computed_priority).toBe("low");
    expect((await approver.rpc("set_country_priority", { p_country: CC, p_priority: null as unknown as string, p_reason: "clear" })).error).toBeNull();
    expect((await view()).priority_override).toBeNull();
  });

  it("S-local-32: reseller kind and resells_in / resells_for relationships are allowed", async () => {
    const reseller = await newAccount(member, { country: CC, kind: "reseller" });
    const agency = await newAccount(member, { country: CC });
    const { error } = await loose(svc).from("account_relationship").insert({ from_account_id: reseller, to_account_id: agency, rel_type: "resells_in" });
    expect(error).toBeNull();
    const rows = expectData(await member.from("v_country_resellers").select("account_id").eq("country_code", CC), "resellers");
    expect(rows.map((x) => x.account_id)).toContain(reseller);
    await loose(svc).from("account_relationship").delete().eq("from_account_id", reseller);
  });

  it("market_report: anyone requests a build (proposed); only the generator records a ready version", async () => {
    const name = `Test report ${token()}`;
    expect((await member.rpc("record_market_report", { p_name: name, p_covers: "Europe", p_status: "proposed" })).error).toBeNull();
    expect((await member.rpc("record_market_report", { p_name: name, p_covers: "Europe", p_status: "ready", p_storage_path: "x.html" })).error?.code).toBe("42501");
    expect((await svc.rpc("record_market_report", { p_name: name, p_covers: "Europe", p_status: "ready", p_storage_path: "x.html" })).error).toBeNull();
    const rows = expectData(await member.from("market_report").select("version, status").eq("name", name).order("version"), "reports");
    expect(rows).toEqual([{ version: 1, status: "proposed" }, { version: 2, status: "ready" }]);
  });
});
