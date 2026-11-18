import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { addEvidence, addItem, anonClient, cleanupRun, expectData, loose, newAccount, newClaim, runDbTests, signInAs, token, type Db } from "./helpers";

/**
 * S-local-44 (owner, 11 Nov 2026): a force taking part in a national program is
 * linked to the account that runs it (rel_type program_member), proven by an
 * initiative fact on the force. Approver/admin only, idempotent, ended (never
 * deleted), audited on both accounts. Docks never pass along the link.
 */
describe.skipIf(!runDbTests)("S-local-44 program members", { timeout: 60_000 }, () => {
  let approver: Db;
  let member: Db;
  beforeAll(async () => {
    [approver, member] = await Promise.all([signInAs("approver"), signInAs("member")]);
  }, 30_000);
  afterAll(async () => {
    await cleanupRun();
  }, 120_000);

  /** An initiative fact on `account` with one supporting page. */
  async function initiativeFact(account: string, title = "NPCC Drones Programme") {
    const claim = await newClaim(approver, { p_claim_type: "initiative", p_subject_account_id: account, p_value: { title } });
    const item = await addItem(approver, `program/${token()}`, "primary");
    await addEvidence(approver, claim, item.item_id, "supports", `${title} trial with the force.`);
    return claim;
  }

  it("links a force to the program, once, with its proof, and audits both accounts", async () => {
    const program = await newAccount(approver, { name: `Chiefs Council ${token()}` });
    const force = await newAccount(approver, { name: `County Constabulary ${token()}` });
    const proof = await initiativeFact(force);

    const id = expectData(
      await approver.rpc("add_program_member", { p_member: force, p_program_account: program, p_claim_id: proof, p_reason: "named in the trial press release" }),
      "add_program_member",
    );
    const again = expectData(await approver.rpc("add_program_member", { p_member: force, p_program_account: program, p_claim_id: proof }), "again");
    expect(again).toBe(id);

    const row = expectData(await approver.from("account_relationship").select("*").eq("id", id).single(), "row");
    expect(row).toMatchObject({ from_account_id: force, to_account_id: program, rel_type: "program_member", evidence_claim_id: proof, since: null, until: null });

    const audit = expectData(
      await approver.from("audit_log").select("entity_id, reason").eq("field", "program_member").in("entity_id", [force, program]),
      "audit",
    );
    expect(audit.map((r) => r.entity_id).sort()).toEqual([force, program].sort());
  });

  it("ends a link with a date and reason; a new link can start after", async () => {
    const program = await newAccount(approver, { name: `Chiefs Council ${token()}` });
    const force = await newAccount(approver, { name: `County Constabulary ${token()}` });
    const proof = await initiativeFact(force);
    const id = expectData(await approver.rpc("add_program_member", { p_member: force, p_program_account: program, p_claim_id: proof }), "add");

    const noReason = await approver.rpc("end_program_member", { p_id: id, p_until: "2026-11-01", p_reason: "" });
    expect(noReason.error?.hint).toBe("reason");
    expect((await approver.rpc("end_program_member", { p_id: id, p_until: "2026-11-01", p_reason: "left the trial" })).error).toBeNull();
    const twice = await approver.rpc("end_program_member", { p_id: id, p_until: "2026-11-02", p_reason: "left the trial" });
    expect(twice.error?.message).toMatch(/already ended/);

    const next = expectData(await approver.rpc("add_program_member", { p_member: force, p_program_account: program, p_claim_id: proof }), "re-add");
    expect(next).not.toBe(id);
  });

  it("refuses a member role, wrong proof, another country and itself", async () => {
    const program = await newAccount(approver, { name: `Chiefs Council ${token()}` });
    const force = await newAccount(approver, { name: `County Constabulary ${token()}` });
    const other = await newAccount(approver, { name: `Other Force ${token()}` });
    const abroad = await newAccount(approver, { name: `Abroad ${token()}`, country: "ZY" });
    const proof = await initiativeFact(force);
    const othersProof = await initiativeFact(other);
    const dock = await newClaim(approver, { p_claim_type: "dock_deployment", p_subject_account_id: force, p_value: { vendor: "DJI" } });

    expect((await member.rpc("add_program_member", { p_member: force, p_program_account: program, p_claim_id: proof })).error?.code).toBe("42501");
    expect((await approver.rpc("add_program_member", { p_member: force, p_program_account: program, p_claim_id: othersProof })).error?.hint).toBe("wrong_proof");
    expect((await approver.rpc("add_program_member", { p_member: force, p_program_account: program, p_claim_id: dock })).error?.hint).toBe("wrong_proof");
    expect((await approver.rpc("add_program_member", { p_member: force, p_program_account: abroad, p_claim_id: proof })).error?.hint).toBe("other_country");
    expect((await approver.rpc("add_program_member", { p_member: force, p_program_account: force, p_claim_id: proof })).error?.message).toMatch(/its own program/);
  });

  it("a fact with no page is not proof", async () => {
    const program = await newAccount(approver, { name: `Chiefs Council ${token()}` });
    const force = await newAccount(approver, { name: `County Constabulary ${token()}` });
    const bare = await newClaim(approver, { p_claim_type: "initiative", p_subject_account_id: force, p_value: { title: "NPCC Drones Programme" } });
    expect((await approver.rpc("add_program_member", { p_member: force, p_program_account: program, p_claim_id: bare })).error?.hint).toBe("no_proof");
  });

  it("anon cannot call either function", async () => {
    const z = "00000000-0000-0000-0000-000000000000";
    expect((await loose(anonClient()).rpc("add_program_member", { p_member: z, p_program_account: z, p_claim_id: z })).error).not.toBeNull();
    expect((await loose(anonClient()).rpc("end_program_member", { p_id: z, p_until: "2026-11-01", p_reason: "anon try" })).error).not.toBeNull();
  });
});
