import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { accountSegment, seriesSegments } from "@/modules/events/rules/segments";
import { addItem, anonClient, cleanupRun, expectData, loose, newAccount, runDbTests, serviceClient, signInAs, token, type Db } from "./helpers";

/**
 * S-local-106 (owner, 20 Nov 2026): DFR / SSP tags from the accounts present at any edition of a series; set by hand
 * wins; Reset goes back to the accounts. Parity: the view's CASE agrees with `rules/segments.ts`.
 */
const mine = { series: new Set<string>(), editions: new Set<string>(), presence: new Set<string>() };

describe.skipIf(!runDbTests)("S-local-106 event segments from accounts", { timeout: 120_000 }, () => {
  let member: Db;
  const svc = serviceClient();

  beforeAll(async () => {
    member = await signInAs("member");
  }, 30_000);

  afterAll(async () => {
    const s = loose(svc);
    if (mine.presence.size) {
      await s.from("audit_log").delete().in("entity_id", [...mine.presence]);
      await s.from("event_presence").delete().in("id", [...mine.presence]);
    }
    const ids = [...mine.series, ...mine.editions];
    if (ids.length) await s.from("audit_log").delete().in("entity_id", ids);
    if (mine.editions.size) await s.from("event_edition").delete().in("id", [...mine.editions]);
    if (mine.series.size) await s.from("event_series").delete().in("id", [...mine.series]);
    await cleanupRun();
  }, 120_000);

  async function series(): Promise<{ series: string; editions: [string, string] }> {
    const id = expectData(await member.rpc("create_event_series", { p_name: `Safety Expo ${token()}` }), "series");
    mine.series.add(id);
    const eds: string[] = [];
    for (const y of [2025, 2027]) {
      const e = expectData(await member.rpc("create_edition", { p_series_id: id, p_edition_label: String(y), p_year: y }), "edition");
      mine.editions.add(e);
      eds.push(e);
    }
    return { series: id, editions: eds as [string, string] };
  }

  async function present(accountId: string, editionId: string) {
    const page = await addItem(member, `s106/exhibitors/${token()}`, "primary");
    const id = expectData(
      await member.rpc("add_event_presence", { p_account_id: accountId, p_edition_id: editionId, p_role: "exhibitor", p_source_item_id: page.item_id, p_words: "Exhibitors list" }),
      "presence",
    );
    mine.presence.add(id);
  }

  async function view(seriesId: string) {
    return expectData(await member.from("v_event_series_segments").select("from_accounts, set_by_hand, segments").eq("series_id", seriesId).single(), "segments view");
  }

  it("anon reads nothing and cannot reset", async () => {
    const { series: s } = await series();
    const anon = loose(anonClient());
    const r = await anon.from("v_event_series_segments").select("*").limit(1);
    expect(r.error !== null || (r.data ?? []).length === 0).toBe(true);
    expect((await anon.rpc("reset_series_segments", { p_series_id: s })).error).not.toBeNull();
  });

  it("no account → no tag; an agency at any edition → DFR on the series; a company → SSP; a vendor → nothing", async () => {
    const { series: s, editions } = await series();
    expect(await view(s)).toEqual({ from_accounts: [], set_by_hand: false, segments: [] });

    const vendor = await newAccount(member, { kind: "vendor" });
    await present(vendor, editions[0]);
    expect((await view(s)).segments).toEqual([]);

    const agency = await newAccount(member, { kind: "agency" });
    await present(agency, editions[0]); // the past edition tags the whole series
    expect(await view(s)).toEqual({ from_accounts: ["dfr"], set_by_hand: false, segments: ["dfr"] });

    const company = await newAccount(member, { kind: "enterprise" });
    await present(company, editions[1]);
    expect((await view(s)).segments).toEqual(["dfr", "ssp"]);

    // Parity with the TS rule on the same accounts.
    const kinds = [{ kind: "vendor" }, { kind: "agency" }, { kind: "enterprise" }].map((k) => ({ ...k, agencyType: null }));
    expect(seriesSegments(kinds)).toEqual(["dfr", "ssp"]);
    expect(kinds.map(accountSegment)).toEqual([null, "dfr", "ssp"]);
  });

  it("set by hand wins (an empty hand setting too); Reset goes back to the accounts; both audited", async () => {
    const { series: s, editions } = await series();
    await present(await newAccount(member, { kind: "agency" }), editions[0]);

    expect((await member.rpc("set_series_segments", { p_series_id: s, p_segments: ["ssp"] })).error).toBeNull();
    expect(await view(s)).toEqual({ from_accounts: ["dfr"], set_by_hand: true, segments: ["ssp"] });

    expect((await member.rpc("set_series_segments", { p_series_id: s, p_segments: [] })).error).toBeNull();
    expect(await view(s)).toEqual({ from_accounts: ["dfr"], set_by_hand: true, segments: [] });

    expect((await member.rpc("reset_series_segments", { p_series_id: s })).error).toBeNull();
    expect(await view(s)).toEqual({ from_accounts: ["dfr"], set_by_hand: false, segments: ["dfr"] });
    const row = expectData(await member.from("event_series").select("segments").eq("id", s).single(), "series");
    expect(row.segments).toBeNull();

    const audit = expectData(await loose(svc).from("audit_log").select("field, reason").eq("entity_table", "event_series").eq("entity_id", s).order("at"), "audit") as Array<{ field: string | null; reason: string | null }>;
    expect(audit.length).toBeGreaterThanOrEqual(3);
    expect(audit.at(-1)).toEqual({ field: "segments", reason: "reset to the accounts present" });
  });
});
