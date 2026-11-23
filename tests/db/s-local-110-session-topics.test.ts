import fs from "node:fs";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { SESSION_TOPICS } from "@/modules/events";
import { addItem, cleanupRun, expectData, loose, runDbTests, serviceClient, signInAs, token, type Db } from "./helpers";

/**
 * S-local-110 (owner, 23 Nov 2026): event_session.topics accepts the three non-drone agenda topics (remote_monitoring,
 * ai_video_analytics, perimeter_critical_infrastructure) next to the seven drone topics; an unknown topic is still
 * refused. Parity: the events module's SESSION_TOPICS equals the migration's CHECK list.
 */
const mine = { series: new Set<string>(), editions: new Set<string>() };

describe("S-local-110 topic list parity", () => {
  it("SESSION_TOPICS matches the CHECK in the migration", () => {
    const sql = fs.readFileSync("supabase/migrations/20261123020000_s_local_110_session_topics.sql", "utf8");
    const list = sql.slice(sql.indexOf("topics <@ array["), sql.indexOf("]::text[]"));
    const inSql = [...list.matchAll(/'([a-z_]+)'/g)].map((m) => m[1]).sort();
    expect(inSql).toEqual([...SESSION_TOPICS].sort());
  });
});

describe.skipIf(!runDbTests)("S-local-110 session topics", { timeout: 90_000 }, () => {
  let member: Db;
  const svc = serviceClient();
  let item = "";
  let ed = "";

  beforeAll(async () => {
    member = await signInAs("member");
    item = (await addItem(member, `s110/agenda/${token()}`, "primary")).item_id;
    const seriesId = expectData(await member.rpc("create_event_series", { p_name: `Topic Expo ${token()}`, p_usual_month: 6 }), "series");
    mine.series.add(seriesId);
    ed = expectData(await member.rpc("create_edition", { p_series_id: seriesId, p_edition_label: "2099", p_year: 2099 }), "edition");
    mine.editions.add(ed);
  }, 60_000);

  afterAll(async () => {
    const s = loose(svc);
    if (mine.editions.size) {
      const ses = expectData(await s.from("event_session").select("id").in("edition_id", [...mine.editions]), "s").map((r: { id: string }) => r.id);
      const ids = [...ses, ...mine.editions, ...mine.series];
      if (ids.length) await s.from("audit_log").delete().in("entity_id", ids);
      await s.from("event_session").delete().in("edition_id", [...mine.editions]);
      await s.from("event_edition").delete().in("id", [...mine.editions]);
    }
    if (mine.series.size) await s.from("event_series").delete().in("id", [...mine.series]);
    await cleanupRun();
  }, 120_000);

  const addSession = (title: string, topics: string[]) =>
    loose(member).rpc("add_event_session", { p_edition_id: ed, p_title: title, p_track: null, p_topics: topics, p_session_date: null, p_source_item_id: item, p_words: `${title}: the session` });

  it("accepts the three new topics, alone or with a drone topic", async () => {
    for (const t of ["remote_monitoring", "ai_video_analytics", "perimeter_critical_infrastructure"]) expect((await addSession(`Session ${t}`, [t])).error).toBeNull();
    expect((await addSession("Drones on the perimeter", ["security_drones", "perimeter_critical_infrastructure"])).error).toBeNull();
  });

  it("still refuses an unknown topic and an empty list", async () => {
    expect((await addSession("Boats at sea", ["boats"])).error).not.toBeNull();
    expect((await addSession("Nothing", [])).error).not.toBeNull();
  });
});
