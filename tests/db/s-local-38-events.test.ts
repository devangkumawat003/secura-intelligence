import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { anonClient, cleanupRun, expectData, loose, newAccount, newClaim, newPerson, runDbTests, serviceClient, signInAs, token, userIdOf, type Db } from "./helpers";

/**
 * S-local-38 (V7-6): event_participation (Go/No-Go, audited, CHECKs),
 * event_meeting (account from the contact's current job, status changes
 * audited), meeting rows on v_account_timeline (origin 'meeting', never
 * 'pending_review'), v_event_outcome (accounts met from held meetings,
 * activity since = accepted facts created after the end date). Anon reads nothing.
 */
const mine = { series: new Set<string>(), editions: new Set<string>(), participation: new Set<string>(), meetings: new Set<string>() };

describe.skipIf(!runDbTests)("S-local-38 events: participation, meetings, outcome", { timeout: 90_000 }, () => {
  let member: Db;
  const svc = serviceClient();

  beforeAll(async () => {
    member = await signInAs("member");
  }, 30_000);

  afterAll(async () => {
    const s = loose(svc);
    const ids = [...mine.series, ...mine.editions, ...mine.participation, ...mine.meetings];
    if (ids.length) await s.from("audit_log").delete().in("entity_id", ids);
    if (mine.meetings.size) await s.from("event_meeting").delete().in("id", [...mine.meetings]);
    if (mine.editions.size) {
      await s.from("event_meeting").delete().in("edition_id", [...mine.editions]);
      await s.from("event_participation").delete().in("edition_id", [...mine.editions]);
      await s.from("event_edition").delete().in("id", [...mine.editions]);
    }
    if (mine.series.size) await s.from("event_series").delete().in("id", [...mine.series]);
    await cleanupRun();
  }, 120_000);

  async function edition(opts: Record<string, unknown> = {}): Promise<string> {
    const s = expectData(await member.rpc("create_event_series", { p_name: `Police Drone Expo ${token()}` }), "series");
    mine.series.add(s);
    const id = expectData(await member.rpc("create_edition", { p_series_id: s, p_edition_label: "2026", p_year: 2026, ...opts }), "edition");
    mine.editions.add(id);
    return id;
  }

  it("anon reads nothing and cannot write", async () => {
    for (const t of ["event_participation", "event_meeting", "v_event_outcome"]) {
      const { data, error } = await loose(anonClient()).from(t).select("*").limit(1);
      expect(error !== null || (data ?? []).length === 0).toBe(true);
    }
    const e = await edition();
    expect((await loose(anonClient()).rpc("set_event_participation", { p_edition_id: e, p_decision: "go" })).error).not.toBeNull();
  });

  it("Go/No-Go: upsert, audited, CHECKs hold", async () => {
    const e = await edition();
    const me = await userIdOf("member");
    const id = expectData(await member.rpc("set_event_participation", { p_edition_id: e, p_decision: "go", p_kind: "exhibit", p_owner_user_id: me, p_budget: 12000, p_currency: "eur" }), "decide");
    mine.participation.add(id);
    const again = expectData(await member.rpc("set_event_participation", { p_edition_id: e, p_decision: "no_go", p_kind: "not_attending" }), "decide again");
    expect(again).toBe(id);
    const row = expectData(await member.from("event_participation").select("decision, kind, budget, currency, decided_by").eq("edition_id", e).single(), "row");
    expect(row).toMatchObject({ decision: "no_go", kind: "not_attending", budget: null, decided_by: me });
    // Go with "not attending" is refused by a CHECK.
    expect((await member.rpc("set_event_participation", { p_edition_id: e, p_decision: "go", p_kind: "not_attending" })).error?.code).toBe("23514");
    const audit = expectData(await loose(svc).from("audit_log").select("id").eq("entity_id", id), "audit");
    expect(audit.length).toBe(2);
  });

  it("a meeting takes the contact's current account, shows on the account Activity, and counts in Event ROI once held", async () => {
    const e = await edition({ p_start_date: "2026-04-28", p_end_date: "2026-04-29" });
    expectData(await member.rpc("set_event_participation", { p_edition_id: e, p_decision: "go", p_kind: "visit", p_budget: 500, p_currency: "EUR" }), "decide");
    const account = await newAccount(member);
    const person = await newPerson(member);
    expectData(await member.rpc("add_employment", { p_person_id: person, p_account_id: account, p_title: "Inspector" }), "employment");
    const m = expectData(await member.rpc("add_event_meeting", { p_edition_id: e, p_person_id: person, p_meet_at: "2026-04-28T10:30:00Z", p_goal: "Dock pilot" }), "meeting");
    mine.meetings.add(m);
    expect(expectData(await member.from("event_meeting").select("account_id, status").eq("id", m).single(), "m")).toEqual({ account_id: account, status: "planned" });

    const tl = expectData(await member.from("v_account_timeline_live").select("kind, origin, status, ref_id").eq("account_id", account).eq("origin", "meeting"), "timeline");
    expect(tl).toEqual([{ kind: "event_meeting", origin: "meeting", status: "planned", ref_id: m }]);

    const before = expectData(await member.from("v_event_outcome").select("accounts_met, activity_since, cost, event_over, attending").eq("edition_id", e).single(), "roi");
    expect(before).toMatchObject({ accounts_met: 0, activity_since: 0, cost: 500, event_over: true, attending: true });

    expect((await member.rpc("set_event_meeting_status", { p_meeting_id: m, p_status: "held" })).error).toBeNull();
    // A fact accepted after the event on the met account counts as activity since.
    await newClaim(member, { p_claim_type: "initiative", p_subject_account_id: account, p_value: { name: "Drone pilot" } });
    const roi = expectData(await member.from("v_event_outcome").select("accounts_met, activity_since, meetings_held").eq("edition_id", e).single(), "roi held");
    expect(roi).toMatchObject({ accounts_met: 1, meetings_held: 1, activity_since: 1 });

    // A contact with no current job needs an account.
    const loner = await newPerson(member);
    expect((await member.rpc("add_event_meeting", { p_edition_id: e, p_person_id: loner })).error?.code).toBe("P0001");
  });
});
