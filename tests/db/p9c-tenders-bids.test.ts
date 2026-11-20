import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { BID_STAGES, canMove } from "@/modules/bids";
import { addItem, addMention, anonClient, cleanupRun, created, expectData, loose, runDbTests, serviceClient, signInAs, token, type Db } from "./helpers";

/**
 * P9c (S-local-20, S-local-21, owner decision 13): register feeds need a terms
 * check before they run; register records are code-parsed, idempotent per
 * page, and read through v_tender_list with the buyer's account only when a
 * person matched the name on that page; bids move forward only, people close
 * them (approver / admin), every change is audited; SQL and TS agree on the
 * moves; anon sees nothing.
 */

const mine = { feeds: new Set<string>(), records: new Set<string>(), bids: new Set<string>() };

async function cleanupP9c() {
  if (!runDbTests) return;
  const svc = loose(serviceClient());
  const ids = [...mine.feeds, ...mine.records, ...mine.bids];
  if (ids.length) await svc.from("audit_log").delete().in("entity_id", ids);
  if (mine.bids.size) {
    await svc.from("bid_document").delete().in("bid_id", [...mine.bids]);
    await svc.from("bid").delete().in("id", [...mine.bids]);
  }
  if (created.items.size) {
    const { data } = await svc.from("register_record").select("id").in("source_item_id", [...created.items]);
    const recs = ((data ?? []) as { id: string }[]).map((r) => r.id);
    if (recs.length) {
      await svc.from("bid").delete().in("register_record_id", recs);
      await svc.from("register_record").delete().in("id", recs);
    }
  }
  if (mine.feeds.size) await svc.from("feed").delete().in("id", [...mine.feeds]);
}

const fields = (over: Record<string, unknown> = {}) => ({
  reference: `TEST-${token()}`,
  noticeType: "cn-standard",
  title: "Drone docks for the police",
  partyName: `Testpolitiet ${token()}`,
  country: "NO",
  lifecycle: "open",
  publishedOn: "2026-10-20",
  deadlineAt: new Date(Date.now() + 10 * 86_400_000).toISOString(),
  amount: 5000000,
  currency: "NOK",
  cpvCodes: ["35613000"],
  supplierNames: [],
  dockWords: [{ vendor: "DJI", words: "four DJI Dock 3 stations" }],
  ...over,
});

describe.skipIf(!runDbTests)("P9c tenders and bids", { timeout: 90_000 }, () => {
  let member: Db;
  let approver: Db;

  beforeAll(async () => {
    [member, approver] = await Promise.all([signInAs("member"), signInAs("approver")]);
  }, 30_000);

  afterAll(async () => {
    await cleanupP9c();
    await cleanupRun();
  }, 300_000);

  async function record(over: Record<string, unknown> = {}): Promise<{ recordId: string; itemId: string; buyer: string }> {
    const page = await addItem(member, `p9c/notice/${token()}`, "primary");
    const f = fields(over);
    const id = expectData(await member.rpc("record_register_item", { p_source_item_id: page.item_id, p_feed_id: null as unknown as string, p_kind: "tender", p_register: "ted", p_fields: f }), "record_register_item");
    mine.records.add(id);
    return { recordId: id, itemId: page.item_id, buyer: String(f.partyName) };
  }

  describe("register feeds (S-local-20)", () => {
    it("a member cannot add a register; an approver can, and it cannot switch on before its terms are checked", async () => {
      const args = {
        p_feed_id: null as unknown as string,
        p_name: `Test register ${token()}`,
        p_register_kind: "tender",
        p_adapter: "ocds",
        p_authority: "Test portal",
        p_country: "ca",
        p_source_url: "https://example.test/api/ocdsReleasePackages",
        p_config: { apiUrl: "https://example.test/api/ocdsReleasePackages", noticeUrl: "https://example.test/notice/{id}", register: "test_portal" },
        p_cadence_days: 1,
      };
      expect((await member.rpc("set_register_feed", args)).error?.code).toBe("42501");
      const id = expectData(await approver.rpc("set_register_feed", args), "set_register_feed");
      mine.feeds.add(id);
      const { data: row } = await approver.from("feed").select("kind, lane, country, adapter, register_kind, enabled, terms_checked_at").eq("id", id).single();
      expect(row).toMatchObject({ kind: "register", lane: "register", country: "CA", adapter: "ocds", register_kind: "tender", enabled: false, terms_checked_at: null });

      expect((await approver.rpc("set_feed_enabled", { p_feed_id: id, p_enabled: true })).error?.code).toBe("23514");
      expect((await approver.rpc("confirm_register_terms", { p_feed_id: id, p_note: "short" })).error?.code).toBe("22023");
      expect((await approver.rpc("confirm_register_terms", { p_feed_id: id, p_note: "Open data licence; no key; robots allows the API." })).error).toBeNull();
      expect((await approver.rpc("set_feed_enabled", { p_feed_id: id, p_enabled: true })).error).toBeNull();

      const { data: audit } = await approver.from("audit_log").select("field").eq("entity_id", id);
      expect((audit ?? []).map((a) => a.field)).toEqual(expect.arrayContaining([null, "terms_checked", "enabled"]));
      await approver.rpc("set_feed_enabled", { p_feed_id: id, p_enabled: false });
    });

    it("a TED feed made by create_feed gets the TED adapter and a terms note", async () => {
      const id = expectData(
        await approver.rpc("create_feed", { p_kind: "register", p_lane: "register", p_name: `EU tenders (TED): test ${token()}`, p_country: "IS", p_source_url: "ted" }),
        "create_feed",
      );
      mine.feeds.add(id);
      const { data } = await approver.from("feed").select("adapter, register_kind, terms_checked_at").eq("id", id).single();
      expect(data?.adapter).toBe("ted");
      expect(data?.register_kind).toBe("tender");
      expect(data?.terms_checked_at).not.toBeNull();
    });
  });

  describe("register records and the tender list", () => {
    it("records once per page, and the list shows the buyer unmatched until a person matches the name on that page", async () => {
      const { recordId, itemId, buyer } = await record();
      const again = expectData(await member.rpc("record_register_item", { p_source_item_id: itemId, p_feed_id: null as unknown as string, p_kind: "tender", p_register: "ted", p_fields: fields({ title: "changed" }) }), "again");
      expect(again).toBe(recordId);

      const before = expectData(await member.from("v_tender_list").select("title, buyer_name, account_id, lifecycle, amount, currency, dock_words").eq("id", recordId).single(), "list");
      expect(before).toMatchObject({ title: "Drone docks for the police", buyer_name: buyer, account_id: null, lifecycle: "open", currency: "NOK" });
      expect(Number(before.amount)).toBe(5000000);

      // A person creates the account from the buyer's name on the notice: the list follows.
      const mention = await addMention(itemId, buyer);
      const accountId = expectData(await member.rpc("create_account", { p_kind: "agency", p_canonical_name: buyer, p_country_code: "NO", p_mention_id: mention }), "create_account");
      created.accounts.add(accountId);
      // S-local-101: the list reads the account from the precomputed account list; a brand-new account is in it after
      // the refresh that follows a change (~30 s in the app; here at once).
      expect((await member.rpc("refresh_account_profile")).error).toBeNull();
      const after = expectData(await member.from("v_tender_list").select("account_id, account_name").eq("id", recordId).single(), "list after");
      expect(after).toEqual({ account_id: accountId, account_name: buyer });
    });

    it("another organisation named on the same page is not taken as the buyer", async () => {
      const { recordId, itemId } = await record();
      const other = await addMention(itemId, `Completely Different Supplier ${token()}`);
      const accountId = expectData(await member.rpc("create_account", { p_kind: "vendor", p_canonical_name: `Supplier ${token()}`, p_country_code: "NO", p_mention_id: other }), "create_account");
      created.accounts.add(accountId);
      const row = expectData(await member.from("v_tender_list").select("account_id").eq("id", recordId).single(), "list");
      expect(row.account_id).toBeNull();
    });

    it("nav_counts counts an open tender closing soon with no bid decision", async () => {
      await record();
      const counts = expectData(await member.rpc("nav_counts_live"), "nav_counts") as Record<string, number>;
      expect(Number(counts.tenders)).toBeGreaterThanOrEqual(1);
    });
  });

  describe("bids (S-local-21)", () => {
    it("start once, copy the deadline, move forward only; a member cannot close; every move is audited", async () => {
      const { recordId } = await record();
      const bidId = expectData(await member.rpc("create_bid", { p_register_record_id: recordId }), "create_bid");
      mine.bids.add(bidId);
      expect(expectData(await member.rpc("create_bid", { p_register_record_id: recordId }), "again")).toBe(bidId);
      const { data: b0 } = await member.from("bid").select("stage, submission_deadline").eq("id", bidId).single();
      expect(b0?.stage).toBe("undecided");
      expect(b0?.submission_deadline).not.toBeNull();

      expect((await member.rpc("advance_bid", { p_bid_id: bidId, p_stage: "no_bid" })).error?.hint).toBe("reason");
      expect((await member.rpc("advance_bid", { p_bid_id: bidId, p_stage: "submitted" })).error?.hint).toBe("stage_move");
      expect((await member.rpc("advance_bid", { p_bid_id: bidId, p_stage: "bid" })).error).toBeNull();
      expect((await member.rpc("advance_bid", { p_bid_id: bidId, p_stage: "submitted" })).error).toBeNull();
      expect((await member.rpc("advance_bid", { p_bid_id: bidId, p_stage: "lost", p_reason: "price" })).error?.code).toBe("42501");
      expect((await approver.rpc("advance_bid", { p_bid_id: bidId, p_stage: "lost", p_reason: "price" })).error).toBeNull();
      expect((await approver.rpc("advance_bid", { p_bid_id: bidId, p_stage: "won" })).error?.hint).toBe("stage_move");

      const { data: b1 } = await member.from("bid").select("stage, reason, submitted_at, result_at").eq("id", bidId).single();
      expect(b1).toMatchObject({ stage: "lost", reason: "price" });
      expect(b1?.submitted_at).not.toBeNull();
      expect(b1?.result_at).not.toBeNull();
      const { data: audit } = await approver.from("audit_log").select("field, new_value").eq("entity_id", bidId).eq("field", "stage");
      expect((audit ?? []).map((a) => a.new_value)).toEqual(expect.arrayContaining(["bid", "submitted", "lost"]));
    });

    it("details: a partner bid needs the partner's name; Other needs a note", async () => {
      const { recordId } = await record();
      const bidId = expectData(await member.rpc("create_bid", { p_register_record_id: recordId }), "create_bid");
      mine.bids.add(bidId);
      expect((await member.rpc("set_bid_details", { p_bid_id: bidId, p_bidder: "partner" })).error?.code).toBe("23514");
      expect((await member.rpc("set_bid_details", { p_bid_id: bidId, p_bidder: "partner", p_partner_name: "Nordic Partner AS", p_bid_amount: 4200000, p_bid_currency: "nok" })).error).toBeNull();
      const { data } = await member.from("v_bid_board").select("bidder, partner_name, bid_currency, document_count").eq("id", bidId).single();
      expect(data).toMatchObject({ bidder: "partner", partner_name: "Nordic Partner AS", bid_currency: "NOK", document_count: 0 });
      expect((await member.rpc("advance_bid", { p_bid_id: bidId, p_stage: "no_bid", p_reason: "other" })).error?.code).toBe("23514");
      expect((await member.rpc("advance_bid", { p_bid_id: bidId, p_stage: "no_bid", p_reason: "other", p_note: "Buyer wants a fixed-wing fleet" })).error).toBeNull();
    });

    it("SQL and TypeScript agree on every bid move", async () => {
      const pairs = BID_STAGES.flatMap((from) => BID_STAGES.map((to) => [from, to] as const));
      // Eight at a time: 64 calls at once trip the network.
      for (let i = 0; i < pairs.length; i += 8) {
        const batch = pairs.slice(i, i + 8);
        const sql = await Promise.all(batch.map(([from, to]) => member.rpc("bid_can_move", { p_from: from, p_to: to })));
        batch.forEach(([from, to], j) => {
          const res = sql[j];
          if (!res) throw new Error("missing result");
          expect(expectData(res, `bid_can_move ${from} ${to}`), `${from} → ${to}`).toBe(canMove(from, to));
        });
      }
    });
  });

  it("anon reads nothing", async () => {
    const anon = anonClient();
    for (const t of ["register_record", "bid", "bid_document", "v_tender_list", "v_bid_board"] as const) {
      const { data } = await loose(anon).from(t).select("id").limit(1);
      expect(data ?? []).toEqual([]);
    }
  });
});
