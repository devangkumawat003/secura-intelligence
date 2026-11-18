import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { DEFAULT_FUTURE_INTENT_PHRASES, DFR_STAGES, futureIntentPhrases, type DfrStage } from "@/modules/claims";
import { DEFAULT_LEAD_PARAMS, dockLiveProblem, leadCandidate, type LeadMissingPart } from "@/modules/leads";
import { addEvidence, addItem, anonClient, cleanupRun, expectData, loose, newAccount, newClaim, newPerson, readClaim, runDbTests, serviceClient, setScore, signInAs, token, type Db } from "./helpers";

/**
 * S-local-64 (owner, 18 Nov 2026): the MQL gate checks the DJI dock fact's stage and age.
 * - A planned dock ("will install a DJI Dock") is refused (hint dji_dock_not_live), so is a dock at Dock stage Intent.
 * - A dock whose newest proof page is 30 months old, or undated, is refused (hint dji_dock_too_old).
 * - A dock at Dock stage Pilot with a recent page qualifies.
 * - Parity: lead_dock_problem ↔ dockLiveProblem, has_future_intent_words ↔ futureIntentPhrases,
 *   v_lead_board.missing ↔ leadCandidate, and rule_version 'lead' ↔ DEFAULT_LEAD_PARAMS.
 */

const isoDay = (d: Date) => d.toISOString().slice(0, 10);
const monthsAgo = (n: number) => {
  const d = new Date();
  d.setUTCMonth(d.getUTCMonth() - n);
  return isoDay(d);
};
const TODAY = isoDay(new Date());

describe.skipIf(!runDbTests)("S-local-64 lead gate: DJI dock stage and age", { timeout: 180_000 }, () => {
  let member: Db;
  let approver: Db;
  const svc = serviceClient();

  beforeAll(async () => {
    [member, approver] = await Promise.all([signInAs("member"), signInAs("approver")]);
  }, 30_000);

  afterAll(async () => {
    await cleanupRun();
  }, 180_000);

  async function agency(): Promise<string> {
    const id = await newAccount(member);
    expect((await member.rpc("set_dfr_profile", { p_account_id: id, p_agency_type: "police_local" })).error).toBeNull();
    await setScore(member, id);
    return id;
  }

  /** A Verified DJI dock fact of the agency (Primary page), with the quote and the page's publish date given. */
  // (The event-date fallback is covered by the table test: an event date needs its stated words, claim_date_has_words.)
  async function dock(accountId: string, quote: string, published: string | undefined): Promise<string> {
    const claim = await newClaim(member, { p_claim_type: "dock_deployment", p_subject_account_id: accountId, p_value: { vendor: "DJI", model: "Dock 3", count: 1 } });
    const page = await addItem(member, `s64/dock/${token()}`, "primary", undefined, published);
    await addEvidence(member, claim, page.item_id, "supports", quote);
    expect((await readClaim(member, claim)).confidence).toBe("verified");
    return claim;
  }

  /** A Verified stage fact about the dock (value.scope = dock), so the account's Dock stage is `stage`. */
  async function dockStageFact(accountId: string, stage: DfrStage): Promise<void> {
    const claim = await newClaim(member, { p_claim_type: "stage", p_subject_account_id: accountId, p_stage: stage, p_program: "dfr", p_value: { scope: "dock" } });
    const page = await addItem(member, `s64/stage/${token()}`, "primary", undefined, TODAY);
    await addEvidence(member, claim, page.item_id, "supports", `Stage words ${token()}`);
  }

  /** A contact with status Champion, a current job verified today. */
  async function champion(accountId: string): Promise<string> {
    const personId = await newPerson(member);
    const job = expectData(await member.rpc("add_employment", { p_person_id: personId, p_account_id: accountId, p_title: "Captain" }), "add_employment");
    expect((await member.rpc("verify_employment", { p_employment_id: job, p_reason: "checked on the agency website" })).error).toBeNull();
    const role = await newClaim(member, { p_claim_type: "person_role", p_subject_account_id: accountId, p_subject_person_id: personId, p_value: { roleTitle: "Drone program lead", proofType: "quoted" } });
    const page = await addItem(member, `s64/role/${token()}`, "primary", undefined, TODAY);
    await addEvidence(member, role, page.item_id, "supports", "Captain X leads our drone program.");
    const championId = expectData(await member.rpc("create_champion", { p_person_id: personId, p_agency_account_id: accountId, p_evidence_claim_id: role }), "create_champion");
    expect((await member.rpc("set_contact_status", { p_champion_id: championId, p_status: "champion" })).error).toBeNull();
    return championId;
  }

  const qualify = (accountId: string, championId: string, dockClaimId: string) =>
    approver.rpc("qualify_lead", { p_account_id: accountId, p_champion_id: championId, p_dock_claim_id: dockClaimId });

  // Seeded once: each case is one agency with one dock fact and one champion.
  type Case = { name: string; quote: string; published?: string; stage?: DfrStage; want: LeadMissingPart | null };
  const CASES: Case[] = [
    { name: "planned dock (\"will install\")", quote: "The agency will install a DJI Dock 3 next spring.", published: TODAY, want: "dji_dock_not_live" },
    { name: "planned in Dutch (\"zal\")", quote: "Het DJI dock zal geïnstalleerd worden op het dak.", published: TODAY, want: "dji_dock_not_live" },
    { name: "30-month-old proof", quote: "The agency operates one DJI Dock 3.", published: monthsAgo(30), want: "dji_dock_too_old" },
    { name: "undated proof, no event date", quote: "The agency operates one DJI Dock 3.", want: "dji_dock_too_old" },
    { name: "Dock stage Pilot, recent proof", quote: "The agency is trialling one DJI Dock 3.", published: monthsAgo(3), stage: "pilot", want: null },
    { name: "Dock stage Intent", quote: "The agency operates one DJI Dock 3.", published: TODAY, stage: "intent", want: "dji_dock_not_live" },
    { name: "Dock stage Procurement", quote: "The agency operates one DJI Dock 3.", published: TODAY, stage: "procurement", want: "dji_dock_not_live" },
    { name: "no Dock stage, present wording, recent proof", quote: "The agency operates one DJI Dock 3.", published: monthsAgo(20), want: null },
  ];
  const seeded: Array<Case & { account: string; dock: string; champion: string }> = [];

  beforeAll(async () => {
    for (const c of CASES) {
      const account = await agency();
      const d = await dock(account, c.quote, c.published);
      if (c.stage) await dockStageFact(account, c.stage);
      seeded.push({ ...c, account, dock: d, champion: await champion(account) });
    }
    // The Dock stage is read from the precomputed profile: rebuild it once for the seeded stage facts.
    expect((await member.rpc("refresh_account_profile")).error).toBeNull();
  }, 170_000);

  it("anon cannot call lead_dock_problem", async () => {
    const { data, error } = await loose(anonClient()).rpc("lead_dock_problem", { p_claim_id: "00000000-0000-0000-0000-000000000000" });
    expect(error !== null || data === null).toBe(true);
  });

  it("rule_version 'lead' holds the owner's params and the app's stage-word list", async () => {
    const row = expectData(await svc.from("rule_version").select("params").eq("rule", "lead").eq("program", "dfr").is("valid_to", null).order("version", { ascending: false }).limit(1).single(), "lead rule");
    const params = row.params as { dockMaxMonths: number; dockStages: string[]; futureIntentPhrases: string[] };
    expect(params.dockMaxMonths).toBe(DEFAULT_LEAD_PARAMS.dockMaxMonths);
    expect(params.dockStages).toEqual(DEFAULT_LEAD_PARAMS.dockStages);
    expect(params.futureIntentPhrases).toEqual([...DEFAULT_FUTURE_INTENT_PHRASES]);
  });

  it.each(CASES.map((c) => [c.name, c] as const))("qualify_lead: %s", async (_n, c) => {
    const s = seeded.find((x) => x.name === c.name);
    if (!s) throw new Error(`not seeded: ${c.name}`);
    const res = await qualify(s.account, s.champion, s.dock);
    if (c.want === null) {
      expect(res.error).toBeNull();
      expect(res.data).toBeTruthy();
    } else {
      expect(res.error?.hint).toBe(c.want);
    }
  });

  it("parity: lead_dock_problem = dockLiveProblem and v_lead_board.missing = leadCandidate on the same rows", async () => {
    const accounts = seeded.map((s) => s.account);
    const docks = seeded.map((s) => s.dock);
    const [profiles, claims, proofs] = await Promise.all([
      member.from("v_dfr_account_profile").select("account_id, dock_stage, tier").in("account_id", accounts),
      member.from("claim").select("id, event_date").in("id", docks),
      member.from("claim_evidence").select("claim_id, quote, source_item(publish_date)").eq("stance", "supports").in("claim_id", docks),
    ]);
    const stageOf = new Map(expectData(profiles, "profiles").map((p) => [p.account_id, p.dock_stage as DfrStage | null]));
    const eventOf = new Map(expectData(claims, "claims").map((c) => [c.id, c.event_date]));
    const proofRows = expectData(proofs, "proofs") as unknown as Array<{ claim_id: string; quote: string; source_item: { publish_date: string | null } }>;
    const day = (iso: string | null | undefined) => (iso ? new Date(`${iso.slice(0, 10)}T00:00:00Z`) : null);
    const now = new Date();
    for (const s of seeded) {
      const stage = stageOf.get(s.account) ?? null;
      if (stage !== null) expect(DFR_STAGES).toContain(stage);
      expect(stage).toBe(s.stage ?? null);
      const input = { proofs: proofRows.filter((p) => p.claim_id === s.dock).map((p) => ({ quote: p.quote, publishDate: day(p.source_item.publish_date) })), eventDate: day(eventOf.get(s.dock)) };
      const ts = dockLiveProblem(input, stage, now);
      const res = await member.rpc("lead_dock_problem", { p_claim_id: s.dock });
      expect(res.error).toBeNull();
      expect({ case: s.name, problem: res.data ?? null }).toEqual({ case: s.name, problem: ts });
      expect(ts).toBe(s.want);
    }

    // The board: a qualified account is an MQL (missing []); the others miss only the dock part.
    const rows = expectData(await member.from("v_lead_board").select("account_id, missing, lead_state, dock_claim_id").in("account_id", accounts), "v_lead_board");
    for (const s of seeded) {
      const row = rows.find((r) => r.account_id === s.account);
      expect(row, s.name).toBeDefined();
      if (!row) continue;
      if (s.want === null) {
        expect(row.lead_state).toBe("mql");
      } else {
        expect({ case: s.name, missing: row.missing, state: row.lead_state }).toEqual({ case: s.name, missing: [s.want], state: "one_step_away" });
        expect(row.dock_claim_id).toBe(s.dock);
      }
      const ts = leadCandidate({
        agencyAccountId: s.account,
        dockClaims: [{ id: s.dock, subjectAccountId: s.account, confidence: "verified", value: { vendor: "DJI" }, proofs: proofRows.filter((p) => p.claim_id === s.dock).map((p) => ({ quote: p.quote, publishDate: day(p.source_item.publish_date) })), eventDate: day(eventOf.get(s.dock)) }],
        champions: [{ id: s.champion, contactStatus: "champion", emails: [], employment: { endDate: null, lastVerifiedAt: now }, accountSuppressed: false }],
        tier: 1,
        dockStage: stageOf.get(s.account) ?? null,
        now,
      });
      expect(ts.missing).toEqual(s.want === null ? [] : [s.want]);
    }
  });

  it("parity: has_future_intent_words = futureIntentPhrases", async () => {
    const samples = [
      "The police will install a DJI Dock 3.",
      "The police operate a DJI Dock 3.",
      "Het DJI dock zal geïnstalleerd worden.",
      "Die Polizei wird künftig eine DJI Dock nutzen.",
      "La police prévoit un DJI Dock.",
      "Willow Street station has a DJI Dock.",
      "«Will» the dock come?",
      "Politiet skal kjøpe DJI Dock 3.",
      "Полиция will use it",
      "DJI Dock 2 ist im Einsatz.",
      "planned",
      "unplanned maintenance on the DJI Dock",
    ];
    for (const text of samples) {
      const sql = expectData(await member.rpc("has_future_intent_words", { p_text: text, p_phrases: [...DEFAULT_FUTURE_INTENT_PHRASES] }), "has_future_intent_words");
      expect({ text, future: sql }).toEqual({ text, future: futureIntentPhrases(text).length > 0 });
    }
  });
});
