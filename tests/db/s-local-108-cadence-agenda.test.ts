import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { addItem, anonClient, cleanupRun, expectData, loose, runDbTests, serviceClient, signInAs, token, type Db } from "./helpers";

/**
 * S-local-108: set_series_cadence (proof required, closed list, audited) and set_agenda_check (one row per edition,
 * a published programme needs its page and a drone-session count, zero included; upsert). Anon reads and calls nothing.
 */
const mine = { series: new Set<string>(), editions: new Set<string>() };

describe.skipIf(!runDbTests)("S-local-108 cadence and programme check", { timeout: 90_000 }, () => {
  let member: Db;
  const svc = serviceClient();
  let item = "";
  let series = "";
  let ed = "";

  beforeAll(async () => {
    member = await signInAs("member");
    item = (await addItem(member, `s108/programme/${token()}`, "primary")).item_id;
    series = expectData(await member.rpc("create_event_series", { p_name: `Cadence Expo ${token()}`, p_usual_month: 6 }), "series");
    mine.series.add(series);
    ed = expectData(await member.rpc("create_edition", { p_series_id: series, p_edition_label: "2099", p_year: 2099 }), "edition");
    mine.editions.add(ed);
  }, 60_000);

  afterAll(async () => {
    const s = loose(svc);
    const checks = expectData(await s.from("event_agenda_check").select("id").in("edition_id", [...mine.editions]), "c").map((r: { id: string }) => r.id);
    const ids = [...checks, ...mine.editions, ...mine.series];
    if (ids.length) await s.from("audit_log").delete().in("entity_id", ids);
    await s.from("event_agenda_check").delete().in("edition_id", [...mine.editions]);
    await s.from("event_edition").delete().in("id", [...mine.editions]);
    await s.from("event_series").delete().in("id", [...mine.series]);
    await cleanupRun();
  }, 120_000);

  const cadence = (c: string, basis: string, page: string | null = item, words = "held every two years") =>
    loose(member).rpc("set_series_cadence", { p_series_id: series, p_cadence: c, p_basis: basis, p_source_item_id: page, p_words: words, p_reason: null });
  const check = (published: boolean, n: number | null, page: string | null = item) =>
    loose(member).rpc("set_agenda_check", { p_edition_id: ed, p_published: published, p_drone_sessions: n, p_source_item_id: page, p_note: null });

  it("anon reads nothing and calls nothing", async () => {
    const anon = loose(anonClient());
    expect((await anon.rpc("set_series_cadence", { p_series_id: series, p_cadence: "annual", p_basis: "words", p_source_item_id: item, p_words: "every year", p_reason: null })).error).not.toBeNull();
    expect((await anon.rpc("set_agenda_check", { p_edition_id: ed, p_published: false, p_drone_sessions: null, p_source_item_id: null, p_note: null })).error).not.toBeNull();
    const r = await anon.from("event_agenda_check").select("id").limit(1);
    expect(r.error !== null || (r.data ?? []).length === 0).toBe(true);
  });

  it("cadence needs a value from the list, a basis and its proof", async () => {
    expect((await cadence("monthly", "words")).error).not.toBeNull();
    expect((await cadence("biennial", "guess")).error).not.toBeNull();
    expect((await cadence("biennial", "words", null)).error?.hint).toBe("proof");
    expect((await cadence("biennial", "words", item, "x")).error?.hint).toBe("proof");
    expect((await cadence("biennial", "words", crypto.randomUUID())).error?.code).toBe("P0002");
  });

  it("sets the cadence with its proof and audits old → new", async () => {
    expect((await cadence("biennial", "words")).error).toBeNull();
    const row = expectData(await loose(svc).from("event_series").select("cadence, cadence_basis, cadence_source_item_id, cadence_words, cadence_set_by").eq("id", series).single(), "row");
    expect(row).toMatchObject({ cadence: "biennial", cadence_basis: "words", cadence_source_item_id: item, cadence_words: "held every two years" });
    expect(row.cadence_set_by).not.toBeNull();
    const audit = expectData(await loose(svc).from("audit_log").select("field, old_value, new_value").eq("entity_id", series).eq("field", "cadence"), "audit");
    expect(audit).toHaveLength(1);
    expect(audit[0]?.old_value?.cadence).toBe("annual");
  });

  it("a published programme needs its page and a count; not published takes no count", async () => {
    expect((await check(true, null)).error?.hint).toBe("proof");
    expect((await check(true, 2, null)).error?.hint).toBe("proof");
    expect((await check(true, -1)).error).not.toBeNull();
    expect((await check(true, 0, crypto.randomUUID())).error?.code).toBe("P0002");
  });

  it("one row per edition: not published, then read with zero drone sessions", async () => {
    const a = expectData(await check(false, null, null), "a");
    let row = expectData(await loose(member).from("event_agenda_check").select("id, published, drone_sessions").eq("edition_id", ed).single(), "row");
    expect(row).toMatchObject({ id: a, published: false, drone_sessions: null });
    const b = expectData(await check(true, 0), "b");
    expect(b).toBe(a);
    row = expectData(await loose(member).from("event_agenda_check").select("id, published, drone_sessions, source_item_id").eq("edition_id", ed).single(), "row");
    expect(row).toMatchObject({ published: true, drone_sessions: 0, source_item_id: item });
  });
});
