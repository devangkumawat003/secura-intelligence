import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { anonClient, expectData, runDbTests, serviceClient, signInAs, type Db } from "./helpers";

/**
 * S-local-75 (remediation plan Phase 4 items 3 and 5): resort_page_triage changes only the word sort, is audited and
 * refused to members and anon; a page whose pre-read skip was 'noise' comes back into v_ai_reader_queue once it is no
 * longer noise, and leaves again when sorted back. Uses one existing noise page with a pre-read noise skip and puts its
 * sort back afterwards (the audit rows stay, as for any change).
 */
describe.skipIf(!runDbTests)("S-local-75 word sort v2 and the reader queue", { timeout: 60_000 }, () => {
  const svc = serviceClient();
  let member: Db;
  let pageId: string | null = null;
  let status: string | null = null;

  beforeAll(async () => {
    member = await signInAs("member");
    const skips = expectData(
      await svc.from("ai_run").select("source_item_id").eq("step", "reader").eq("status", "skipped").eq("goal", "pre-read check").eq("params->>reason", "noise").limit(200),
      "noise skips",
    );
    const ids = skips.map((s) => s.source_item_id).filter((x): x is string => !!x);
    const noise = expectData(await svc.from("page_triage").select("source_item_id, status").eq("word_sort", "noise").in("source_item_id", ids).limit(50), "noise pages");
    for (const n of noise) {
      const read = await svc.from("ai_run").select("id").eq("source_item_id", n.source_item_id).eq("step", "reader").in("status", ["succeeded", "running"]).limit(1);
      if (!read.data?.length) {
        pageId = n.source_item_id;
        status = n.status;
        break;
      }
    }
  }, 30_000);

  afterAll(async () => {
    if (pageId) await svc.rpc("resort_page_triage", { p_items: [{ id: pageId, word_sort: "noise" }], p_rule_version: 2, p_reason: "S-local-75 test: back to noise" });
  });

  const inQueue = async (id: string) => (expectData(await svc.from("v_ai_reader_queue").select("source_item_id").eq("source_item_id", id), "queue")).length === 1;

  it("a noise skip keeps the page out; re-sorted to maybe it is queued; back to noise it leaves", async () => {
    expect(pageId).not.toBeNull();
    const id = pageId ?? "";
    expect(await inQueue(id)).toBe(false);
    const n = expectData(await svc.rpc("resort_page_triage", { p_items: [{ id, word_sort: "maybe" }], p_rule_version: 2, p_reason: "S-local-75 test" }), "resort");
    expect(n).toBe(1);
    const row = expectData(await svc.from("page_triage").select("word_sort, sort_rule_version, sorted_at, status").eq("source_item_id", id).single(), "triage");
    expect(row).toMatchObject({ word_sort: "maybe", sort_rule_version: 2, status });
    expect(row.sorted_at).not.toBeNull();
    expect(await inQueue(id)).toBe(true);
    const audit = expectData(await svc.from("audit_log").select("old_value, new_value, actor_source").eq("entity_table", "page_triage").eq("entity_id", id).eq("field", "word_sort").order("at", { ascending: false }).limit(1), "audit");
    expect(audit[0]).toMatchObject({ old_value: "noise", new_value: "maybe", actor_source: "job" });
    expect(expectData(await svc.rpc("resort_page_triage", { p_items: [{ id, word_sort: "noise" }], p_rule_version: 2, p_reason: "S-local-75 test: back" }), "back")).toBe(1);
    expect(await inQueue(id)).toBe(false);
    // The same sort again changes nothing.
    expect(expectData(await svc.rpc("resort_page_triage", { p_items: [{ id, word_sort: "noise" }], p_rule_version: 2, p_reason: "S-local-75 test: same" }), "same")).toBe(0);
  });

  it("refuses members, anon, a bad sort and a missing reason", async () => {
    const id = pageId ?? "00000000-0000-0000-0000-000000000000";
    expect((await member.rpc("resort_page_triage", { p_items: [{ id, word_sort: "maybe" }], p_rule_version: 2, p_reason: "test" })).error).not.toBeNull();
    expect((await anonClient().rpc("resort_page_triage", { p_items: [{ id, word_sort: "maybe" }], p_rule_version: 2, p_reason: "test" })).error).not.toBeNull();
    expect((await svc.rpc("resort_page_triage", { p_items: [{ id, word_sort: "great" }], p_rule_version: 2, p_reason: "test" })).error).not.toBeNull();
    expect((await svc.rpc("resort_page_triage", { p_items: [{ id, word_sort: "maybe" }], p_rule_version: 2, p_reason: " " })).error).not.toBeNull();
  });

  it("pre_read v2 is the live rule version with sameTitleSameTextOnly", async () => {
    const rv = expectData(await svc.from("rule_version").select("version, params").eq("rule", "pre_read").is("valid_to", null).single(), "pre_read");
    expect((rv.params as { sameTitleSameTextOnly?: boolean }).sameTitleSameTextOnly).toBe(true);
  });
});
