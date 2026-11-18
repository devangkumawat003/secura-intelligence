import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { addItem, addMention, anonClient, cleanupRun, created, expectData, loose, newPerson, runDbTests, serviceClient, signInAs, token, type Db } from "./helpers";

/**
 * S-local-58: the partner table (RLS read for signed-in users, no direct writes), add_partner (accounts.write,
 * idempotent per account, a missing source filled in, agencies refused, a CRM row must be linked first),
 * update_partner (audited), event_presence role 'organiser', v_event_partners (presence and people) and the
 * partners count on v_event_reach; anon reads and calls nothing.
 */
const mine = { partners: new Set<string>(), series: new Set<string>(), editions: new Set<string>(), presence: new Set<string>(), crm: new Set<string>(), appearances: new Set<string>(), jobs: new Set<string>() };

describe.skipIf(!runDbTests)("S-local-58 partners", { timeout: 90_000 }, () => {
  let member: Db;
  const svc = serviceClient();

  beforeAll(async () => {
    member = await signInAs("member");
  }, 30_000);

  afterAll(async () => {
    const s = loose(svc);
    const ids = [...mine.partners, ...mine.presence, ...mine.series, ...mine.editions, ...mine.crm];
    if (ids.length) await s.from("audit_log").delete().in("entity_id", ids);
    if (mine.partners.size) await s.from("partner").delete().in("id", [...mine.partners]);
    if (mine.editions.size) {
      await s.from("event_presence").delete().in("edition_id", [...mine.editions]);
      await s.from("event_appearance").delete().in("edition_id", [...mine.editions]);
      await s.from("event_edition").delete().in("id", [...mine.editions]);
    }
    if (mine.series.size) await s.from("event_series").delete().in("id", [...mine.series]);
    if (mine.jobs.size) await s.from("employment").delete().in("id", [...mine.jobs]);
    if (mine.crm.size) await s.from("crm_link").delete().in("id", [...mine.crm]);
    await cleanupRun();
  }, 120_000);

  // One saved page for every account and presence: each extra test page makes cleanup scan audit_log again.
  let shared: string | null = null;
  async function page() {
    shared ??= (await addItem(member, `s58/partners/${token()}`, "primary")).item_id;
    return shared;
  }
  async function newAccount(db: Db, opts: { kind: string }): Promise<string> {
    const name = `Partner ${token()}`;
    const id = expectData(await db.rpc("create_account", { p_kind: opts.kind, p_canonical_name: name, p_country_code: "ZZ", p_mention_id: await addMention(await page(), name) }), "create_account");
    created.accounts.add(id);
    return id;
  }

  it("anon reads nothing and cannot call the RPCs", async () => {
    const anon = loose(anonClient());
    for (const rel of ["partner", "v_event_partners", "v_event_reach"]) {
      const { data, error } = await anon.from(rel).select("*").limit(1);
      expect(error !== null || (data ?? []).length === 0).toBe(true);
    }
    expect((await anon.rpc("add_partner", { p_account_id: crypto.randomUUID(), p_partner_type: "reseller" })).error).not.toBeNull();
    expect((await anon.rpc("update_partner", { p_partner_id: crypto.randomUUID(), p_region: "Europe" })).error).not.toBeNull();
  });

  it("a signed-in user cannot write the table directly", async () => {
    const acc = await newAccount(member, { kind: "vendor" });
    const { error } = await loose(member).from("partner").insert({ account_id: acc, partner_type: "reseller", website_item_id: await page() });
    expect(error).not.toBeNull();
  });

  it("add_partner: website source, idempotent, audited; agencies and sourceless rows refused", async () => {
    const acc = await newAccount(member, { kind: "si" });
    const item = await page();
    const id = expectData(await member.rpc("add_partner", { p_account_id: acc, p_partner_type: "integrator", p_region: "Europe", p_website_item_id: item }), "add_partner");
    mine.partners.add(id);
    expect(expectData(await member.rpc("add_partner", { p_account_id: acc, p_partner_type: "reseller", p_website_item_id: item }), "again")).toBe(id);
    const row = expectData(await member.from("partner").select("partner_type, region, website_item_id, crm_link_id").eq("id", id).single(), "row");
    expect(row).toEqual({ partner_type: "integrator", region: "Europe", website_item_id: item, crm_link_id: null });
    const audit = expectData(await svc.from("audit_log").select("field").eq("entity_table", "partner").eq("entity_id", id), "audit");
    expect(audit.length).toBe(1);

    const agency = await newAccount(member, { kind: "agency" });
    const refused = await member.rpc("add_partner", { p_account_id: agency, p_partner_type: "reseller", p_website_item_id: item });
    expect(refused.error?.message).toMatch(/not an agency/);
    const other = await newAccount(member, { kind: "vendor" });
    expect((await member.rpc("add_partner", { p_account_id: other, p_partner_type: "reseller" })).error?.message).toMatch(/partners page or a CRM record/);
    expect((await member.rpc("add_partner", { p_account_id: other, p_partner_type: "partnerish", p_website_item_id: item })).error).not.toBeNull();
  });

  it("a CRM row must be linked to the account first; then add_partner fills the missing source", async () => {
    const acc = await newAccount(member, { kind: "vendor" });
    const id = expectData(await member.rpc("add_partner", { p_account_id: acc, p_partner_type: "technology", p_website_item_id: await page() }), "add");
    mine.partners.add(id);
    const link = expectData(
      await svc.from("crm_link").insert({ crm_system: "argus", kind: "partner", crm_id: `s58-${token()}`, crm_name: "Test partner", crm_status: "live" }).select("id").single(),
      "crm_link",
    );
    mine.crm.add(link.id);
    const unlinked = await member.rpc("add_partner", { p_account_id: acc, p_partner_type: "technology", p_crm_link_id: link.id });
    expect(unlinked.error?.message).toMatch(/link the CRM record/);
    expect((await member.rpc("confirm_crm_link", { p_link_id: link.id, p_account_id: acc })).error).toBeNull();
    expect(expectData(await member.rpc("add_partner", { p_account_id: acc, p_partner_type: "technology", p_crm_link_id: link.id }), "link")).toBe(id);
    expect(expectData(await member.from("partner").select("crm_link_id").eq("id", id).single(), "row").crm_link_id).toBe(link.id);
  });

  it("update_partner changes type, region and notes, audited; empty clears", async () => {
    const acc = await newAccount(member, { kind: "other" });
    const id = expectData(await member.rpc("add_partner", { p_account_id: acc, p_partner_type: "other", p_region: "Africa", p_website_item_id: await page() }), "add");
    mine.partners.add(id);
    expect((await member.rpc("update_partner", { p_partner_id: id, p_partner_type: "distributor", p_notes: "Joint booth" })).error).toBeNull();
    expect((await member.rpc("update_partner", { p_partner_id: id, p_region: "" })).error).toBeNull();
    const row = expectData(await member.from("partner").select("partner_type, region, notes").eq("id", id).single(), "row");
    expect(row).toEqual({ partner_type: "distributor", region: null, notes: "Joint booth" });
    const fields = expectData(await svc.from("audit_log").select("field").eq("entity_id", id), "audit").map((a) => a.field).sort();
    expect(fields).toEqual(["notes", "partner_type", "region", null].sort());
  });

  it("organiser presence and a partner's speaker show on v_event_partners and v_event_reach", async () => {
    const seriesId = expectData(await member.rpc("create_event_series", { p_name: `Partner Expo ${token()}`, p_usual_month: 6 }), "series");
    mine.series.add(seriesId);
    const ed = expectData(await member.rpc("create_edition", { p_series_id: seriesId, p_edition_label: "2099", p_year: 2099 }), "edition");
    mine.editions.add(ed);
    const acc = await newAccount(member, { kind: "vendor" });
    const item = await page();
    mine.partners.add(expectData(await member.rpc("add_partner", { p_account_id: acc, p_partner_type: "technology", p_website_item_id: item }), "partner"));
    mine.presence.add(expectData(await member.rpc("add_event_presence", { p_account_id: acc, p_edition_id: ed, p_role: "organiser", p_source_item_id: item, p_words: "Organised by the partner" }), "presence"));
    const bad = await member.rpc("add_event_presence", { p_account_id: acc, p_edition_id: ed, p_role: "host", p_source_item_id: item, p_words: "x" });
    expect(bad.error).not.toBeNull();

    const person = await newPerson(member);
    mine.jobs.add(expectData(await member.rpc("add_employment", { p_person_id: person, p_account_id: acc, p_title: "Partner manager" }), "job"));
    mine.appearances.add(expectData(await member.rpc("add_appearance", { p_person_id: person, p_edition_id: ed, p_role: "speaker" }), "appearance"));

    const rows = expectData(await member.from("v_event_partners").select("via, role, person_id, account_id").eq("edition_id", ed), "v_event_partners");
    expect(rows.map((r) => `${r.via}:${r.role}`).sort()).toEqual(["person:speaker", "presence:organiser"]);
    expect(rows.every((r) => r.account_id === acc)).toBe(true);
    const reach = expectData(await member.from("v_event_reach").select("partners").eq("series_id", seriesId).single(), "reach");
    expect(reach.partners).toBe(1);
  });
});
