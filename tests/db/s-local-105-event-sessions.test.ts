import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { addItem, anonClient, cleanupRun, expectData, loose, runDbTests, serviceClient, signInAs, token, type Db } from "./helpers";

/**
 * S-local-105: agenda sessions about drones and their speakers. add_event_session (evidence.write, idempotent, topics
 * from the closed list), add_session_speaker (idempotent, never on an undone session), undo_event_sessions (a reason,
 * undoes the speakers, final; an undone session is never added again). Anon reads and calls nothing.
 */
const mine = { series: new Set<string>(), editions: new Set<string>() };

describe.skipIf(!runDbTests)("S-local-105 event sessions", { timeout: 90_000 }, () => {
  let member: Db;
  const svc = serviceClient();
  let item = "";
  let ed = "";

  beforeAll(async () => {
    member = await signInAs("member");
    item = (await addItem(member, `s105/agenda/${token()}`, "primary")).item_id;
    const seriesId = expectData(await member.rpc("create_event_series", { p_name: `Session Expo ${token()}`, p_usual_month: 6 }), "series");
    mine.series.add(seriesId);
    ed = expectData(await member.rpc("create_edition", { p_series_id: seriesId, p_edition_label: "2099", p_year: 2099 }), "edition");
    mine.editions.add(ed);
  }, 60_000);

  afterAll(async () => {
    const s = loose(svc);
    if (mine.editions.size) {
      const ses = expectData(await s.from("event_session").select("id").in("edition_id", [...mine.editions]), "s").map((r: { id: string }) => r.id);
      const sp = ses.length ? expectData(await s.from("event_session_speaker").select("id").in("session_id", ses), "sp").map((r: { id: string }) => r.id) : [];
      const ids = [...sp, ...ses, ...mine.editions, ...mine.series];
      if (ids.length) await s.from("audit_log").delete().in("entity_id", ids);
      if (ses.length) await s.from("event_session_speaker").delete().in("session_id", ses);
      await s.from("event_session").delete().in("edition_id", [...mine.editions]);
      await s.from("event_edition").delete().in("id", [...mine.editions]);
    }
    if (mine.series.size) await s.from("event_series").delete().in("id", [...mine.series]);
    await cleanupRun();
  }, 120_000);

  const addSession = (title: string, topics: string[], page = item) =>
    loose(member).rpc("add_event_session", { p_edition_id: ed, p_title: title, p_track: "Public safety", p_topics: topics, p_session_date: null, p_source_item_id: page, p_words: `${title}: drones in policing` });
  const addSpeaker = (session: string, name: string) =>
    loose(member).rpc("add_session_speaker", { p_session_id: session, p_full_name: name, p_title: "Head of Air Support", p_organisation: "Test Police", p_role: "panellist", p_person_id: null, p_account_id: null, p_source_item_id: item, p_words: `${name}, Head of Air Support, Test Police` });

  it("anon reads nothing and calls nothing", async () => {
    const anon = loose(anonClient());
    expect((await anon.rpc("add_event_session", { p_edition_id: ed, p_title: "X", p_track: null, p_topics: ["drones"], p_session_date: null, p_source_item_id: item, p_words: "x y z" })).error).not.toBeNull();
    expect((await anon.rpc("undo_event_sessions", { p_session_ids: [crypto.randomUUID()], p_reason: "test" })).error).not.toBeNull();
    for (const t of ["event_session", "event_session_speaker"]) {
      const r = await anon.from(t).select("id").limit(1);
      expect(r.error !== null || (r.data ?? []).length === 0).toBe(true);
    }
  });

  it("refuses topics off the list, no topics, and unknown pages", async () => {
    expect((await addSession("Boats at sea", ["boats"])).error).not.toBeNull();
    expect((await addSession("Nothing", [])).error).not.toBeNull();
    expect((await addSession("Drones today", ["drones"], crypto.randomUUID())).error?.code).toBe("P0002");
  });

  it("is idempotent, writes kept, and an undo is final and covers the speakers", async () => {
    const id = expectData(await addSession("Drones as first responders", ["dfr", "public_safety_drones"]), "add") as string;
    expect(expectData(await addSession("Drones as first responders", ["dfr"]), "again")).toBe(id);
    const sp = expectData(await addSpeaker(id, "Jana Testová"), "speaker") as string;
    expect(expectData(await addSpeaker(id, "Jana Testová"), "speaker again")).toBe(sp);
    const row = expectData(await loose(member).from("event_session").select("review_status, topics").eq("id", id).single(), "row") as { review_status: string; topics: string[] };
    expect(row).toMatchObject({ review_status: "kept", topics: ["dfr", "public_safety_drones"] });
    expect((await loose(member).rpc("undo_event_sessions", { p_session_ids: [id], p_reason: "" })).error).not.toBeNull();
    expect(expectData(await loose(member).rpc("undo_event_sessions", { p_session_ids: [id], p_reason: "not about drones" }), "undo")).toBe(1);
    const spRow = expectData(await loose(member).from("event_session_speaker").select("review_status").eq("id", sp).single(), "sp") as { review_status: string };
    expect(spRow.review_status).toBe("undone");
    expect(expectData(await addSession("Drones as first responders", ["dfr"]), "re-add")).toBe(id);
    const again = expectData(await loose(member).from("event_session").select("review_status").eq("id", id).single(), "again") as { review_status: string };
    expect(again.review_status).toBe("undone");
    expect((await addSpeaker(id, "Someone Else")).error?.hint).toBe("session_undone");
  });
});
