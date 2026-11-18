import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { anonClient, cleanupRun, expectData, loose, runDbTests, serviceClient, signInAs, token, type Db } from "./helpers";

/**
 * S-local-60 (Events redesign): series segments (DFR / SSP), Attending Maybe, edition details
 * (venue, organiser email, call for speakers). Every RPC is audited; anon cannot call them;
 * Attending changes only the decision and keeps owner, budget and note.
 */
const mine = { series: new Set<string>(), editions: new Set<string>() };

describe.skipIf(!runDbTests)("S-local-60 events redesign", { timeout: 90_000 }, () => {
  let member: Db;
  const svc = serviceClient();

  beforeAll(async () => {
    member = await signInAs("member");
  }, 30_000);

  afterAll(async () => {
    const s = loose(svc);
    const ids = [...mine.series, ...mine.editions];
    if (ids.length) await s.from("audit_log").delete().in("entity_id", ids);
    if (mine.editions.size) {
      const parts = await s.from("event_participation").select("id").in("edition_id", [...mine.editions]);
      const pids = ((parts.data ?? []) as Array<{ id: string }>).map((p) => p.id);
      if (pids.length) await s.from("audit_log").delete().in("entity_id", pids);
      await s.from("event_participation").delete().in("edition_id", [...mine.editions]);
      await s.from("event_edition").delete().in("id", [...mine.editions]);
    }
    if (mine.series.size) await s.from("event_series").delete().in("id", [...mine.series]);
    await cleanupRun();
  }, 120_000);

  async function edition(): Promise<{ series: string; edition: string }> {
    const series = expectData(await member.rpc("create_event_series", { p_name: `Security Expo ${token()}` }), "series");
    mine.series.add(series);
    const id = expectData(await member.rpc("create_edition", { p_series_id: series, p_edition_label: "2027", p_year: 2027 }), "edition");
    mine.editions.add(id);
    return { series, edition: id };
  }

  it("anon cannot call the new RPCs", async () => {
    const { series, edition: e } = await edition();
    const anon = loose(anonClient());
    expect((await anon.rpc("set_series_segments", { p_series_id: series, p_segments: ["dfr"] })).error).not.toBeNull();
    expect((await anon.rpc("set_edition_details", { p_edition_id: e, p_venue: "Hall 1" })).error).not.toBeNull();
    expect((await anon.rpc("set_event_attending", { p_edition_id: e, p_decision: "go" })).error).not.toBeNull();
  });

  it("segments: dfr / ssp only, de-duplicated, audited", async () => {
    const { series } = await edition();
    expect((await member.rpc("set_series_segments", { p_series_id: series, p_segments: ["ssp", "dfr", "dfr"] })).error).toBeNull();
    const row = expectData(await member.from("event_series").select("segments").eq("id", series).single(), "series");
    expect(row.segments).toEqual(["dfr", "ssp"]);
    expect((await member.rpc("set_series_segments", { p_series_id: series, p_segments: ["vip"] })).error).not.toBeNull();
    const audit = await loose(svc).from("audit_log").select("id").eq("entity_id", series);
    expect((audit.data ?? []).length).toBeGreaterThan(0);
  });

  it("details: saved, blanks clear, a bad email or link is refused", async () => {
    const { edition: e } = await edition();
    expect(
      (await member.rpc("set_edition_details", { p_edition_id: e, p_venue: " Venetian Expo ", p_organiser_email: "Info@Example.org", p_cfs_deadline: "2027-01-15", p_cfs_url: "https://example.org/speak" })).error,
    ).toBeNull();
    const row = expectData(await member.from("event_edition").select("venue, organiser_email, cfs_deadline, cfs_url").eq("id", e).single(), "edition");
    expect(row).toMatchObject({ venue: "Venetian Expo", organiser_email: "info@example.org", cfs_deadline: "2027-01-15", cfs_url: "https://example.org/speak" });
    expect((await member.rpc("set_edition_details", { p_edition_id: e, p_organiser_email: "not an email" })).error).not.toBeNull();
    expect((await member.rpc("set_edition_details", { p_edition_id: e, p_cfs_url: "ftp://x" })).error).not.toBeNull();
    expect((await member.rpc("set_edition_details", { p_edition_id: e, p_venue: "" })).error).toBeNull();
    const cleared = expectData(await member.from("event_edition").select("venue, cfs_url").eq("id", e).single(), "cleared");
    expect(cleared).toMatchObject({ venue: null, cfs_url: null });
  });

  it("attending: Maybe is allowed; only the decision changes; No sets Not attending", async () => {
    const { edition: e } = await edition();
    expect((await member.rpc("set_event_participation", { p_edition_id: e, p_decision: "go", p_kind: "exhibit", p_budget: 5000, p_currency: "EUR", p_note: "Stand B12" })).error).toBeNull();
    expect((await member.rpc("set_event_attending", { p_edition_id: e, p_decision: "maybe" })).error).toBeNull();
    let row = expectData(await member.from("event_participation").select("decision, kind, budget, note").eq("edition_id", e).single(), "maybe");
    expect(row).toMatchObject({ decision: "maybe", kind: "exhibit", note: "Stand B12" });
    expect(Number(row.budget)).toBe(5000);
    expect((await member.rpc("set_event_attending", { p_edition_id: e, p_decision: "no_go" })).error).toBeNull();
    row = expectData(await member.from("event_participation").select("decision, kind, budget, note").eq("edition_id", e).single(), "no");
    expect(row).toMatchObject({ decision: "no_go", kind: "not_attending" });
    expect((await member.rpc("set_event_attending", { p_edition_id: e, p_decision: "go" })).error).toBeNull();
    const yes = expectData(await member.from("event_participation").select("decision, kind").eq("edition_id", e).single(), "yes");
    expect(yes).toMatchObject({ decision: "go", kind: null });
    expect((await member.rpc("set_event_attending", { p_edition_id: e, p_decision: "perhaps" })).error).not.toBeNull();
  });
});
