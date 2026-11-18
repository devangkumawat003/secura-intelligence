import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { crmNameKey, DEFAULT_CRM_MATCH_PARAMS } from "@/modules/crm";
import { jobCheckDate } from "@/modules/people";
import {
  addEvidence,
  anonClient,
  cleanupRun,
  created,
  expectData,
  fakeHash,
  loose,
  newAccount,
  newClaim,
  newPerson,
  readClaim,
  runDbTests,
  serviceClient,
  signInAs,
  testUrl,
  token,
  type Db,
} from "./helpers";

/**
 * S-local-61: verify_employment dates a job check by the fact's newest supporting page
 * (never today), refuses an undated fact or one about someone else, needs a person's note
 * without a fact, never moves backwards; a contact set to Champion / Decision maker gets
 * its job checked from its proof fact (trigger). crm_name_key agrees with crmNameKey.
 */
describe.skipIf(!runDbTests)("S-local-61 job checks and CRM name key", { timeout: 120_000 }, () => {
  let member: Db;
  const svc = serviceClient();

  beforeAll(async () => {
    member = await signInAs("member");
  }, 30_000);

  afterAll(async () => {
    await cleanupRun();
  }, 120_000);

  async function page(publishDate?: string): Promise<string> {
    const path = `s61/${token()}`;
    const rows = expectData(
      await member.rpc("add_source_item", { p_url: testUrl(path), p_normalized_url: testUrl(path), p_content_hash: fakeHash(path), p_tier: "primary", p_publish_date: publishDate }),
      "add_source_item",
    );
    const row = rows[0];
    if (!row) throw new Error("add_source_item: no row");
    created.items.add(row.item_id);
    return row.item_id;
  }

  async function setup(publishDate?: string) {
    const agency = await newAccount(member);
    const person = await newPerson(member);
    const job = expectData(await member.rpc("add_employment", { p_person_id: person, p_account_id: agency, p_title: "Inspector" }), "add_employment");
    const fact = await newClaim(member, { p_claim_type: "person_role", p_subject_account_id: agency, p_subject_person_id: person, p_value: { roleTitle: "Drone lead", proofType: "quoted" } });
    await addEvidence(member, fact, await page(publishDate), "supports", "Inspector X leads the drone unit.");
    expect((await readClaim(member, fact)).confidence).toBe("verified");
    return { agency, person, job, fact };
  }
  const lastVerified = async (job: string) =>
    expectData(await svc.from("employment").select("last_verified_at, verified_by_claim_id").eq("id", job).single(), "employment");

  it("anon cannot call it", async () => {
    expect((await loose(anonClient()).rpc("verify_employment", { p_employment_id: crypto.randomUUID(), p_reason: "x" })).error).not.toBeNull();
  });

  it("from a fact: the page date, linked to the fact, matching the TS rule", async () => {
    const { job, fact } = await setup("2026-07-24");
    expect((await member.rpc("verify_employment", { p_employment_id: job, p_claim_id: fact })).error).toBeNull();
    const row = await lastVerified(job);
    expect(row.verified_by_claim_id).toBe(fact);
    expect(new Date(row.last_verified_at ?? "").toISOString()).toBe(jobCheckDate({ pageDate: "2026-07-24", current: null, now: new Date() }));
  });

  it("never moves backwards", async () => {
    const { agency, person, job, fact } = await setup("2026-07-24");
    expect((await member.rpc("verify_employment", { p_employment_id: job, p_claim_id: fact })).error).toBeNull();
    const older = await newClaim(member, { p_claim_type: "person_role", p_subject_account_id: agency, p_subject_person_id: person, p_value: { roleTitle: "Drone lead", proofType: "quoted" } });
    await addEvidence(member, older, await page("2024-01-10"), "supports", "Inspector X leads the drone unit.");
    expect((await member.rpc("verify_employment", { p_employment_id: job, p_claim_id: older })).error).toBeNull();
    expect((await lastVerified(job)).last_verified_at?.slice(0, 10)).toBe("2026-07-24");
  });

  it("refuses an undated fact", async () => {
    const { job, fact } = await setup(undefined);
    const { error } = await member.rpc("verify_employment", { p_employment_id: job, p_claim_id: fact });
    expect(error?.message).toMatch(/no date/);
  });

  it("refuses a fact about someone else", async () => {
    const a = await setup("2026-07-24");
    const b = await setup("2026-07-24");
    const { error } = await member.rpc("verify_employment", { p_employment_id: a.job, p_claim_id: b.fact });
    expect(error?.message).toMatch(/not about this person/);
  });

  it("without a fact a person must say where they checked; with a note it is today", async () => {
    const { job } = await setup("2026-07-24");
    expect((await member.rpc("verify_employment", { p_employment_id: job })).error?.message).toMatch(/where you checked/);
    expect((await member.rpc("verify_employment", { p_employment_id: job, p_reason: "agency website, staff page" })).error).toBeNull();
    expect((await lastVerified(job)).last_verified_at?.slice(0, 10)).toBe(new Date().toISOString().slice(0, 10));
    const audit = expectData(await svc.from("audit_log").select("reason").eq("entity_id", job).eq("field", "last_verified_at"), "audit");
    expect(audit.map((a) => a.reason)).toContain("agency website, staff page");
  });

  it("setting Champion checks the job from the proof fact (trigger)", async () => {
    const { agency, person, job, fact } = await setup("2026-05-06");
    expectData(await member.rpc("add_contact", { p_person_id: person, p_account_id: agency, p_status: "champion" }), "add_contact");
    const row = await lastVerified(job);
    expect(row.last_verified_at?.slice(0, 10)).toBe("2026-05-06");
    expect(row.verified_by_claim_id).toBe(fact);
  });

  it("crm_name_key agrees with crmNameKey (parity)", async () => {
    const names = ["PZ Westkust", "Police zone Westkust (5461)", "Police of Cyprus", "MOI Qatar", "Préfecture de Police", "HVZ Zuid-West Limburg", "Αστυνομία Κύπρου", "  (12) - of "];
    for (const n of names) {
      const res = await member.rpc("crm_name_key", { p_name: n, p_params: DEFAULT_CRM_MATCH_PARAMS });
      expect(res.error, n).toBeNull();
      expect(res.data ?? null, n).toBe(crmNameKey(n));
    }
  });
});
