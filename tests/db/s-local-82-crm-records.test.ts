import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { decideSourceTier } from "@/modules/evidence";
import { anonClient, cleanupRun, created, expectData, fakeHash, loose, newAccount, runDbTests, serviceClient, signInAs, token, type Db } from "./helpers";

/**
 * S-local-82 + S-local-85 (owner decisions 19 Nov 2026): FlytForce calls and notes are sources, and one record is
 * enough to make a fact Verified (Primary).
 * - save_crm_record (service role only): Primary, never the agency's own page (is_primary_publisher false), unsigned, at secura://crm-call|crm-note/<id>, the
 *   meeting day as publish date, a crm_record_item row with the account hint; idempotent on (address, hash); an
 *   edited record is a new version of the same origin; an unlinked company or an email type is refused.
 * - add_source_item: a CRM call is Primary whatever tier is asked (Strong, Weak, Primary + own page); a wrong address is
 *   refused; source_tier_decision agrees (the TS twin decideSourceTier).
 * - correct_crm_record_tiers: anon refused, a member may not write, the write needs a reason, nothing left to re-tier.
 * - anon is refused everywhere; a member cannot call save_crm_record; the reader's queue lists the new kinds.
 */
describe.skipIf(!runDbTests)("S-local-82/85 FlytForce calls and notes", { timeout: 180_000 }, () => {
  let member: Db;
  let approver: Db;
  const svc = serviceClient();
  let accountId = "";
  let otherAccountId = "";
  const companyId = `test-co-${token()}`;
  const recordIds: string[] = [];

  beforeAll(async () => {
    [member, approver] = await Promise.all([signInAs("member"), signInAs("approver")]);
    accountId = await newAccount(member);
    otherAccountId = await newAccount(member);
    const link = await loose(svc)
      .from("crm_link")
      .insert({ crm_system: "flytforce", kind: "prospect", crm_id: companyId, crm_name: `Test zone ${token()}`, crm_status: "other", account_id: accountId });
    expect(link.error).toBeNull();
  }, 60_000);

  afterAll(async () => {
    const items = expectData(await svc.from("crm_record_item").select("source_item_id").in("crm_record_id", recordIds.length ? recordIds : ["none"]), "items");
    for (const i of items) created.items.add(i.source_item_id);
    await svc.from("crm_record_item").delete().in("crm_record_id", recordIds.length ? recordIds : ["none"]);
    await cleanupRun();
  }, 180_000);

  const save = (db: Db, over: Partial<Parameters<Db["rpc"]>[1] & Record<string, unknown>> = {}) => {
    const recordId = (over.p_crm_record_id as string | undefined) ?? `rec-${token()}`;
    if (!recordIds.includes(recordId)) recordIds.push(recordId);
    const hash = (over.p_content_hash as string | undefined) ?? fakeHash(recordId);
    return db.rpc("save_crm_record", {
      p_crm_system: "flytforce",
      p_record_kind: "call",
      p_record_type: "meeting_note",
      p_crm_record_id: recordId,
      p_crm_company_id: companyId,
      p_crm_deal_id: "",
      p_account_id: accountId,
      p_content_hash: hash,
      p_snapshot_path: `items/${hash}.txt`,
      p_title: "Zone <> FlytBase | Workshop",
      p_recorded_at: "2026-07-28T10:00:00Z",
      p_captured_from: "FlytForce · Meeting notes",
      ...over,
    });
  };

  it("saves a call as Primary at its record address, with the account hint", async () => {
    const recordId = `rec-${token()}`;
    const row = expectData(await save(svc, { p_crm_record_id: recordId }), "save")[0];
    expect(row?.created).toBe(true);
    const item = expectData(
      await svc.from("source_item").select("url, normalized_url, tier, is_primary_publisher, capture_kind, publish_date, publisher, written_by, captured_from").eq("id", row?.item_id ?? "").single(),
      "item",
    );
    expect(item).toMatchObject({
      url: `secura://crm-call/${recordId}`,
      normalized_url: `secura://crm-call/${recordId}`,
      tier: "primary",
      is_primary_publisher: false,
      capture_kind: "crm_call",
      publish_date: "2026-07-28",
      publisher: "FlytForce",
      written_by: null,
      captured_from: "FlytForce · Meeting notes",
    });
    const hint = expectData(await svc.from("crm_record_item").select("account_id, record_kind, record_type, crm_company_id").eq("crm_record_id", recordId), "hint");
    expect(hint).toEqual([{ account_id: accountId, record_kind: "call", record_type: "meeting_note", crm_company_id: companyId }]);
    const queued = expectData(await svc.from("v_ai_reader_queue").select("source_item_id").eq("source_item_id", row?.item_id ?? ""), "queue");
    expect(queued).toHaveLength(1);
  });

  it("is idempotent; an edited record is a new version of the same origin", async () => {
    const recordId = `rec-${token()}`;
    const first = expectData(await save(svc, { p_crm_record_id: recordId }), "first")[0];
    const again = expectData(await save(svc, { p_crm_record_id: recordId }), "again")[0];
    expect(again).toEqual({ item_id: first?.item_id, created: false });
    const edited = expectData(await save(svc, { p_crm_record_id: recordId, p_content_hash: fakeHash(`${recordId}-v2`), p_snapshot_path: `items/${fakeHash(`${recordId}-v2`)}.txt` }), "edited")[0];
    expect(edited?.created).toBe(true);
    const v2 = expectData(await svc.from("source_item").select("supersedes_item_id, origin_item_id, derivation, tier").eq("id", edited?.item_id ?? "").single(), "v2");
    expect(v2).toEqual({ supersedes_item_id: first?.item_id, origin_item_id: first?.item_id, derivation: "copy", tier: "primary" });
    const hints = expectData(await svc.from("crm_record_item").select("source_item_id").eq("crm_record_id", recordId), "hints");
    expect(hints).toHaveLength(2);
  });

  it("saves a note as crm_note at secura://crm-note/<id>", async () => {
    const recordId = `note-${token()}`;
    const row = expectData(await save(svc, { p_crm_record_id: recordId, p_record_kind: "note", p_record_type: "deal_note" }), "note")[0];
    const item = expectData(await svc.from("source_item").select("url, capture_kind, tier").eq("id", row?.item_id ?? "").single(), "item");
    expect(item).toEqual({ url: `secura://crm-note/${recordId}`, capture_kind: "crm_note", tier: "primary" });
  });

  it("refuses an unlinked company, another account, an email type and a missing text", async () => {
    expect((await save(svc, { p_crm_company_id: `nope-${token()}` })).error?.code).toBe("22023");
    expect((await save(svc, { p_account_id: otherAccountId })).error?.code).toBe("22023");
    expect((await save(svc, { p_record_type: "interaction_email" })).error?.code).toBe("22023");
    expect((await save(svc, { p_record_kind: "email" })).error?.code).toBe("22023");
    expect((await save(svc, { p_snapshot_path: null as unknown as string })).error?.code).toBe("22023");
  });

  it("anon and a member are refused; anon reads no hint rows", async () => {
    expect((await save(anonClient())).error).not.toBeNull();
    const m = await save(member);
    expect(m.error).not.toBeNull();
    const anonRead = await anonClient().from("crm_record_item").select("id").limit(1);
    expect(anonRead.data ?? []).toHaveLength(0);
  });

  it.each([
    { kind: "crm_call", asked: "strong", own: false },
    { kind: "crm_note", asked: "weak", own: false },
    { kind: "crm_call", asked: "primary", own: true },
  ] as const)("add_source_item: a $kind asked $asked is Primary, never the agency's own page", async ({ kind, asked, own }) => {
    const url = `secura://${kind.replace("_", "-")}/rec-${token()}`;
    const hash = fakeHash(url);
    const row = expectData(
      await approver.rpc("add_source_item", { p_url: url, p_normalized_url: url, p_content_hash: hash, p_tier: asked, p_is_primary_publisher: own, p_capture_kind: kind, p_snapshot_path: `items/${hash}.txt` }),
      "add",
    )[0];
    created.items.add(row?.item_id ?? "");
    const item = expectData(await svc.from("source_item").select("tier, is_primary_publisher").eq("id", row?.item_id ?? "").single(), "item");
    expect(item).toEqual({ tier: "primary", is_primary_publisher: false });
    const twin = decideSourceTier({ url, captureKind: kind, requested: asked, agencyDomains: [] });
    const sql = expectData(await svc.rpc("source_tier_decision", { p_url: url, p_kind: kind, p_requested: asked }), "decision")[0];
    expect({ tier: sql?.tier, reason: sql?.reason }).toEqual(twin);
    expect(twin).toEqual({ tier: "primary", reason: "crm_record" });
  });

  it("add_source_item refuses a CRM call at any other address; anon is refused", async () => {
    const url = `secura://crm-call/rec-${token()}`;
    const hash = fakeHash(url);
    const bad = await approver.rpc("add_source_item", { p_url: `secura://crm_call/${hash}`, p_normalized_url: `secura://crm_call/${hash}`, p_content_hash: hash, p_tier: "strong", p_capture_kind: "crm_call" });
    expect(bad.error?.code).toBe("22023");
    const anon = await anonClient().rpc("add_source_item", { p_url: url, p_normalized_url: url, p_content_hash: fakeHash("anon"), p_tier: "strong", p_capture_kind: "crm_call" });
    expect(anon.error).not.toBeNull();
  });

  it("correct_crm_record_tiers: anon refused, a member may not write, the write needs a reason, nothing left", async () => {
    expect((await anonClient().rpc("correct_crm_record_tiers", { p_dry: true })).error).not.toBeNull();
    expect((await member.rpc("correct_crm_record_tiers", { p_dry: false, p_reason: "test reason" })).error?.code).toBe("42501");
    expect((await svc.rpc("correct_crm_record_tiers", { p_dry: false, p_reason: " " })).error?.code).toBe("22023");
    const dry = expectData(await svc.rpc("correct_crm_record_tiers", { p_dry: true }), "dry") as { items: number; facts_touched: number };
    expect(dry.items).toBe(0);
    expect(dry.facts_touched).toBe(0);
  });
});
