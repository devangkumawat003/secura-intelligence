import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { addEvidence, addItem, addMention, anonClient, cleanupRun, created, expectData, loose, newClaim, readClaim, runDbTests, serviceClient, signInAs, token, type Db } from "./helpers";

/**
 * P9d (S-local-22, S-local-23d): a Certificate of Waiver is a register record
 * of kind 'waiver' (lifecycle null); v_waiver_list shows the operator unmatched
 * until a person matches the name on the certificate's page; the matched
 * account's Buying signals gain the waiver; 'waiver' is a claim type (a fact
 * with the certificate's words is Proven from a Primary page); the
 * operator_classes rule is live; anon reads nothing.
 */
describe.skipIf(!runDbTests)("P9d waivers", { timeout: 90_000 }, () => {
  let member: Db;
  const svc = serviceClient();

  beforeAll(async () => {
    member = await signInAs("member");
  }, 30_000);

  afterAll(async () => {
    const s = loose(svc);
    if (created.items.size) {
      const { data } = await s.from("register_record").select("id").in("source_item_id", [...created.items]);
      const ids = ((data ?? []) as { id: string }[]).map((r) => r.id);
      if (ids.length) {
        await s.from("audit_log").delete().in("entity_id", ids);
        await s.from("register_record").delete().in("id", ids);
      }
    }
    await cleanupRun();
  }, 120_000);

  it("anon reads nothing from v_waiver_list", async () => {
    const { data, error } = await loose(anonClient()).from("v_waiver_list").select("*").limit(1);
    expect(error !== null || (data ?? []).length === 0).toBe(true);
  });

  it("the operator_classes rule is live", async () => {
    const rule = expectData(await member.from("rule_version").select("params").eq("rule", "operator_classes").is("valid_to", null).single(), "rule");
    expect((rule.params as { include: string[] }).include).toContain("police");
  });

  it("a waiver record: unmatched until the operator's name on the certificate is matched; then a buying signal of the account", async () => {
    const operator = `Anacortes Police Department ${token()}`;
    const page = await addItem(member, `p9d/cow/${token()}`, "primary");
    const fields = {
      reference: "107W-2026-02942",
      noticeType: "Certificate of Waiver",
      title: `Certificate of Waiver 107W-2026-02942: ${operator}`,
      partyName: operator,
      country: "US",
      lifecycle: null,
      publishedOn: "2026-10-20",
      issuedOn: "2026-10-20",
      expiresOn: "2030-10-31",
      waiverSections: ["107.31", "107.39", "107.145"],
      cpvCodes: [],
      supplierNames: [],
      dockWords: [],
    };
    const id = expectData(await member.rpc("record_register_item", { p_source_item_id: page.item_id, p_feed_id: null as unknown as string, p_kind: "waiver", p_register: "faa_part107", p_fields: fields }), "record_register_item");
    const before = expectData(await member.from("v_waiver_list").select("operator_name, account_id, issued_on, expires_on, waiver_sections").eq("id", id).single(), "before");
    expect(before).toEqual({ operator_name: operator, account_id: null, issued_on: "2026-10-20", expires_on: "2030-10-31", waiver_sections: ["107.31", "107.39", "107.145"] });

    const mention = await addMention(page.item_id, operator);
    const accountId = expectData(await member.rpc("create_account", { p_kind: "agency", p_canonical_name: operator, p_country_code: "US", p_mention_id: mention }), "create_account");
    created.accounts.add(accountId);
    expect(expectData(await member.from("v_waiver_list").select("account_id").eq("id", id).single(), "after").account_id).toBe(accountId);
    const signals = expectData(await member.from("v_account_timeline_live").select("kind, origin, status").eq("account_id", accountId).eq("kind", "waiver_record"), "timeline");
    expect(signals).toEqual([{ kind: "waiver_record", origin: "integration", status: "active" }]);

    // "Add as fact": a waiver fact with the certificate's words on a Primary page is Proven, and is a fact signal.
    const claim = await newClaim(member, { p_claim_type: "waiver", p_subject_account_id: accountId, p_value: { authority: "FAA", reference: "107W-2026-02942", sections: ["107.31"], typeTags: ["bvlos"] } });
    await addEvidence(member, claim, page.item_id, "supports", "Waiver Number: 107W-2026-02942");
    expect((await readClaim(member, claim)).confidence).toBe("verified");
    const fact = expectData(await member.from("v_account_timeline_live").select("origin, status").eq("account_id", accountId).eq("kind", "waiver"), "fact");
    expect(fact).toEqual([{ origin: "fact", status: "verified" }]);
  });
});
