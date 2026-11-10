import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { addItem, cleanupRun, created, expectData, loose, newAccount, runDbTests, serviceClient, signInAs, token, type Db } from "./helpers";

/**
 * "Politiet" is the police of Norway and of Denmark (owner, 1 Nov 2026):
 * add_mention v4 never links an AI-read name with no country by its spelling
 * alone, and a name block made in one country does not catch the same
 * spelling in another (20261101150000, 20261101160000).
 */
describe.skipIf(!runDbTests)("Country-scoped names and blocks", { timeout: 60_000 }, () => {
  let member: Db;
  const svc = serviceClient();
  const blocks = new Set<string>();

  beforeAll(async () => {
    member = await signInAs("member");
  }, 30_000);
  afterAll(async () => {
    const db = loose(svc);
    if (blocks.size > 0) {
      await db.from("audit_log").delete().in("entity_id", [...blocks]);
      await db.from("mention").update({ blocked_by_id: null }).in("blocked_by_id", [...blocks]);
      await db.from("block_hit").delete().in("block_id", [...blocks]);
      await db.from("block_list").delete().in("id", [...blocks]);
    }
    await cleanupRun();
  }, 120_000);

  async function mention(name: string, context: Record<string, string>) {
    const page = await addItem(member, `country/${token()}`, "strong");
    const rows = expectData(await svc.rpc("add_mention", { p_entity_kind: "account", p_raw_text: name, p_source_item_id: page.item_id, p_context: context }), "add_mention");
    const row = rows[0];
    if (!row) throw new Error("add_mention: no row");
    created.mentions.add(row.mention_id);
    return row;
  }

  it("an AI name without a country waits; with the account's country it links; a person's mark still links", async () => {
    const name = `Politietest ${token()}`;
    const account = await newAccount(member, { name, country: "NO" });
    expect((await mention(name, { source: "ai" })).resolution).not.toBe("auto_linked");
    const withCountry = await mention(name, { source: "ai", country: "NO" });
    expect([withCountry.resolution, withCountry.resolved_id]).toEqual(["auto_linked", account]);
    expect((await mention(name, { source: "ai", country: "DK" })).resolution).not.toBe("auto_linked");
    expect((await mention(name, {})).resolution).toBe("auto_linked");
  });

  it("a name block in one country does not catch the same spelling in another", async () => {
    const name = `Blockpoliti ${token()}`;
    const id = expectData(
      await member.rpc("block_thing", { p_target_kind: "name_spelling", p_strength: "never", p_reason: "not_relevant", p_entity_kind: "account", p_text: name, p_country: "DK" }),
      "block",
    );
    blocks.add(id);
    expect((await mention(name, { source: "ai", country: "DK" })).resolution).toBe("dismissed");
    expect((await mention(name, { source: "ai", country: "NO" })).resolution).not.toBe("dismissed");
    expect((await mention(name, {})).resolution).toBe("dismissed");
  });

  it("an account block takes the account's country", async () => {
    const name = `Accountpoliti ${token()}`;
    const account = await newAccount(member, { name, country: "DK" });
    const id = expectData(await member.rpc("block_thing", { p_target_kind: "account", p_strength: "never", p_reason: "not_relevant", p_account_id: account }), "block");
    blocks.add(id);
    const row = expectData(await member.from("block_list").select("country_code").eq("id", id).single(), "row");
    expect(row.country_code).toBe("DK");
    expect((await mention(name, { source: "ai", country: "NO" })).resolution).not.toBe("dismissed");
  });
});
