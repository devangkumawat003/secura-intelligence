import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { loadPersonCandidates, resolvePagePerson } from "@/modules/extraction/server/page-names";
import { addItem, addMention, cleanupRun, created, expectData, newAccount, newPerson, runDbTests, serviceClient, signInAs, token, type Db } from "./helpers";

/**
 * S-local-71 (remediation plan Phase 3 item 5): a people suggestion whose person we do not hold waits under the
 * person's mention; linking or creating the person moves it, dismissing the name rejects it. Two waiting people with
 * the same value stay two rows. The reader's match rule links a name only within the account (or a linked parent /
 * unit in the same country); a namesake at another agency gets a mention, never the facts.
 */
describe.skipIf(!runDbTests)("S-local-71 people wait for their name", { timeout: 120_000 }, () => {
  let member: Db;
  const svc = serviceClient();

  beforeAll(async () => {
    member = await signInAs("member");
  }, 30_000);
  afterAll(async () => {
    await cleanupRun();
  }, 120_000);

  async function waiting(name: string, value: unknown = { proofType: "quoted" }) {
    const agency = await newAccount(member);
    const page = await addItem(member, `s71/${token()}`, "strong");
    const mentionId = await addMention(page.item_id, name, "person");
    const answer = expectData(
      await svc.rpc("propose_answer", {
        p_account_id: agency,
        p_question: "people",
        p_field: "proofType",
        p_value: value as never,
        p_words: name,
        p_source_item_id: page.item_id,
        p_quote_start: 0,
        p_quote_end: name.length,
        p_origin: "import",
        p_person_mention_id: mentionId,
      }),
      "propose waiting",
    );
    return { agency, page: page.item_id, mentionId, answer };
  }
  const row = async (id: string) =>
    expectData(await svc.from("research_answer").select("person_id, person_mention_id, status, reason, reason_note").eq("id", id).single(), "row");

  it("a waiting row keeps its account and the person's name, with no person", async () => {
    const w = await waiting(`Kari ${token()}`);
    const r = await row(w.answer);
    expect([r.person_id, r.person_mention_id, r.status]).toEqual([null, w.mentionId, "proposed"]);
  });

  it("refuses an account mention as the person's name", async () => {
    const agency = await newAccount(member);
    const page = await addItem(member, `s71/${token()}`, "strong");
    const accountMention = await addMention(page.item_id, `Police ${token()}`);
    const { error } = await svc.rpc("propose_answer", { p_account_id: agency, p_question: "people", p_field: "proofType", p_value: { proofType: "quoted" }, p_words: "x", p_source_item_id: page.item_id, p_quote_start: 0, p_quote_end: 1, p_origin: "import", p_person_mention_id: accountMention });
    expect(error?.code).toBe("22023");
  });

  it("two waiting people with the same value on one page stay two rows", async () => {
    const agency = await newAccount(member);
    const page = await addItem(member, `s71/${token()}`, "strong");
    const ids: string[] = [];
    for (const name of [`Anna ${token()}`, `Berit ${token()}`]) {
      const m = await addMention(page.item_id, name, "person");
      ids.push(expectData(await svc.rpc("propose_answer", { p_account_id: agency, p_question: "people", p_field: "proofType", p_value: { proofType: "quoted" }, p_words: name, p_source_item_id: page.item_id, p_quote_start: 0, p_quote_end: 1, p_origin: "import", p_person_mention_id: m }), "propose"));
    }
    expect(new Set(ids).size).toBe(2);
  });

  it("link_mention gives the waiting rows the person", async () => {
    const w = await waiting(`Linked ${token()}`);
    const person = await newPerson(member);
    expect((await member.rpc("link_mention", { p_mention_id: w.mentionId, p_target_id: person })).error).toBeNull();
    expect((await row(w.answer)).person_id).toBe(person);
  });

  it("create_person from the mention gives the waiting rows the new person", async () => {
    const name = `Created ${token()}`;
    const w = await waiting(name);
    const person = expectData(await member.rpc("create_person", { p_full_name: name, p_country_code: "ZZ", p_mention_id: w.mentionId }), "create_person");
    created.persons.add(person);
    expect((await row(w.answer)).person_id).toBe(person);
  });

  it("dismiss_mention rejects the waiting rows", async () => {
    const w = await waiting(`Noise ${token()}`);
    expect((await member.rpc("dismiss_mention", { p_mention_id: w.mentionId, p_reason: "not a person" })).error).toBeNull();
    const r = await row(w.answer);
    expect([r.status, r.reason]).toEqual(["rejected", "irrelevant"]);
  });

  it("the match rule: same account → link; a namesake at another agency → a mention, never a link", async () => {
    const name = `Ola ${token()} Nordmann`;
    const here = await newAccount(member, { country: "NO" });
    const elsewhere = await newAccount(member, { country: "NO" });
    const person = await newPerson(member, name);
    expectData(await member.rpc("add_employment", { p_person_id: person, p_account_id: elsewhere, p_title: "Inspector" }), "job elsewhere");
    const page = await addItem(member, `s71/${token()}`, "strong");
    const pageText = `Politioverbetjent ${name} leder droneenheten.`;

    const atOther = await resolvePagePerson(svc, { itemId: page.item_id, pageText, name, accountId: here, people: await loadPersonCandidates(svc, here) });
    expect(atOther.kind).toBe("waiting");
    if (atOther.kind === "waiting") created.mentions.add(atOther.mentionId);

    const atOwn = await resolvePagePerson(svc, { itemId: page.item_id, pageText, name, accountId: elsewhere, people: await loadPersonCandidates(svc, elsewhere) });
    expect(atOwn).toEqual({ kind: "person", personId: person });
  });

  it("the match rule: a unit of this account in the same country → link", async () => {
    const name = `Unit ${token()} Person`;
    const parent = await newAccount(member, { country: "NO" });
    const unit = await newAccount(member, { country: "NO" });
    expect((await svc.from("account").update({ parent_account_id: parent }).eq("id", unit)).error).toBeNull();
    const person = await newPerson(member, name);
    expectData(await member.rpc("add_employment", { p_person_id: person, p_account_id: unit, p_title: "Pilot" }), "job at unit");
    const page = await addItem(member, `s71/${token()}`, "strong");
    const got = await resolvePagePerson(svc, { itemId: page.item_id, pageText: `${name} flies the drone.`, name, accountId: parent, people: await loadPersonCandidates(svc, parent) });
    expect(got).toEqual({ kind: "person", personId: person });
  });
});
