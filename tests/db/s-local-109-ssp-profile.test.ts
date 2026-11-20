import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { addEvidence, addItem, cleanupRun, expectData, newAccount, newClaim, readClaim, runDbTests, signInAs, token, type Db } from "./helpers";

/**
 * S-local-109 (owner, 20 Nov 2026): service_offered and client_served are claim types; v_ssp_competitors lists, for an
 * SSP company, the other SSP companies in the same country with a Verified or Likely drone service (or a Verified dock),
 * never its own group or sister companies.
 */
describe.skipIf(!runDbTests)("S-local-109 SSP profile", { timeout: 120_000 }, () => {
  let member: Db;
  let approver: Db;

  beforeAll(async () => {
    [member, approver] = await Promise.all([signInAs("member"), signInAs("approver")]);
  }, 30_000);
  afterAll(async () => {
    await cleanupRun();
  }, 120_000);

  const company = async (label: string) => {
    const id = await newAccount(member, { name: `ZZ ${label} Security ${token()}`, kind: "enterprise" });
    expect((await member.rpc("set_dfr_profile", { p_account_id: id, p_agency_type: "security_guarding" })).error).toBeNull();
    return id;
  };
  const droneService = async (accountId: string, service: string) => {
    const claim = await newClaim(member, { p_claim_type: "service_offered", p_subject_account_id: accountId, p_value: { service } });
    const item = await addItem(member, `s109/${token()}`, "primary");
    await addEvidence(member, claim, item.item_id, "supports", "We offer drone-in-a-box security patrols.");
    return claim;
  };

  it("service_offered and client_served are claim types", async () => {
    const a = await company("Types");
    expect(await newClaim(member, { p_claim_type: "client_served", p_subject_account_id: a, p_value: { client_name: "Port of ZZ", sector: "port", drone_service: true } })).toBeTruthy();
    expect(await newClaim(member, { p_claim_type: "service_offered", p_subject_account_id: a, p_value: { service: "remote_video_monitoring" } })).toBeTruthy();
  });

  it("a company with docked drones is a competitor of the others in its country, not of its sister company", async () => {
    const group = await newAccount(member, { name: `ZZ Security Group ${token()}`, kind: "parent_body" });
    const me = await company("Me");
    const rival = await company("Rival");
    const sister = await company("Sister");
    for (const id of [me, sister]) expect((await approver.rpc("set_account_parent", { p_account_id: id, p_parent_id: group, p_reason: "S-local-109 test" })).error).toBeNull();
    const rivalClaim = await droneService(rival, "docked_drones");
    const sisterClaim = await droneService(sister, "drones");
    expect(["verified", "likely"]).toContain((await readClaim(member, rivalClaim)).confidence);

    const mine = expectData(await member.from("v_ssp_competitors").select("competitor_account_id, reason, proof_claim_id").eq("account_id", me), "competitors");
    expect(mine).toContainEqual({ competitor_account_id: rival, reason: "docked_drones", proof_claim_id: rivalClaim });
    expect(mine.map((r) => r.competitor_account_id)).not.toContain(sister);
    // The rival sees both: me has no drone service, the sister has drones.
    const theirs = expectData(await member.from("v_ssp_competitors").select("competitor_account_id, proof_claim_id").eq("account_id", rival), "competitors");
    expect(theirs).toContainEqual({ competitor_account_id: sister, proof_claim_id: sisterClaim });
    expect(theirs.map((r) => r.competitor_account_id)).not.toContain(me);
  });
});
