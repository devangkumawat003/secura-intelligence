import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { addItem, anonClient, cleanupRun, expectData, loose, runDbTests, serviceClient, signInAs, token, type Db } from "./helpers";

/**
 * S-local-93: event details (website, organiser, venue, call for speakers) with their page and words.
 * add_edition_detail (evidence.write, idempotent, undone never re-added, CHECKs on field / date / URL);
 * keep_edition_details / undo_edition_details (pending only, final, Undo needs a reason); v_edition_details
 * (kept before pending, undone left out). Anon reads and calls nothing.
 */
const mine = { series: new Set<string>(), editions: new Set<string>() };

describe.skipIf(!runDbTests)("S-local-93 event details", { timeout: 90_000 }, () => {
  let member: Db;
  const svc = serviceClient();
  let item = "";
  let item2 = "";
  let ed = "";

  beforeAll(async () => {
    member = await signInAs("member");
    item = (await addItem(member, `s93/event/${token()}`, "primary")).item_id;
    item2 = (await addItem(member, `s93/event2/${token()}`, "primary")).item_id;
    const seriesId = expectData(await member.rpc("create_event_series", { p_name: `Detail Expo ${token()}`, p_usual_month: 6 }), "series");
    mine.series.add(seriesId);
    ed = expectData(await member.rpc("create_edition", { p_series_id: seriesId, p_edition_label: "2099", p_year: 2099 }), "edition");
    mine.editions.add(ed);
  }, 60_000);

  afterAll(async () => {
    const s = loose(svc);
    if (mine.editions.size) {
      const d = expectData(await s.from("event_edition_detail").select("id").in("edition_id", [...mine.editions]), "d").map((r: { id: string }) => r.id);
      const ids = [...d, ...mine.editions, ...mine.series];
      if (ids.length) await s.from("audit_log").delete().in("entity_id", ids);
      await s.from("event_edition_detail").delete().in("edition_id", [...mine.editions]);
      await s.from("event_edition").delete().in("id", [...mine.editions]);
    }
    if (mine.series.size) await s.from("event_series").delete().in("id", [...mine.series]);
    await cleanupRun();
  }, 120_000);

  const add = (field: string, value: string, page = item, status = "pending") =>
    loose(member).rpc("add_edition_detail", { p_edition_id: ed, p_field: field, p_value: value, p_source_item_id: page, p_words: `${field}: ${value}`, p_review_status: status });
  const view = async () => expectData(await loose(member).from("v_edition_details").select("field, value, pending, detail_id").eq("edition_id", ed), "view") as Array<{ field: string; value: string; pending: boolean; detail_id: string }>;

  it("anon reads nothing and calls nothing", async () => {
    const anon = loose(anonClient());
    expect((await anon.rpc("add_edition_detail", { p_edition_id: ed, p_field: "venue", p_value: "Hall 1", p_source_item_id: item, p_words: "Hall 1" })).error).not.toBeNull();
    expect((await anon.rpc("keep_edition_details", { p_ids: [crypto.randomUUID()] })).error).not.toBeNull();
    const r = await anon.from("event_edition_detail").select("id").limit(1);
    expect(r.error !== null || (r.data ?? []).length === 0).toBe(true);
  });

  it("refuses bad fields, dates, URLs, statuses and unknown pages", async () => {
    expect((await add("speakers", "Jan")).error).not.toBeNull();
    expect((await add("cfs_deadline", "15 January 2026")).error).not.toBeNull();
    expect((await add("website", "example.com")).error).not.toBeNull();
    expect((await add("venue", "Hall 1", item, "undone")).error?.code).toBe("22023");
    expect((await add("venue", "Hall 1", crypto.randomUUID())).error?.code).toBe("P0002");
  });

  it("is idempotent, keeps are final, an undone row is never added again", async () => {
    const id = expectData(await add("organiser", "Messe Test GmbH"), "add") as string;
    expect(expectData(await add("organiser", "Messe Test GmbH"), "again")).toBe(id);
    const site = expectData(await add("website", "https://detail-expo.example"), "site") as string;
    expect(expectData(await loose(member).rpc("keep_edition_details", { p_ids: [id] }), "keep")).toBe(1);
    expect(expectData(await loose(member).rpc("undo_edition_details", { p_ids: [id], p_reason: "wrong organiser" }), "undo kept")).toBe(0);
    expect((await loose(member).rpc("undo_edition_details", { p_ids: [site], p_reason: "" })).error?.hint).toBe("reason");
    expect(expectData(await loose(member).rpc("undo_edition_details", { p_ids: [site], p_reason: "aggregator site" }), "undo")).toBe(1);
    expect(expectData(await add("website", "https://detail-expo.example"), "re-add")).toBe(site);
    const rows = await view();
    expect(rows.find((r) => r.field === "website")).toBeUndefined();
    expect(rows.find((r) => r.field === "organiser")).toMatchObject({ value: "Messe Test GmbH", pending: false });
  });

  it("the view prefers a kept row over a newer pending one", async () => {
    const kept = expectData(await add("venue", "Hall A"), "a") as string;
    expectData(await loose(member).rpc("keep_edition_details", { p_ids: [kept] }), "keep a");
    expectData(await add("venue", "Hall B", item2), "b");
    expect((await view()).find((r) => r.field === "venue")).toMatchObject({ value: "Hall A", pending: false });
  });
});
