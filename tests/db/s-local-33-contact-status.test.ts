import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { addEvidence, addItem, anonClient, cleanupRun, expectData, loose, newAccount, newClaim, newPerson, readClaim, runDbTests, serviceClient, signInAs, token, userIdOf, type Db } from "./helpers";

/**
 * S-local-33 (rule 9.6): contact status on `champion`. add_contact creates a
 * contact without a proof fact for Decision maker / Drone advocate / Not
 * relevant; Champion needs a Verified proof-of-involvement fact for the person
 * at that account (trigger, hint no_verified_proof). set_contact_status is
 * audited and records who set it; origin ai only with a matching
 * research_answer. v_contact_list shows one row per person at an account; anon
 * reads nothing and cannot call the RPCs.
 */

describe.skipIf(!runDbTests)("S-local-33 contact status", { timeout: 90_000 }, () => {
  let member: Db;
  let memberId: string;

  beforeAll(async () => {
    member = await signInAs("member");
    memberId = await userIdOf("member");
  }, 30_000);

  afterAll(async () => {
    await cleanupRun();
  }, 120_000);

  async function personAt(agency: string) {
    const person = await newPerson(member);
    expectData(await member.rpc("add_employment", { p_person_id: person, p_account_id: agency, p_title: "Inspector" }), "add_employment");
    return person;
  }

  async function proof(agency: string, person: string) {
    const role = await newClaim(member, { p_claim_type: "person_role", p_subject_account_id: agency, p_subject_person_id: person, p_value: { roleTitle: "Drone lead", proofType: "quoted" } });
    const page = await addItem(member, `s33/role/${token()}`, "primary");
    await addEvidence(member, role, page.item_id, "supports", "Inspector X leads the drone unit.");
    expect((await readClaim(member, role)).confidence).toBe("verified");
    return role;
  }

  it("anon cannot read v_contact_list or call the RPCs", async () => {
    const anon = loose(anonClient());
    const { data } = await anon.from("v_contact_list").select("*").limit(1);
    expect(data ?? []).toEqual([]);
    const zero = "00000000-0000-0000-0000-000000000000";
    expect((await anon.rpc("add_contact", { p_person_id: zero, p_account_id: zero, p_status: "decision_maker" })).error).not.toBeNull();
    expect((await anon.rpc("set_contact_status", { p_champion_id: zero, p_status: "champion" })).error).not.toBeNull();
  });

  it("a Decision maker needs no proof fact; the row shows in v_contact_list with who set it", async () => {
    const agency = await newAccount(member);
    const person = await personAt(agency);
    const before = expectData(await member.from("v_contact_list").select("contact_status, champion_id, email_state").eq("person_id", person).eq("account_id", agency).single(), "before");
    expect(before).toEqual({ contact_status: null, champion_id: null, email_state: "not_found" });

    const id = expectData(await member.rpc("add_contact", { p_person_id: person, p_account_id: agency, p_status: "decision_maker", p_reason: "signs the budget" }), "add_contact");
    const row = expectData(await member.from("v_contact_list").select("contact_status, contact_status_origin, contact_status_set_by, champion_id").eq("person_id", person).single(), "after");
    expect(row).toEqual({ contact_status: "decision_maker", contact_status_origin: "manual", contact_status_set_by: memberId, champion_id: id });

    const audit = expectData(await serviceClient().from("audit_log").select("field, new_value, reason, actor_user_id").eq("entity_id", id).eq("field", "contact_status"), "audit");
    expect(audit).toEqual([{ field: "contact_status", new_value: "decision_maker", reason: "signs the budget", actor_user_id: memberId }]);

    // A second add_contact updates the same row.
    expect(expectData(await member.rpc("add_contact", { p_person_id: person, p_account_id: agency, p_status: "not_relevant" }), "again")).toBe(id);
  });

  it("Champion needs a Verified proof fact for the person at that account", async () => {
    const agency = await newAccount(member);
    const person = await personAt(agency);
    const refused = await member.rpc("add_contact", { p_person_id: person, p_account_id: agency, p_status: "champion" });
    expect(refused.error?.hint).toBe("no_verified_proof");

    // A proof at another account does not count.
    const other = await newAccount(member);
    await proof(other, person);
    expect((await member.rpc("add_contact", { p_person_id: person, p_account_id: agency, p_status: "champion" })).error?.hint).toBe("no_verified_proof");

    const role = await proof(agency, person);
    const id = expectData(await member.rpc("add_contact", { p_person_id: person, p_account_id: agency, p_status: "champion" }), "champion");
    const ch = expectData(await serviceClient().from("champion").select("contact_status, evidence_claim_id").eq("id", id).single(), "row");
    expect(ch).toEqual({ contact_status: "champion", evidence_claim_id: role });
  });

  it("set_contact_status from Drone advocate to Champion is checked too", async () => {
    const agency = await newAccount(member);
    const person = await personAt(agency);
    const id = expectData(await member.rpc("add_contact", { p_person_id: person, p_account_id: agency, p_status: "drone_advocate" }), "add_contact");
    expect((await member.rpc("set_contact_status", { p_champion_id: id, p_status: "champion" })).error?.hint).toBe("no_verified_proof");
    expect((await member.rpc("set_contact_status", { p_champion_id: id, p_status: "bogus" })).error?.code).toBe("22023");
  });

  it("an AI answer must be about this contact", async () => {
    const agency = await newAccount(member);
    const person = await personAt(agency);
    const id = expectData(await member.rpc("add_contact", { p_person_id: person, p_account_id: agency, p_status: "drone_advocate" }), "add_contact");
    const unrelated = expectData(await serviceClient().from("research_answer").select("id").neq("field", "contact_status").limit(1).single(), "answer");
    const res = await member.rpc("set_contact_status", { p_champion_id: id, p_status: "decision_maker", p_research_answer_id: unrelated.id });
    expect(res.error?.hint).toBe("answer_mismatch");
  });
});
