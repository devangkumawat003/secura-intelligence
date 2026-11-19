import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { addItem, cleanupRun, loose, runDbTests, serviceClient, signInAs, token, type Db } from "./helpers";

/**
 * S-local-100: set_page_date gives an undated page the date its text states, once, audited; everything else on a
 * source_item stays immutable.
 */
describe.skipIf(!runDbTests)("S-local-100 page dates", { timeout: 120_000 }, () => {
  let member: Db;
  let approver: Db;
  const svc = serviceClient();

  beforeAll(async () => {
    [member, approver] = await Promise.all([signInAs("member"), signInAs("approver")]);
  }, 60_000);
  afterAll(async () => {
    await cleanupRun();
  }, 120_000);

  const call = (db: Db, id: string, date: string, words: string) =>
    loose(db).rpc("set_page_date", { p_item_id: id, p_date: date, p_words: words, p_reason: "test: the page states its date" });

  it("dates an undated page once, from words that state the date, and audits it", async () => {
    const id = (await addItem(member, `sl100/${token()}`, "strong")).item_id;
    expect((await call(member, id, "2026-09-01", "Data publikacji: 01/09/2026")).error?.code).toBe("42501"); // needs confidence.override
    expect((await call(approver, id, "2026-09-01", "Data publikacji: 02/09/2026")).error?.hint).toBe("page_date_words");
    expect((await call(approver, id, "2999-01-01", "01/01/2999")).error?.hint).toBe("page_date_range");
    const ok = await call(approver, id, "2026-09-01", "Data publikacji: 01/09/2026");
    expect(ok.error).toBeNull();
    expect(ok.data).toBe("2026-09-01");
    const { data: row } = await svc.from("source_item").select("publish_date").eq("id", id).single();
    expect(row?.publish_date).toBe("2026-09-01");
    expect((await call(approver, id, "2026-09-01", "01.09.2026")).error).toBeNull(); // same date again: no-op
    expect((await call(approver, id, "2026-09-02", "02.09.2026")).error?.hint).toBe("page_date_set");
    const { data: audit } = await svc.from("audit_log").select("field, new_value").eq("entity_table", "source_item").eq("entity_id", id);
    expect(audit?.filter((a) => a.field === "publish_date")).toHaveLength(1);
  });

  it("keeps publish_date immutable outside set_page_date", async () => {
    const id = (await addItem(member, `sl100b/${token()}`, "strong")).item_id;
    const { error } = await svc.from("source_item").update({ publish_date: "2026-01-01" }).eq("id", id);
    expect(error?.message).toMatch(/immutable/);
  });
});
