import { createHash } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  addEvidence,
  addItem,
  cleanupRun,
  created,
  expectData,
  loose,
  newAccount,
  newClaim,
  newPerson,
  readClaim,
  runDbTests,
  serviceClient,
  signInAs,
  token,
  userIdOf,
  type Db,
} from "./helpers";

/**
 * S-local-11: sources that are not web pages (pasted text, files, team notes).
 * Internal addresses, same text twice = same item, team notes Primary and
 * signed (S-local-81, owner 19 Nov 2026; were always Weak), the event path
 * (mention → series → edition → appearance) from a pasted text, a team-note
 * fact that is Verified on its own, and a Weak-only fact that an approver sets
 * Verified by hand, after which create_champion works.
 */

const hashOf = (text: string) => createHash("sha256").update(text, "utf8").digest("hex");
const address = (kind: string, hash: string) => `secura://${kind}/${hash}`;

const mine = { champions: new Set<string>(), appearances: new Set<string>() };

async function addText(db: Db, kind: "pasted_text" | "team_note" | "file", text: string, tier: "primary" | "strong" | "weak" = "strong") {
  const hash = hashOf(text);
  const res = await db.rpc("add_source_item", {
    p_url: address(kind, hash),
    p_normalized_url: address(kind, hash),
    p_content_hash: hash,
    p_tier: tier,
    p_capture_kind: kind,
    p_captured_from: kind === "team_note" ? "Seen by our team" : "Event app agenda",
    p_title: `${kind} ${token()}`,
    ...(kind === "file" ? { p_file_path: `files/${hash}.pdf`, p_file_type: "application/pdf" } : {}),
  });
  const row = expectData(res, `add_source_item ${kind}`)[0];
  if (!row) throw new Error("no row");
  created.items.add(row.item_id);
  return row;
}

describe.skipIf(!runDbTests)("S-local-11: non-web sources", () => {
  let member: Db;
  let approver: Db;

  beforeAll(async () => {
    member = await signInAs("member");
    approver = await signInAs("approver");
  });

  afterAll(async () => {
    const svc = loose(serviceClient());
    if (mine.champions.size) {
      await svc.from("audit_log").delete().in("entity_id", [...mine.champions]);
      await svc.from("champion").delete().in("id", [...mine.champions]);
    }
    if (mine.appearances.size) {
      await svc.from("audit_log").delete().in("entity_id", [...mine.appearances]);
      await svc.from("event_appearance").delete().in("id", [...mine.appearances]);
    }
    await cleanupRun();
  }, 60_000);

  it("pasted text gets an internal address; the same text twice is the same item", async () => {
    const text = `Commercial UAV Expo ${token()} speakers: Captain ${token()}`;
    const first = await addText(member, "pasted_text", text);
    const again = await addText(member, "pasted_text", text);
    expect(first.created).toBe(true);
    expect(again.created).toBe(false);
    expect(again.item_id).toBe(first.item_id);
    const row = expectData(
      await member.from("source_item").select("capture_kind, captured_from, url, tier").eq("id", first.item_id).single(),
      "read item",
    );
    expect(row).toMatchObject({ capture_kind: "pasted_text", captured_from: "Event app agenda", tier: "strong" });
    expect(row.url.startsWith("secura://pasted_text/")).toBe(true);
  });

  it("a non-web source must use its own internal address", async () => {
    const hash = hashOf(`wrong ${token()}`);
    const { error } = await member.rpc("add_source_item", {
      p_url: `https://expo.example/${token()}`,
      p_normalized_url: `https://expo.example/${token()}`,
      p_content_hash: hash,
      p_tier: "strong",
      p_capture_kind: "pasted_text",
    });
    expect(error?.code).toBe("22023");
  });

  it("a team note is Primary (S-local-81), never the agency's own page, and signed by its author", async () => {
    const row = await addText(member, "team_note", `Met her at booth ${token()}`, "weak");
    const item = expectData(
      await member.from("source_item").select("tier, is_primary_publisher, written_by").eq("id", row.item_id).single(),
      "read note",
    );
    expect(item).toEqual({ tier: "primary", is_primary_publisher: false, written_by: await userIdOf("member") });
  });

  it("a team note needs a signed-in author (the service key cannot write one)", async () => {
    const hash = hashOf(`job note ${token()}`);
    const { error } = await serviceClient().rpc("add_source_item", {
      p_url: address("team_note", hash),
      p_normalized_url: address("team_note", hash),
      p_content_hash: hash,
      p_tier: "weak",
      p_capture_kind: "team_note",
    });
    expect(error?.code).toBe("42501");
  });

  it("a file source needs its stored path and type", async () => {
    const row = await addText(member, "file", `Agenda ${token()}`);
    const item = expectData(await member.from("source_item").select("file_path, file_type").eq("id", row.item_id).single(), "read file");
    expect(item.file_type).toBe("application/pdf");
    const hash = hashOf(`no path ${token()}`);
    const { error } = await member.rpc("add_source_item", {
      p_url: address("file", hash),
      p_normalized_url: address("file", hash),
      p_content_hash: hash,
      p_tier: "strong",
      p_capture_kind: "file",
    });
    expect(error?.code).toBe("23514");
  });

  it("source items stay immutable, including the new columns", async () => {
    const row = await addText(member, "pasted_text", `Immutable ${token()}`);
    const { error } = await serviceClient().from("source_item").update({ captured_from: "changed" }).eq("id", row.item_id);
    expect(error?.message).toMatch(/immutable/);
  });

  it("pasted text → event name → series + edition → appearance, with lineage", async () => {
    const series = `Expo ${token()}`;
    const text = `Speakers at the ${series} 2026 include our drone lead.`;
    const item = await addText(member, "pasted_text", text);
    const person = await newPerson(member);

    const mention = expectData(
      await member.rpc("add_mention", {
        p_entity_kind: "event",
        p_raw_text: `${series} 2026`,
        p_source_item_id: item.item_id,
        p_context: { year: 2026 },
      }),
      "add_mention",
    )[0];
    if (!mention) throw new Error("no mention");
    created.mentions.add(mention.mention_id);

    const seriesId = expectData(await member.rpc("create_event_series", { p_name: series, p_cadence: "annual" }), "series");
    created.eventSeries.add(seriesId);
    const editionId = expectData(
      await member.rpc("create_edition", { p_series_id: seriesId, p_edition_label: "2026", p_year: 2026, p_mention_id: mention.mention_id }),
      "edition",
    );
    created.editions.add(editionId);

    const m = expectData(await member.from("mention").select("resolution, resolved_edition_id, source_item_id").eq("id", mention.mention_id).single(), "mention");
    expect(m).toEqual({ resolution: "created", resolved_edition_id: editionId, source_item_id: item.item_id });

    const appearance = expectData(
      await member.rpc("add_appearance", { p_person_id: person, p_edition_id: editionId, p_role: "speaker" }),
      "appearance",
    );
    mine.appearances.add(appearance);
    const profile = expectData(
      await member.from("v_champion_profile").select("item_kind, item_id").eq("person_id", person),
      "profile",
    );
    expect(profile).toContainEqual({ item_kind: "appearance", item_id: appearance });
  });

  it("a fact backed only by a signed team note is Verified (S-local-81); a champion can be created from it", async () => {
    const account = await newAccount(member);
    const person = await newPerson(member);
    const note = await addText(member, "team_note", `Captain leads the drone unit; met at booth ${token()}`);
    const claim = await newClaim(member, {
      p_claim_type: "person_role",
      p_subject_account_id: account,
      p_subject_person_id: person,
      p_value: { roleTitle: "Drone unit lead", proofType: "speaking" },
    });
    await addEvidence(member, claim, note.item_id, "supports", "Captain leads the drone unit");
    expect((await readClaim(member, claim)).confidence).toBe("verified");
    const champion = expectData(
      await member.rpc("create_champion", { p_person_id: person, p_agency_account_id: account, p_evidence_claim_id: claim }),
      "create_champion",
    );
    mine.champions.add(champion);
    expect(champion).toMatch(/^[0-9a-f-]{36}$/);
  });

  it("a fact backed only by a Weak source stays Single weak source until an approver sets it Verified (S-local-11 override kept)", async () => {
    const account = await newAccount(member);
    const person = await newPerson(member);
    const weak = await addItem(member, `s11/weak-host/${token()}`, "weak"); // a host the owner listed as Weak
    const claim = await newClaim(member, {
      p_claim_type: "person_role",
      p_subject_account_id: account,
      p_subject_person_id: person,
      p_value: { roleTitle: "Drone unit lead", proofType: "speaking" },
    });
    await addEvidence(member, claim, weak.item_id, "supports", "Captain leads the drone unit");
    expect((await readClaim(member, claim)).confidence).toBe("single_weak_source");

    const refused = await member.rpc("create_champion", { p_person_id: person, p_agency_account_id: account, p_evidence_claim_id: claim });
    expect(refused.error?.hint).toBe("not_confirmed");

    const memberOverride = await member.rpc("set_confidence_override", { p_claim_id: claim, p_override: "verified", p_reason: "met in person" });
    expect(memberOverride.error?.code).toBe("42501");

    const override = await approver.rpc("set_confidence_override", { p_claim_id: claim, p_override: "verified", p_reason: "Our team met her at the expo" });
    expect(override.error).toBeNull();
    const champion = expectData(
      await member.rpc("create_champion", { p_person_id: person, p_agency_account_id: account, p_evidence_claim_id: claim }),
      "create_champion",
    );
    mine.champions.add(champion);
    expect(champion).toMatch(/^[0-9a-f-]{36}$/);
  });
});
