import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { addEvidence, addItem, anonClient, cleanupRun, expectData, loose, newAccount, newClaim, newPerson, runDbTests, serviceClient, signInAs, token, type Db } from "./helpers";

/**
 * P9e (S-local-23c): the PRD § 8 events acceptance (one series, two editions,
 * one person, two appearances); event_presence (an account at an edition with
 * its page and words: idempotent, audited, re-pointed by merge_account);
 * set_edition_dates confirms an edition; v_event_accounts and v_event_reach
 * count champions, Tier 1 champions and target accounts; anon reads nothing.
 */
const mine = { series: new Set<string>(), editions: new Set<string>(), appearances: new Set<string>(), presence: new Set<string>(), champions: new Set<string>() };

describe.skipIf(!runDbTests)("P9e events", { timeout: 90_000 }, () => {
  let member: Db;
  let approver: Db;
  const svc = serviceClient();

  beforeAll(async () => {
    [member, approver] = await Promise.all([signInAs("member"), signInAs("approver")]);
  }, 30_000);

  afterAll(async () => {
    const s = loose(svc);
    const ids = [...mine.series, ...mine.editions, ...mine.appearances, ...mine.presence, ...mine.champions];
    if (ids.length) await s.from("audit_log").delete().in("entity_id", ids);
    if (mine.presence.size) await s.from("event_presence").delete().in("id", [...mine.presence]);
    if (mine.editions.size) {
      await s.from("event_presence").delete().in("edition_id", [...mine.editions]);
      await s.from("event_appearance").delete().in("edition_id", [...mine.editions]);
    }
    if (mine.champions.size) await s.from("champion").delete().in("id", [...mine.champions]);
    if (mine.editions.size) await s.from("event_edition").delete().in("id", [...mine.editions]);
    if (mine.series.size) await s.from("event_series").delete().in("id", [...mine.series]);
    await cleanupRun();
  }, 120_000);

  async function series(): Promise<string> {
    const id = expectData(await member.rpc("create_event_series", { p_name: `Drone Responders Summit ${token()}`, p_usual_month: 5 }), "create_event_series");
    mine.series.add(id);
    return id;
  }
  async function edition(seriesId: string, label: string, opts: Record<string, unknown> = {}): Promise<string> {
    const id = expectData(await member.rpc("create_edition", { p_series_id: seriesId, p_edition_label: label, p_year: Number(label), ...opts }), "create_edition");
    mine.editions.add(id);
    return id;
  }

  it("anon reads nothing", async () => {
    for (const table of ["event_presence", "v_event_accounts", "v_event_reach", "v_community_reach"]) {
      const { data, error } = await loose(anonClient()).from(table).select("*").limit(1);
      expect(error !== null || (data ?? []).length === 0).toBe(true);
    }
  });

  it("PRD § 8: the same speaker in 2025 and 2026 → one series, two editions, one person, two appearances", async () => {
    const s = await series();
    const e25 = await edition(s, "2025", { p_start_date: "2025-05-12" });
    const e26 = await edition(s, "2026");
    const person = await newPerson(member);
    for (const e of [e25, e26]) mine.appearances.add(expectData(await member.rpc("add_appearance", { p_person_id: person, p_edition_id: e, p_role: "speaker" }), "add_appearance"));
    const eds = expectData(await member.from("event_edition").select("id, status, date_precision").eq("series_id", s), "editions");
    expect(eds).toHaveLength(2);
    // FR-EVT-5: an edition with no dates is Expected, month precision from the series' usual month.
    expect(eds.find((e) => e.id === e26)).toMatchObject({ status: "expected", date_precision: "month" });
    const apps = expectData(await member.from("event_appearance").select("person_id").in("edition_id", [e25, e26]), "appearances");
    expect(apps.map((a) => a.person_id)).toEqual([person, person]);
    expect((await member.rpc("set_edition_dates", { p_edition_id: e26, p_start: "2099-05-11", p_end: "2099-05-13" })).error).toBeNull();
    expect(expectData(await member.from("event_edition").select("status, date_precision").eq("id", e26).single(), "confirmed")).toEqual({ status: "confirmed", date_precision: "day" });
  });

  it("an account at an edition: page and words, idempotent, counted; a champion speaker counts as a champion; merge moves the presence", async () => {
    const s = await series();
    const e = await edition(s, "2027");
    const agency = await newAccount(member);
    const page = await addItem(member, `p9e/exhibitors/${token()}`, "primary");
    const id = expectData(await member.rpc("add_event_presence", { p_account_id: agency, p_edition_id: e, p_role: "exhibitor", p_source_item_id: page.item_id, p_words: "Exhibitors: the agency drone unit" }), "presence");
    mine.presence.add(id);
    const again = expectData(await member.rpc("add_event_presence", { p_account_id: agency, p_edition_id: e, p_role: "exhibitor", p_source_item_id: page.item_id, p_words: "Exhibitors: the agency drone unit" }), "presence again");
    expect(again).toBe(id);
    expect((await loose(anonClient()).rpc("add_event_presence", { p_account_id: agency, p_edition_id: e, p_role: "exhibitor", p_source_item_id: page.item_id, p_words: "x" })).error).not.toBeNull();

    // A champion of the agency speaks at the same edition.
    const person = await newPerson(member);
    expectData(await member.rpc("add_employment", { p_person_id: person, p_account_id: agency, p_title: "Inspector" }), "employment");
    const role = await newClaim(member, { p_claim_type: "person_role", p_subject_account_id: agency, p_subject_person_id: person, p_value: { roleTitle: "Drone lead", proofType: "speaking" } });
    const rolePage = await addItem(member, `p9e/role/${token()}`, "primary");
    await addEvidence(member, role, rolePage.item_id, "supports", "Inspector X leads the drone unit.");
    const championId = expectData(await member.rpc("create_champion", { p_person_id: person, p_agency_account_id: agency, p_evidence_claim_id: role }), "champion");
    mine.champions.add(championId);
    // S-local-33: events count contacts with status Champion.
    expect((await member.rpc("set_contact_status", { p_champion_id: championId, p_status: "champion" })).error).toBeNull();
    mine.appearances.add(expectData(await member.rpc("add_appearance", { p_person_id: person, p_edition_id: e, p_role: "speaker" }), "appearance"));

    const reach = expectData(await member.from("v_event_reach").select("champions, accounts, people, next_edition_id").eq("series_id", s).single(), "reach");
    expect(reach).toEqual({ champions: 1, accounts: 1, people: 1, next_edition_id: e });
    const timeline = expectData(await member.from("v_account_timeline_live").select("kind, origin").eq("account_id", agency).eq("origin", "event"), "timeline");
    expect(timeline.map((t) => t.kind).sort()).toEqual(["event_person", "event_presence"]);

    // merge_account re-points event_presence to the winner.
    const winner = await newAccount(member);
    expect((await approver.rpc("merge_account", { p_loser: agency, p_winner: winner, p_reason: "same agency (p9e test)" })).error).toBeNull();
    expect(expectData(await member.from("event_presence").select("account_id").eq("id", id).single(), "moved").account_id).toBe(winner);
  });
});
