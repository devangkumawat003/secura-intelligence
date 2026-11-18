import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { addItem, addMention, anonClient, cleanupRun, created, expectData, loose, newPerson, runDbTests, serviceClient, signInAs, token, type Db } from "./helpers";

/**
 * S-local-63: proof on each event appearance (page + words) and Pending review for research rows.
 * add_appearance / add_event_presence take p_review_status; pending needs a page; keep_event_rows / undo_event_rows
 * (evidence.write, audited, final); undone rows leave v_event_accounts / v_event_reach and are never re-added;
 * v_event_accounts.pending and v_event_reach.pending count rows pending review apart. Anon calls nothing.
 */
const mine = { series: new Set<string>(), editions: new Set<string>(), jobs: new Set<string>() };

describe.skipIf(!runDbTests)("S-local-63 event proof and pending review", { timeout: 90_000 }, () => {
  let member: Db;
  const svc = serviceClient();
  let item = "";
  let seriesId = "";
  let ed = "";

  beforeAll(async () => {
    member = await signInAs("member");
    item = (await addItem(member, `s63/event/${token()}`, "primary")).item_id;
    seriesId = expectData(await member.rpc("create_event_series", { p_name: `Proof Expo ${token()}`, p_usual_month: 6 }), "series");
    mine.series.add(seriesId);
    ed = expectData(await member.rpc("create_edition", { p_series_id: seriesId, p_edition_label: "2099", p_year: 2099 }), "edition");
    mine.editions.add(ed);
  }, 60_000);

  afterAll(async () => {
    const s = loose(svc);
    if (mine.editions.size) {
      const a = expectData(await s.from("event_appearance").select("id").in("edition_id", [...mine.editions]), "a").map((r: { id: string }) => r.id);
      const p = expectData(await s.from("event_presence").select("id").in("edition_id", [...mine.editions]), "p").map((r: { id: string }) => r.id);
      const ids = [...a, ...p, ...mine.editions, ...mine.series];
      if (ids.length) await s.from("audit_log").delete().in("entity_id", ids);
      await s.from("event_presence").delete().in("edition_id", [...mine.editions]);
      await s.from("event_appearance").delete().in("edition_id", [...mine.editions]);
      await s.from("event_edition").delete().in("id", [...mine.editions]);
    }
    if (mine.series.size) await s.from("event_series").delete().in("id", [...mine.series]);
    if (mine.jobs.size) await s.from("employment").delete().in("id", [...mine.jobs]);
    await cleanupRun();
  }, 120_000);

  async function agency(): Promise<string> {
    const name = `Agency ${token()}`;
    const id = expectData(await member.rpc("create_account", { p_kind: "agency", p_canonical_name: name, p_country_code: "ZZ", p_mention_id: await addMention(item, name) }), "create_account");
    created.accounts.add(id);
    return id;
  }
  async function personAt(acc: string): Promise<string> {
    const person = await newPerson(member);
    mine.jobs.add(expectData(await member.rpc("add_employment", { p_person_id: person, p_account_id: acc, p_title: "Drone lead" }), "job"));
    return person;
  }
  const statusOf = async (table: "event_appearance" | "event_presence", id: string) =>
    expectData(await loose(member).from(table).select("review_status").eq("id", id).single(), "status").review_status as string;
  const reviewAudit = async (id: string) =>
    expectData(await svc.from("audit_log").select("new_value, reason, actor_user_id").eq("entity_id", id).eq("field", "review_status"), "audit");

  it("anon cannot add, keep or undo", async () => {
    const anon = loose(anonClient());
    expect((await anon.rpc("keep_event_rows", { p_appearance_ids: [crypto.randomUUID()] })).error).not.toBeNull();
    expect((await anon.rpc("undo_event_rows", { p_presence_ids: [crypto.randomUUID()], p_reason: "wrong person" })).error).not.toBeNull();
    expect(
      (await anon.rpc("add_appearance", { p_person_id: crypto.randomUUID(), p_edition_id: ed, p_role: "speaker", p_source_item_id: item, p_words: "x", p_review_status: "pending" })).error,
    ).not.toBeNull();
  });

  it("pending needs a page; a page needs its words; an unknown page is refused", async () => {
    const person = await personAt(await agency());
    const noPage = await member.rpc("add_appearance", { p_person_id: person, p_edition_id: ed, p_role: "speaker", p_review_status: "pending" });
    expect(noPage.error?.code).toBe("22023");
    expect(noPage.error?.hint).toBe("pending_needs_page");
    const noWords = await member.rpc("add_appearance", { p_person_id: person, p_edition_id: ed, p_role: "speaker", p_source_item_id: item });
    expect(noWords.error?.hint).toBe("proof_pair");
    const unknown = await member.rpc("add_appearance", { p_person_id: person, p_edition_id: ed, p_role: "speaker", p_source_item_id: crypto.randomUUID(), p_words: "Speaker: Jan" });
    expect(unknown.error?.code).toBe("P0002");
    const undoneStatus = await member.rpc("add_appearance", { p_person_id: person, p_edition_id: ed, p_role: "speaker", p_source_item_id: item, p_words: "Speaker: Jan", p_review_status: "undone" });
    expect(undoneStatus.error?.code).toBe("22023");
  });

  it("an old-style call still adds a kept row with no page, and a duplicate still says already listed", async () => {
    const person = await personAt(await agency());
    const id = expectData(await member.rpc("add_appearance", { p_person_id: person, p_edition_id: ed, p_role: "attendee" }), "add");
    expect(await statusOf("event_appearance", id)).toBe("kept");
    const again = await member.rpc("add_appearance", { p_person_id: person, p_edition_id: ed, p_role: "attendee" });
    expect(again.error?.code).toBe("23505");
    // The loader's later call with a page fills the proof on the same row.
    expect(expectData(await member.rpc("add_appearance", { p_person_id: person, p_edition_id: ed, p_role: "attendee", p_source_item_id: item, p_words: "Attendee list" }), "fill")).toBe(id);
    const row = expectData(await loose(member).from("event_appearance").select("source_item_id, words").eq("id", id).single(), "row");
    expect(row).toEqual({ source_item_id: item, words: "Attendee list" });
  });

  it("pending and kept rows count apart; Keep is audited and final", async () => {
    const acc1 = await agency();
    const acc2 = await agency();
    const p1 = await personAt(acc1);
    const app = expectData(
      await member.rpc("add_appearance", { p_person_id: p1, p_edition_id: ed, p_role: "panellist", p_source_item_id: item, p_words: "Panel: Jan, drone lead", p_review_status: "pending" }),
      "pending appearance",
    );
    expect(await statusOf("event_appearance", app)).toBe("pending");
    const pres = expectData(
      await member.rpc("add_event_presence", { p_account_id: acc2, p_edition_id: ed, p_role: "exhibitor", p_source_item_id: item, p_words: "Exhibitors: the drone unit", p_review_status: "pending" }),
      "pending presence",
    );
    expect(await statusOf("event_presence", pres)).toBe("pending");

    const rowsOf = async (acc: string) => expectData(await loose(member).from("v_event_accounts").select("pending").eq("edition_id", ed).eq("account_id", acc), "v_event_accounts");
    expect((await rowsOf(acc1)).map((r: { pending: boolean }) => r.pending)).toEqual([true]);
    const reach = async () => expectData(await loose(member).from("v_event_reach").select("accounts, pending").eq("series_id", seriesId).single(), "reach");
    const before = await reach();

    expect(expectData(await member.rpc("keep_event_rows", { p_presence_ids: [pres] }), "keep")).toBe(1);
    expect(await statusOf("event_presence", pres)).toBe("kept");
    const audit = await reviewAudit(pres);
    expect(audit.map((a) => a.new_value)).toEqual(["kept"]);
    expect(audit[0]?.actor_user_id).not.toBeNull();
    const after = await reach();
    expect(after.accounts).toBe(before.accounts);
    expect(after.pending).toBe(before.pending - 1);
    expect((await rowsOf(acc2)).map((r: { pending: boolean }) => r.pending)).toEqual([false]);

    const twice = await member.rpc("keep_event_rows", { p_presence_ids: [pres] });
    expect(twice.error?.hint).toBe("already_reviewed");
    const undoKept = await member.rpc("undo_event_rows", { p_presence_ids: [pres], p_reason: "changed my mind" });
    expect(undoKept.error?.hint).toBe("already_reviewed");
    // A loader re-run asking for pending never reopens a row a person kept.
    expect(expectData(await member.rpc("add_event_presence", { p_account_id: acc2, p_edition_id: ed, p_role: "exhibitor", p_source_item_id: item, p_words: "Exhibitors: the drone unit", p_review_status: "pending" }), "re-add")).toBe(pres);
    expect(await statusOf("event_presence", pres)).toBe("kept");
  });

  it("Undo needs a reason, is audited, hides the row from the views and blocks a re-add", async () => {
    const acc = await agency();
    const person = await personAt(acc);
    const app = expectData(
      await member.rpc("add_appearance", { p_person_id: person, p_edition_id: ed, p_role: "speaker", p_source_item_id: item, p_words: "Keynote: Jan, drone lead", p_review_status: "pending" }),
      "appearance",
    );
    const pres = expectData(
      await member.rpc("add_event_presence", { p_account_id: acc, p_edition_id: ed, p_role: "sponsor", p_source_item_id: item, p_words: "Sponsored by the drone unit", p_review_status: "pending" }),
      "presence",
    );
    expect((await member.rpc("undo_event_rows", { p_appearance_ids: [app], p_presence_ids: [pres] })).error?.code).toBe("22023");
    expect(expectData(await member.rpc("undo_event_rows", { p_appearance_ids: [app], p_presence_ids: [pres], p_reason: "Not this person" }), "undo")).toBe(2);
    expect(await statusOf("event_appearance", app)).toBe("undone");
    const audit = await reviewAudit(app);
    expect(audit).toEqual([expect.objectContaining({ new_value: "undone", reason: "Not this person" })]);

    const shown = expectData(await loose(member).from("v_event_accounts").select("account_id").eq("edition_id", ed).eq("account_id", acc), "v_event_accounts");
    expect(shown).toEqual([]);

    // Re-adding returns the undone row unchanged, with or without a page.
    expect(expectData(await member.rpc("add_appearance", { p_person_id: person, p_edition_id: ed, p_role: "speaker", p_source_item_id: item, p_words: "Keynote: Jan, drone lead", p_review_status: "pending" }), "re-add")).toBe(app);
    expect(expectData(await member.rpc("add_appearance", { p_person_id: person, p_edition_id: ed, p_role: "speaker" }), "re-add by hand")).toBe(app);
    expect(expectData(await member.rpc("add_event_presence", { p_account_id: acc, p_edition_id: ed, p_role: "sponsor", p_source_item_id: item, p_words: "Sponsored by the drone unit" }), "re-add presence")).toBe(pres);
    expect(await statusOf("event_appearance", app)).toBe("undone");
    expect(await statusOf("event_presence", pres)).toBe("undone");
    expect((await member.rpc("keep_event_rows", { p_appearance_ids: [app] })).error?.hint).toBe("already_reviewed");
  });

  it("a signed-in user cannot change review_status directly", async () => {
    const acc = await agency();
    const pres = expectData(
      await member.rpc("add_event_presence", { p_account_id: acc, p_edition_id: ed, p_role: "delegation", p_source_item_id: item, p_words: "Delegation of the drone unit", p_review_status: "pending" }),
      "presence",
    );
    await loose(member).from("event_presence").update({ review_status: "kept" }).eq("id", pres);
    expect(await statusOf("event_presence", pres)).toBe("pending");
  });
});
