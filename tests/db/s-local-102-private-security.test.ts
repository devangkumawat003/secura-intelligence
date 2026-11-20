import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { addItem, addMention, cleanupRun, created, expectData, newAccount, newClaim, runDbTests, serviceClient, signInAs, token, type Db } from "./helpers";

/**
 * S-local-102 (owner decision 27, 19 Nov 2026): private security firms are accounts too.
 * - set_dfr_profile: a company (kind enterprise) takes a private security type; an agency never does; a company never
 *   takes a public-safety type; a partner kind (si) takes none.
 * - create_accounts_from_mentions: a private security type with no kind given makes a company account with its profile.
 * - claim type company_revenue is accepted; disqualify_account works on a company.
 * - rule_version 'universe' v1 is live with the EUR 10M floor.
 */
describe.skipIf(!runDbTests)("S-local-102 private security accounts", { timeout: 120_000 }, () => {
  let member: Db;
  let approver: Db;
  const svc = serviceClient();

  beforeAll(async () => {
    [member, approver] = await Promise.all([signInAs("member"), signInAs("approver")]);
  }, 30_000);
  afterAll(async () => {
    await cleanupRun();
  }, 120_000);

  it("a company takes a private security type, an agency does not", async () => {
    const company = await newAccount(member, { name: `ZZ Security ${token()}`, kind: "enterprise" });
    expect((await member.rpc("set_dfr_profile", { p_account_id: company, p_agency_type: "security_guarding" })).error).toBeNull();
    const profile = expectData(await svc.from("account_dfr_profile").select("agency_type").eq("account_id", company).single(), "profile");
    expect(profile.agency_type).toBe("security_guarding");

    const wrongForCompany = await member.rpc("set_dfr_profile", { p_account_id: company, p_agency_type: "police_local" });
    expect(wrongForCompany.error?.message).toContain("private security type");

    const agency = await newAccount(member);
    const wrongForAgency = await member.rpc("set_dfr_profile", { p_account_id: agency, p_agency_type: "security_guarding" });
    expect(wrongForAgency.error?.message).toContain("only for a company account");

    const partner = await newAccount(member, { name: `ZZ Integrator ${token()}`, kind: "si" });
    const forPartner = await member.rpc("set_dfr_profile", { p_account_id: partner, p_agency_type: "security_integrator" });
    expect(forPartner.error?.message).toContain("only for agencies, parent bodies and private security companies");
  });

  it("a private security type with no kind makes a company account", async () => {
    const item = await addItem(member, `s102/${token()}`, "strong");
    const mention = await addMention(item.item_id, `ZZ Guarding ${token()}`);
    const rows = expectData(
      await member.rpc("create_accounts_from_mentions", { p_rows: [{ mention_id: mention, agency_type: "drone_security_operator" }] }),
      "create_accounts_from_mentions",
    );
    expect(rows[0]).toMatchObject({ outcome: "created" });
    const id = rows[0]?.account_id ?? "";
    created.accounts.add(id);
    const acc = expectData(await svc.from("account").select("kind, account_dfr_profile(agency_type)").eq("id", id).single(), "account");
    expect(acc.kind).toBe("enterprise");
    expect(acc.account_dfr_profile).toMatchObject({ agency_type: "drone_security_operator" });
  });

  it("company_revenue is a claim type; disqualify works on a company", async () => {
    const company = await newAccount(member, { name: `ZZ Monitoring ${token()}`, kind: "enterprise" });
    expect((await member.rpc("set_dfr_profile", { p_account_id: company, p_agency_type: "security_monitoring" })).error).toBeNull();
    const claim = await newClaim(member, {
      p_claim_type: "company_revenue",
      p_subject_account_id: company,
      p_value: { amount: 25590035, currency: "EUR", fiscal_year: 2024, scope: "company" },
    });
    expect(claim).toBeTruthy();
    const lead = await approver.rpc("disqualify_account", { p_account_id: company, p_reason: "other", p_note: "Test" });
    expect(lead.error).toBeNull();
  });

  it("the universe rule is live", async () => {
    const rv = expectData(await svc.from("rule_version").select("params").eq("rule", "universe").is("valid_to", null).single(), "universe");
    expect(rv.params).toMatchObject({ privateSecurityRevenueFloorEur: 10000000, floorExemptTypes: ["drone_security_operator"] });
  });
});
