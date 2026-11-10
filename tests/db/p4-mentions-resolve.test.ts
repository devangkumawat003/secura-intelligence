import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  addItem,
  addMention,
  anonClient,
  cleanupRun,
  created,
  expectData,
  loose,
  newAccount,
  runDbTests,
  serviceClient,
  signInAs,
  token,
  type Db,
} from "./helpers";

/**
 * P4 mentions → resolve → record (10.4 steps 2–5, G.5 thresholds, FR-EVT-1/2/4,
 * FR-AIC-2 queues). Signed in as a member unless stated. Every name is built
 * from random tokens and country ZZ so nothing matches real or seed data.
 */

type Kind = "account" | "person" | "event";
type MentionResult = { mention_id: string; resolution: string; resolved_id: string | null; match_score: number };

const ZERO = "00000000-0000-0000-0000-000000000000";

describe.skipIf(!runDbTests)("P4 mentions and resolve", () => {
  let member: Db;
  let approver: Db;
  let itemId: string;

  beforeAll(async () => {
    member = await signInAs("member");
    approver = await signInAs("approver");
    itemId = (await addItem(member, "p4/mentions", "strong")).item_id;
  }, 30_000);

  afterAll(() => cleanupRun(), 120_000);

  async function mention(
    kind: Kind,
    text: string,
    context: Record<string, unknown> = {},
    sourceItemId: string = itemId,
  ): Promise<MentionResult> {
    const rows = expectData(
      await member.rpc("add_mention", {
        p_entity_kind: kind,
        p_raw_text: text,
        p_source_item_id: sourceItemId,
        p_context: context as never,
      }),
      `add_mention ${kind} ${text}`,
    );
    const row = rows[0] as MentionResult | undefined;
    if (!row) throw new Error("add_mention: no row");
    created.mentions.add(row.mention_id);
    return row;
  }

  async function readMention(id: string) {
    return expectData(
      await member
        .from("mention")
        .select("resolution, match_score, resolved_account_id, resolved_person_id, resolved_edition_id, resolved_by")
        .eq("id", id)
        .single(),
      "read mention",
    );
  }

  /** create_account from a service-inserted mention, with an optional domain. */
  async function accountWithDomain(name: string, domain: string): Promise<string> {
    const item = await addItem(member, `acct/${token()}`, "strong");
    const m = await addMention(item.item_id, name);
    const id = expectData(
      await member.rpc("create_account", {
        p_kind: "agency",
        p_canonical_name: name,
        p_country_code: "ZZ",
        p_domain: domain,
        p_mention_id: m,
      }),
      "create_account with domain",
    );
    created.accounts.add(id);
    return id;
  }

  async function newPerson(fullName: string): Promise<string> {
    const m = await mention("person", fullName);
    const id = expectData(
      await member.rpc("create_person", { p_full_name: fullName, p_country_code: "ZZ", p_mention_id: m.mention_id }),
      "create_person",
    );
    created.persons.add(id);
    return id;
  }

  async function newSeries(
    name: string,
    opts: { month?: number; city?: string; country?: string } = {},
  ): Promise<string> {
    const id = expectData(
      await member.rpc("create_event_series", {
        p_name: name,
        p_usual_month: opts.month,
        p_usual_city: opts.city,
        p_usual_country_code: opts.country,
      }),
      "create_event_series",
    );
    created.eventSeries.add(id);
    return id;
  }

  async function newEdition(
    args: { p_series_id: string; p_edition_label: string } & Record<string, unknown>,
  ): Promise<string> {
    const id = expectData(await member.rpc("create_edition", args as never), "create_edition");
    created.editions.add(id);
    return id;
  }

  async function readEdition(id: string) {
    return expectData(
      await member
        .from("event_edition")
        .select("status, date_precision, city, country_code, year, start_date")
        .eq("id", id)
        .single(),
      "read edition",
    );
  }

  async function aliasCount(accountId: string, alias: string): Promise<number> {
    const rows = expectData(
      await member.from("account_alias").select("alias, alias_type").eq("account_id", accountId),
      "read aliases",
    );
    return rows.filter((r) => r.alias.toLowerCase() === alias.toLowerCase()).length;
  }

  // -------------------------------------------------------------------------
  describe("add_mention: organisations", () => {
    it("exact alias in the same country (case and accents ignored) auto-links with score 1", async () => {
      const t = token();
      const id = await newAccount(member, { name: `Polizei Ägency ${t}` });
      const m = await mention("account", `POLIZEI AGENCY ${t.toUpperCase()}`, { country: "ZZ" });
      expect(m).toMatchObject({ resolution: "auto_linked", resolved_id: id, match_score: 1 });
      const row = await readMention(m.mention_id);
      expect(row.resolved_account_id).toBe(id);
      expect(Number(row.match_score)).toBe(1);
      expect(row.resolved_by).not.toBeNull();
    });

    it("an exact alias in another country does not auto-link", async () => {
      const t = token();
      await newAccount(member, { name: `Agency ${t}` });
      const m = await mention("account", `Agency ${t}`, { country: "ZY" });
      expect(m.resolution).not.toBe("auto_linked");
      expect(m.resolved_id).toBeNull();
    });

    it("exact domain from the context auto-links", async () => {
      const t = token();
      const domain = `${t}.invalid`;
      const id = await accountWithDomain(`Domain Agency ${t}`, domain);
      const m = await mention("account", `Some other wording ${token()}`, { domain: domain.toUpperCase() });
      expect(m).toMatchObject({ resolution: "auto_linked", resolved_id: id, match_score: 1 });
    });

    it("two accounts sharing an alias are not auto-linked (review)", async () => {
      const name = `Shared Agency ${token()}`;
      await newAccount(member, { name });
      await newAccount(member, { name, reason: "same name, different unit" });
      const m = await mention("account", name, { country: "ZZ" });
      expect(m.resolution).toBe("review");
      expect(m.resolved_id).toBeNull();
      expect((await readMention(m.mention_id)).resolved_account_id).toBeNull();
    });

    it("a similar name goes to review with its match score", async () => {
      const t = token();
      await newAccount(member, { name: `Agency ${t}` });
      const m = await mention("account", `Agency ${t} Drone Dept`, { country: "ZZ" });
      expect(m.resolution).toBe("review");
      expect(m.resolved_id).toBeNull();
      expect(m.match_score).toBeGreaterThanOrEqual(0.4);
      expect(m.match_score).toBeLessThan(1);
      expect(Number((await readMention(m.mention_id)).match_score)).toBeCloseTo(m.match_score, 2);
    });

    it("an unrelated name is proposed with a score below 0.4", async () => {
      const m = await mention("account", `${token()}${token()}`, { country: "ZZ" });
      expect(m.resolution).toBe("proposed");
      expect(m.resolved_id).toBeNull();
      expect(m.match_score).toBeLessThan(0.4);
    });

    it("blank text is rejected", async () => {
      const { error } = await member.rpc("add_mention", {
        p_entity_kind: "account",
        p_raw_text: "   ",
        p_source_item_id: itemId,
      });
      expect(error?.message).toMatch(/needs text/);
    });

    it("an unknown entity kind is rejected", async () => {
      const { error } = await member.rpc("add_mention", {
        p_entity_kind: "vehicle",
        p_raw_text: "Something",
        p_source_item_id: itemId,
      });
      expect(error?.code).toBe("22023");
    });

    it("anon cannot add a mention", async () => {
      const { data, error } = await anonClient().rpc("add_mention", {
        p_entity_kind: "account",
        p_raw_text: `Agency ${token()}`,
        p_source_item_id: itemId,
      });
      expect(error).not.toBeNull();
      expect(data).toBeNull();
    });
  });

  // -------------------------------------------------------------------------
  describe("add_mention: people", () => {
    it("an exact email from the context auto-links", async () => {
      const id = await newPerson(`${token()} ${token()}`);
      const email = `${token()}@example.invalid`;
      expectData(
        await serviceClient().from("person_email").insert({ person_id: id, email }).select("id").single(),
        "insert person_email",
      );
      const m = await mention("person", `Somebody ${token()}`, { email: email.toUpperCase() });
      expect(m).toMatchObject({ resolution: "auto_linked", resolved_id: id, match_score: 1 });
      expect((await readMention(m.mention_id)).resolved_person_id).toBe(id);
    });

    it("a similar name goes to review; the current job at the context account boosts the score", async () => {
      const first = token();
      const last = token();
      const personId = await newPerson(`${first} ${last}`);
      const accountId = await newAccount(member);
      expectData(
        await member.rpc("add_employment", { p_person_id: personId, p_account_id: accountId, p_title: "Chief" }),
        "add_employment",
      );
      const text = `${first} ${last.slice(0, 5)}`;

      const plain = await mention("person", text);
      expect(plain.resolution).toBe("review");
      expect(plain.resolved_id).toBeNull();
      expect(plain.match_score).toBeGreaterThanOrEqual(0.4);
      expect(plain.match_score).toBeLessThan(0.8);

      const boosted = await mention("person", text, { account_id: accountId });
      expect(boosted.resolution).toBe("review");
      expect(boosted.match_score).toBeGreaterThan(plain.match_score);
      expect(boosted.match_score).toBeCloseTo(plain.match_score + 0.2, 2);
    });
  });

  // -------------------------------------------------------------------------
  describe("add_mention: events", () => {
    it("exact series name + year with an edition auto-links to that edition", async () => {
      const name = `Expo ${token()}`;
      const series = await newSeries(name);
      const edition = await newEdition({ p_series_id: series, p_edition_label: "2027", p_year: 2027 });
      const m = await mention("event", name.toUpperCase(), { year: 2027 });
      expect(m).toMatchObject({ resolution: "auto_linked", resolved_id: edition, match_score: 1 });
      expect((await readMention(m.mention_id)).resolved_edition_id).toBe(edition);
    });

    it("series exists but no edition for the year → not linked", async () => {
      const name = `Summit ${token()}`;
      const series = await newSeries(name);
      await newEdition({ p_series_id: series, p_edition_label: "2027", p_year: 2027 });
      const m = await mention("event", name, { year: 2031 });
      expect(["review", "proposed"]).toContain(m.resolution);
      expect(m.resolved_id).toBeNull();
      expect((await readMention(m.mention_id)).resolved_edition_id).toBeNull();
    });
  });

  // -------------------------------------------------------------------------
  describe("link_mention / dismiss_mention", () => {
    it("linking an organisation adds the text as an as_written alias", async () => {
      const t = token();
      const id = await newAccount(member, { name: `Agency ${t}` });
      const text = `Agency ${t} Drone Dept`;
      const m = await mention("account", text, { country: "ZZ" });
      const { error } = await member.rpc("link_mention", { p_mention_id: m.mention_id, p_target_id: id });
      expect(error).toBeNull();
      const row = await readMention(m.mention_id);
      expect(row.resolution).toBe("linked");
      expect(row.resolved_account_id).toBe(id);
      const aliases = expectData(
        await member.from("account_alias").select("alias, alias_type").eq("account_id", id),
        "read aliases",
      );
      expect(aliases).toContainEqual({ alias: text, alias_type: "as_written" });
    });

    it("linking again with an existing alias does not duplicate it", async () => {
      const name = `Agency ${token()}`;
      const id = await newAccount(member, { name });
      const m1 = await addMention(itemId, name.toLowerCase());
      const m2 = await addMention(itemId, `  ${name.toUpperCase()} `);
      expect((await member.rpc("link_mention", { p_mention_id: m1, p_target_id: id })).error).toBeNull();
      expect((await member.rpc("link_mention", { p_mention_id: m2, p_target_id: id })).error).toBeNull();
      expect(await aliasCount(id, name)).toBe(1);
      expect((await readMention(m2)).resolution).toBe("linked");
    });

    it("linking to a merged account lands on the winner", async () => {
      const loser = await newAccount(member, { name: `Loser ${token()}` });
      const winner = await newAccount(member, { name: `Winner ${token()}` });
      const merge = await approver.rpc("merge_account", { p_loser: loser, p_winner: winner, p_reason: "duplicate" });
      expect(merge.error).toBeNull();
      const text = `Merged ${token()}`;
      const m = await addMention(itemId, text);
      expect((await member.rpc("link_mention", { p_mention_id: m, p_target_id: loser })).error).toBeNull();
      expect((await readMention(m)).resolved_account_id).toBe(winner);
      expect(await aliasCount(winner, text)).toBe(1);
      expect(await aliasCount(loser, text)).toBe(0);
    });

    it("links a person mention", async () => {
      const personId = await newPerson(`${token()} ${token()}`);
      const m = await mention("person", `${token()} ${token()}`);
      expect((await member.rpc("link_mention", { p_mention_id: m.mention_id, p_target_id: personId })).error).toBeNull();
      const row = await readMention(m.mention_id);
      expect(row).toMatchObject({ resolution: "linked", resolved_person_id: personId, resolved_account_id: null });
    });

    it("links an event mention to an edition", async () => {
      const series = await newSeries(`Forum ${token()}`);
      const edition = await newEdition({ p_series_id: series, p_edition_label: "2028", p_year: 2028 });
      const m = await mention("event", `Some event ${token()}`, { year: 2028 });
      expect((await member.rpc("link_mention", { p_mention_id: m.mention_id, p_target_id: edition })).error).toBeNull();
      const row = await readMention(m.mention_id);
      expect(row).toMatchObject({ resolution: "linked", resolved_edition_id: edition });
    });

    it("link_mention rejects an unknown target", async () => {
      const m = await mention("account", `${token()}${token()}`);
      const { error } = await member.rpc("link_mention", { p_mention_id: m.mention_id, p_target_id: ZERO });
      expect(error?.code).toBe("P0002");
    });

    it("dismiss clears the resolved ids and writes an audited reason", async () => {
      const t = token();
      await newAccount(member, { name: `Agency ${t}` });
      const m = await mention("account", `Agency ${t}`, { country: "ZZ" });
      expect(m.resolution).toBe("auto_linked");
      const reason = `not this one ${token()}`;
      const { error } = await member.rpc("dismiss_mention", { p_mention_id: m.mention_id, p_reason: reason });
      expect(error).toBeNull();
      const row = await readMention(m.mention_id);
      expect(row).toMatchObject({
        resolution: "dismissed",
        resolved_account_id: null,
        resolved_person_id: null,
        resolved_edition_id: null,
      });
      const audit = expectData(
        await serviceClient()
          .from("audit_log")
          .select("field, old_value, new_value, reason, source_item_id")
          .eq("entity_table", "mention")
          .eq("entity_id", m.mention_id)
          .eq("reason", reason),
        "read audit",
      );
      expect(audit).toHaveLength(1);
      expect(audit[0]).toMatchObject({
        field: "resolution",
        old_value: "auto_linked",
        new_value: "dismissed",
        source_item_id: itemId,
      });
    });
  });

  // -------------------------------------------------------------------------
  describe("create_edition (FR-EVT-2/4)", () => {
    it("no dates → expected, month precision, city/country copied from the series", async () => {
      const series = await newSeries(`Expo ${token()}`, { month: 5, city: "Testville", country: "ZZ" });
      const edition = await newEdition({ p_series_id: series, p_edition_label: "2028", p_year: 2028 });
      expect(await readEdition(edition)).toMatchObject({
        status: "expected",
        date_precision: "month",
        city: "Testville",
        country_code: "ZZ",
        year: 2028,
        start_date: null,
      });
    });

    it("with a start date → confirmed, day precision", async () => {
      const series = await newSeries(`Expo ${token()}`, { month: 5, city: "Testville", country: "ZZ" });
      const edition = await newEdition({
        p_series_id: series,
        p_edition_label: "2029",
        p_year: 2029,
        p_start_date: "2029-05-10",
        p_end_date: "2029-05-12",
      });
      expect(await readEdition(edition)).toMatchObject({
        status: "confirmed",
        date_precision: "day",
        city: "Testville",
        start_date: "2029-05-10",
      });
    });

    it("with a mention → the mention becomes created and points at the edition", async () => {
      const name = `Expo ${token()}`;
      const series = await newSeries(name, { month: 9 });
      const m = await mention("event", name, { year: 2030 });
      expect(m.resolved_id).toBeNull();
      const edition = await newEdition({
        p_series_id: series,
        p_edition_label: "2030",
        p_year: 2030,
        p_mention_id: m.mention_id,
      });
      const row = await readMention(m.mention_id);
      expect(row).toMatchObject({ resolution: "created", resolved_edition_id: edition });
    });

    it("an unknown series is rejected", async () => {
      const { error } = await member.rpc("create_edition", { p_series_id: ZERO, p_edition_label: "2030" });
      expect(error?.code).toBe("P0002");
    });
  });

  // -------------------------------------------------------------------------
  describe("queues", () => {
    async function unreadIds(url: string): Promise<string[]> {
      const rows = expectData(
        await member.from("v_unread_pages").select("source_item_id, url").eq("url", url),
        "read v_unread_pages",
      );
      return rows.map((r) => r.source_item_id as string);
    }

    it("a new page appears in v_unread_pages until something is marked on it", async () => {
      const path = `p4/unread/${token()}`;
      const item = await addItem(member, path, "strong");
      const url = (
        expectData(await member.from("source_item").select("url").eq("id", item.item_id).single(), "read item")
      ).url;
      expect(await unreadIds(url)).toEqual([item.item_id]);
      await mention("account", `${token()}${token()}`, {}, item.item_id);
      expect(await unreadIds(url)).toEqual([]);
    });

    it("a superseded page shows only the newest version", async () => {
      const path = `p4/superseded/${token()}`;
      const v1 = await addItem(member, path, "strong", `${path}:v1`);
      const v2 = await addItem(member, path, "strong", `${path}:v2`);
      expect(v2.item_id).not.toBe(v1.item_id);
      const url = (
        expectData(await member.from("source_item").select("url").eq("id", v2.item_id).single(), "read item")
      ).url;
      expect(await unreadIds(url)).toEqual([v2.item_id]);
    });

    it("v_resolve_queue lists review/proposed mentions oldest first, not linked or dismissed ones", async () => {
      const t = token();
      const accountId = await newAccount(member, { name: `Agency ${t}` });
      const review = await mention("account", `Agency ${t} Drone Dept`, { country: "ZZ" });
      const proposed = await mention("account", `${token()}${token()}`, { country: "ZZ" });
      const auto = await mention("account", `Agency ${t}`, { country: "ZZ" });
      const linked = await mention("account", `Agency ${t} Air Unit`, { country: "ZZ" });
      const dismissed = await mention("account", `${token()}${token()}`, { country: "ZZ" });
      expect([review.resolution, proposed.resolution, auto.resolution]).toEqual(["review", "proposed", "auto_linked"]);
      await member.rpc("link_mention", { p_mention_id: linked.mention_id, p_target_id: accountId });
      await member.rpc("dismiss_mention", { p_mention_id: dismissed.mention_id, p_reason: "noise" });

      const ids = [review, proposed, auto, linked, dismissed].map((m) => m.mention_id);
      const rows = expectData(
        await member
          .from("v_resolve_queue")
          .select("mention_id, resolution, created_at, source_item_id")
          .in("mention_id", ids),
        "read v_resolve_queue",
      );
      expect(rows.map((r) => r.mention_id)).toEqual([review.mention_id, proposed.mention_id]);
      expect(rows.map((r) => r.resolution)).toEqual(["review", "proposed"]);
      expect(rows.every((r) => r.source_item_id === itemId)).toBe(true);
      const times = rows.map((r) => Date.parse(r.created_at as string));
      expect(times).toEqual([...times].sort((a, b) => a - b));
    });

    it.each(["v_unread_pages", "v_resolve_queue"] as const)("anon reads nothing from %s", async (view) => {
      const { data, error } = await anonClient().from(view).select("*").limit(1);
      expect(error !== null || (data ?? []).length === 0).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  describe("anon cannot call the P4 RPCs", () => {
    const calls: [string, Record<string, unknown>][] = [
      ["top_person_matches", { p_name: "Anyone" }],
      ["top_event_matches", { p_name: "Any expo", p_year: 2027 }],
      ["add_mention", { p_entity_kind: "account", p_raw_text: "Any agency" }],
      ["link_mention", { p_mention_id: ZERO, p_target_id: ZERO }],
      ["dismiss_mention", { p_mention_id: ZERO, p_reason: "x" }],
      ["create_event_series", { p_name: "Any expo" }],
      ["create_edition", { p_series_id: ZERO, p_edition_label: "2030" }],
    ];

    it.each(calls)("%s is refused", async (fn, args) => {
      const { data, error } = await loose(anonClient()).rpc(fn, args);
      expect(error).not.toBeNull();
      expect(data).toBeNull();
    });
  });
});
