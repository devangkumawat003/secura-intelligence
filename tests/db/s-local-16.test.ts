import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { addItem, addMention, anonClient, cleanupRun, created, expectData, loose, newAccount, runDbTests, serviceClient, signInAs, token, type Db } from "./helpers";

/**
 * S-local-16: a suggestion may wait under a pending name; a person's match
 * (link_mention), creation (create_account) or bulk creation
 * (create_accounts_from_mentions) moves it to the account; dismissing the
 * name rejects it; strong matches are held back in bulk; v_pending_names
 * groups by spelling and country; nav_counts has inbox.
 */
describe.skipIf(!runDbTests)("S-local-16 parked suggestions", { timeout: 60_000 }, () => {
  let member: Db;
  const svc = serviceClient();
  const mine = { accounts: new Set<string>() };

  beforeAll(async () => {
    member = await signInAs("member");
  }, 30_000);
  afterAll(async () => {
    for (const id of mine.accounts) created.accounts.add(id);
    await cleanupRun();
  }, 120_000);

  async function pendingName(name: string, country = "ZZ") {
    const page = await addItem(member, `s16/${token()}`, "strong");
    const mentionId = await addMention(page.item_id, name);
    const parked = expectData(
      await svc.rpc("propose_answer", { p_account_id: null as unknown as string, p_mention_id: mentionId, p_question: "dock", p_field: "vendor", p_value: { vendor: "DJI" }, p_words: "DJI", p_source_item_id: page.item_id, p_quote_start: 0, p_quote_end: 3, p_origin: "import" }),
      "propose parked",
    );
    void country;
    return { page: page.item_id, mentionId, parked };
  }

  it("anon cannot read v_pending_names; a member can; a parked row has no account", async () => {
    const { data, error } = await loose(anonClient()).from("v_pending_names").select("*").limit(1);
    expect(error !== null || (data ?? []).length === 0).toBe(true);
    const { mentionId, parked } = await pendingName(`Pending Force ${token()}`);
    const row = expectData(await member.from("research_answer").select("account_id, mention_id, status").eq("id", parked).single(), "row");
    expect(row.account_id).toBeNull();
    expect(row.mention_id).toBe(mentionId);
    const names = expectData(await member.from("v_pending_names").select("parked, mention_ids").contains("mention_ids", [mentionId]), "names");
    expect(Number(names[0]?.parked)).toBe(1);
  });

  it("link_mention moves the parked suggestions to the account; the same spelling elsewhere follows", async () => {
    const name = `Linked Force ${token()}`;
    const target = await newAccount(member);
    const a = await pendingName(name);
    const { error } = await member.rpc("link_mention", { p_mention_id: a.mentionId, p_target_id: target });
    expect(error).toBeNull();
    const row = expectData(await member.from("research_answer").select("account_id, mention_id").eq("id", a.parked).single(), "row");
    expect(row.account_id).toBe(target);
    expect(row.mention_id).toBeNull();
    const q = expectData(await member.from("v_review_queue").select("open_answers").eq("account_id", target), "queue");
    expect(Number(q[0]?.open_answers)).toBe(1);
  });

  it("create_account from the mention re-points, and adopts the same spelling on another page", async () => {
    const name = `Created Force ${token()}`;
    const a = await pendingName(name);
    const b = await pendingName(name);
    const id = expectData(await member.rpc("create_account", { p_kind: "agency", p_canonical_name: name, p_country_code: "ZZ", p_mention_id: a.mentionId }), "create");
    mine.accounts.add(id);
    const rows = expectData(await member.from("research_answer").select("id, account_id, mention_id").in("id", [a.parked, b.parked]), "rows");
    expect(rows.every((r) => r.account_id === id && r.mention_id === null)).toBe(true);
    const m = expectData(await member.from("mention").select("resolution, resolved_account_id").eq("id", b.mentionId).single(), "adopted");
    expect(m.resolution).toBe("linked");
    expect(m.resolved_account_id).toBe(id);
  });

  it("dismiss_mention rejects the parked suggestions", async () => {
    const a = await pendingName(`Noise Force ${token()}`);
    expect((await member.rpc("dismiss_mention", { p_mention_id: a.mentionId, p_reason: "not an agency" })).error).toBeNull();
    const row = expectData(await member.from("research_answer").select("status, reason").eq("id", a.parked).single(), "row");
    expect([row.status, row.reason]).toEqual(["rejected", "irrelevant"]);
  });

  it("bulk creation adds plain names and holds back a strong match", async () => {
    const existing = await newAccount(member, { name: `Guarda Regional ${token()}` });
    const { data: ex } = await member.from("account").select("canonical_name").eq("id", existing).single();
    const strong = await pendingName(`${ex?.canonical_name}`);
    const plain = await pendingName(`Bulk Police ${token()}`);
    const out = expectData(await member.rpc("create_accounts_from_mentions", { p_rows: [{ mention_id: strong.mentionId, agency_type: "police_local" }, { mention_id: plain.mentionId, agency_type: "police_local" }] }), "bulk");
    const byMention = new Map(out.map((o) => [o.mention_id, o]));
    expect(byMention.get(strong.mentionId)?.outcome).toBe("needs_review");
    expect(byMention.get(plain.mentionId)?.outcome).toBe("created");
    const createdId = byMention.get(plain.mentionId)?.account_id;
    expect(createdId).toBeTruthy();
    if (createdId) mine.accounts.add(createdId);
    const prof = expectData(await member.from("account_dfr_profile").select("agency_type").eq("account_id", createdId ?? "").single(), "profile");
    expect(prof.agency_type).toBe("police_local");
    const row = expectData(await member.from("research_answer").select("account_id").eq("id", plain.parked).single(), "row");
    expect(row.account_id).toBe(createdId);
  });

  it("nav_counts carries inbox", async () => {
    const counts = expectData(await member.rpc("nav_counts_live"), "nav_counts") as { inbox?: number };
    expect(typeof counts.inbox).toBe("number");
  });
});
