import { describe, expect, it } from "vitest";
import { AUTO_ACCEPT_POLICY, contactStatusEligibility, dockRowsProblem, factEligibility, isGenericAgencyName, jobCheckFromPage, looksLikeDock, nameAutoLink, undoRatePause, type AutoAcceptPolicy, type FactCandidate } from "./auto-accept";

const stageWords = "De politie zet sinds maart een drone in bij zoekacties.";
const base: FactCandidate = { origin: "ai", accountId: "a1", question: "stage", verdict: "ok", conflicting: false, buildable: true, hasPage: true, personId: null, rows: [{ field: "stage", value: "deployed", words: stageWords }], stage: "deployed" };
const dockWords = "De politie gebruikt een DJI Dock 2 op het dak.";
const dockBase: FactCandidate = { ...base, question: "dock", rows: [{ field: "model", value: "Dock 2", words: dockWords }], dockWords, dockModel: "Dock 2", stage: null };
/** The dock rules as they will be once the owner lets docks be accepted automatically. */
const docksOn: AutoAcceptPolicy = { personOnlyQuestions: [], namesPersonOnly: true };
/** The policy before the owner's later 19 Nov decision: docks and names by a person, second reader's finds unchecked. */
const strict: AutoAcceptPolicy = { personOnlyQuestions: ["dock"], namesPersonOnly: true, acceptSecondReaderFinds: false };

describe("factEligibility (decision 23: which AI suggestions are accepted automatically)", () => {
  it.each<[string, Partial<FactCandidate>, ReturnType<typeof factEligibility>]>([
    ["AI stage, second reader agrees", {}, { ok: true }],
    // Owner plan "accept only rows the second reader checked" (19 Nov 2026): no verdict, or a row the second reader
    // found itself and nobody checked, waits for a person.
    ["AI stage, a row not checked by the second reader", { verdict: null }, { ok: false, why: "not_checked", detail: "unchecked" }],
    ["found by the second reader (missed): accepted under the owner's later 19 Nov policy", { verdict: "missed" }, { ok: true }],
    ["second reader says wrong", { verdict: "wrong" }, { ok: false, why: "second_reader_disagrees" }],
    ["second reader says not supported", { verdict: "not_supported" }, { ok: false, why: "second_reader_disagrees" }],
    ["a person's own suggestion", { origin: "manual" }, { ok: false, why: "not_ai" }],
    ["an import row", { origin: "import" }, { ok: false, why: "not_ai" }],
    ["parked under a name (no account)", { accountId: null }, { ok: false, why: "no_account" }],
    ["disagrees with an accepted fact", { conflicting: true }, { ok: false, why: "conflict" }],
    ["does not build into a fact", { buildable: false }, { ok: false, why: "not_buildable" }],
    ["page no longer there", { hasPage: false }, { ok: false, why: "no_page" }],
    ["people with no person (Who is this?)", { question: "people", personId: null }, { ok: false, why: "no_person" }],
    ["people with a person", { question: "people", personId: "p1", rows: [{ field: "role", value: "drone pilot", words: "Jan Peeters, drone pilot" }] }, { ok: true }],
    ["a date alone", { question: "date" }, { ok: false, why: "date_only" }],
    ["stage words name no drone", { rows: [{ field: "stage", value: "ended", words: "Postępowanie/cześć postępowania zakończyła się unieważnieniem" }], stage: "ended" }, { ok: false, why: "stage_words", detail: "no_drone_named" }],
    ["stage with no words given", { rows: [], stage: "deployed" }, { ok: false, why: "stage_words", detail: "no_drone_named" }],
    ["a trial accepted as Deployed", { rows: [{ field: "stage", value: "deployed", words: "Die Feuerwehr testet seit Mai eine Drohne." }], stage: "deployed" }, { ok: false, why: "stage_words", detail: "overstated" }],
    ["the date is the article's publish time", { date: { words: "14:44, 09 Jun 2026Updated 14:48, 09 Jun 2026", eventDate: "2026-06-09", precision: "day" } }, { ok: false, why: "date_words", detail: "publish_time" }],
    ["a date stated in the sentence", { date: { words: "Sinds maart 2026 zet de politie een drone in.", eventDate: "2026-03-01", precision: "month" } }, { ok: true }],
    ["money for drones: not stage-guarded", { question: "money", rows: [{ field: "tender.title", value: "Levering van drones", words: "Levering van drones" }], stage: null }, { ok: true }],
    ["money: Oslo's window cleaning by drone", { question: "money", rows: [{ field: "tender.title", value: "Facade and window cleaning with drones", words: "Title: Facade and window cleaning with drones" }], stage: null, pageUrl: "https://ted.europa.eu/en/notice/-/detail/114697-2026", notice: { subject: "Facade and window cleaning with drones", cpvCodes: ["90911300"] } }, { ok: false, why: "money_words", detail: "other_use" }],
    ["money: a police helicopter tender", { question: "money", rows: [{ field: "tender.title", value: "Submission «Polizeihelikopter 2.0»", words: "Title: Submission «Polizeihelikopter 2.0»" }], stage: null }, { ok: false, why: "money_words", detail: "aircraft" }],
    ["money: a notice for drones by its subject", { question: "money", rows: [{ field: "tender.reference", value: "214436-2024", words: "TED notice 214436-2024 (can-standard)" }], stage: null, pageUrl: "https://ted.europa.eu/en/notice/-/detail/214436-2024", notice: { subject: "Unmanned Aircraft Systems <2kg", cpvCodes: ["34711200"] } }, { ok: true }],
  ])("%s", (_name, patch, expected) => {
    expect(factEligibility({ ...base, ...patch })).toEqual(expected);
  });
});

describe("owner policy (19 Nov 2026, later): docks, names and the second reader's finds are accepted, with Undo", () => {
  it("the live policy accepts docks and links names", () => {
    expect(AUTO_ACCEPT_POLICY.personOnlyQuestions).not.toContain("dock");
    expect(AUTO_ACCEPT_POLICY.namesPersonOnly).toBe(false);
    expect(AUTO_ACCEPT_POLICY.acceptSecondReaderFinds).toBe(true);
  });
  it("a dock fact that passes every check is accepted", () => {
    expect(factEligibility(dockBase)).toEqual({ ok: true });
  });
  it("under the stricter policy a dock fact waits for a person and a second reader's find is not checked", () => {
    expect(factEligibility(dockBase, strict)).toEqual({ ok: false, why: "person_only" });
    expect(factEligibility({ ...base, verdict: "missed" }, strict)).toEqual({ ok: false, why: "not_checked", detail: "found_by_second_reader" });
  });
  it("with docks allowed, the same dock fact passes", () => {
    expect(factEligibility(dockBase, docksOn)).toEqual({ ok: true });
  });
});

describe("dock rows one by one (the preview's wrong dock accepts, 19 Nov 2026)", () => {
  const reutlingen = [
    { field: "model", value: "Matrice 4TD", words: "Drohne DJI Dock 3 & Matrice 4TD" },
    { field: "count", value: 2, words: "Seit dem 14.10.2026 kommen deshalb im Landkreis Reutlingen für 12 Monate zwei Drohnen zum Einsatz." },
    { field: "vendor", value: "Skyflow Network GmbH", words: "durch speziell geschulte Drohnenpilotinnen und -piloten der Firma Skyflow Network GmbH, dem beauftragten Dienstleister." },
  ];
  const durham = [
    { field: "vendor", value: "DJI", words: "Using the DJI Dock 2, staff launched the drone directly from the site." },
    { field: "model", value: "DJI Dock 2", words: "Using the DJI Dock 2, staff launched the drone directly from the site." },
    { field: "site", value: "Morrison Busty low-carbon depot", words: "Durham County Council has adopted advanced drone technology to inspect over 5,000 solar panels at the Morrison Busty low-carbon depot in the UK." },
  ];
  it.each<[string, { field: string; value: unknown; words: string }[], string | null]>([
    ["8 DE Reutlingen: two drones given as a dock count", reutlingen.slice(0, 2), "the count's own words name no dock (a count of drones)"],
    ["9 DE Reutlingen: the contracted service provider as the maker", [reutlingen[0]!, reutlingen[2]!], "Skyflow Network GmbH runs or sells drones; it is not the dock maker"],
    ["10 GB Durham: where the inspection was flown as the dock site", durham, "the site's own words name no dock"],
    ["a dock count whose words name the docks", [{ field: "count", value: 3, words: "Die Polizei betreibt drei Drohnenstationen (DJI Dock 3)." }], null],
    ["a dock site named with the dock", [{ field: "site", value: "the fire station roof", words: "A DJI Dock 3 is installed on the fire station roof." }], null],
  ])("%s", (_n, rows, expected) => {
    expect(dockRowsProblem(rows)).toBe(expected);
  });
  it("with docks allowed, the Reutlingen and Durham groups are still refused", () => {
    const words = (rows: { words: string }[]) => rows.map((r) => r.words).join(" \n ");
    expect(factEligibility({ ...dockBase, rows: reutlingen, dockWords: words(reutlingen), dockModel: "Matrice 4TD" }, docksOn)).toMatchObject({ ok: false, why: "not_a_dock" });
    expect(factEligibility({ ...dockBase, rows: durham, dockWords: words(durham), dockModel: "DJI Dock 2" }, docksOn)).toMatchObject({ ok: false, why: "not_a_dock" });
  });
});

describe("contactStatusEligibility", () => {
  const ok = { origin: "ai" as const, accountId: "a1", personId: "p1", verdict: null, status: "decision_maker" };
  it.each<[string, Partial<typeof ok> & { status?: unknown }, boolean]>([
    ["AI decision maker", {}, true],
    ["AI champion", { status: "champion" }, true],
    ["not relevant is never proposed by the reader", { status: "not_relevant" }, false],
    ["no person", { personId: null as unknown as string }, false],
    ["flagged", { verdict: "wrong" as unknown as null }, false],
    ["manual", { origin: "manual" as unknown as "ai" }, false],
  ])("%s", (_n, patch, expected) => {
    expect(contactStatusEligibility({ ...ok, ...patch }).ok).toBe(expected);
  });
});

describe("jobCheckFromPage (verified only from a dated page within 12 months)", () => {
  const now = new Date("2026-11-18T12:00:00Z");
  it.each<[string | null, boolean]>([
    ["2026-11-01", true],
    ["2025-11-19", true],
    ["2025-11-17", false],
    ["2027-03-01", false],
    [null, false],
    ["not a date", false],
  ])("%s → %s", (date, expected) => {
    expect(jobCheckFromPage(date, now)).toBe(expected);
  });
});

describe("nameAutoLink (exactly one ≥ 0.6 in the same country, not blocked, never decided by a person)", () => {
  const c = (accountId: string, score: number, country: string | null = "BE") => ({ accountId, score, country });
  it.each<[string, Parameters<typeof nameAutoLink>[0], ReturnType<typeof nameAutoLink>]>([
    ["one strong match, same country", { mentionCountry: "be", blocked: false, decidedByPerson: false, candidates: [c("a", 0.82), c("b", 0.45)] }, { link: true, accountId: "a" }],
    ["same account through two aliases", { mentionCountry: "BE", blocked: false, decidedByPerson: false, candidates: [c("a", 0.7), c("a", 0.9)] }, { link: true, accountId: "a" }],
    ["exactly 0.6 counts", { mentionCountry: "BE", blocked: false, decidedByPerson: false, candidates: [c("a", 0.6)] }, { link: true, accountId: "a" }],
    ["two strong matches", { mentionCountry: "BE", blocked: false, decidedByPerson: false, candidates: [c("a", 0.8), c("b", 0.7)] }, { link: false, why: "several_matches" }],
    ["only weak matches (review band)", { mentionCountry: "BE", blocked: false, decidedByPerson: false, candidates: [c("a", 0.59)] }, { link: false, why: "no_match" }],
    ["no candidate: a new agency stays for a person", { mentionCountry: "BE", blocked: false, decidedByPerson: false, candidates: [] }, { link: false, why: "no_match" }],
    ["strong match in another country", { mentionCountry: "BE", blocked: false, decidedByPerson: false, candidates: [c("a", 0.9, "NL")] }, { link: false, why: "other_country" }],
    ["strong match with no country", { mentionCountry: "BE", blocked: false, decidedByPerson: false, candidates: [c("a", 0.9, null)] }, { link: false, why: "other_country" }],
    ["name with no country never links", { mentionCountry: null, blocked: false, decidedByPerson: false, candidates: [c("a", 1)] }, { link: false, why: "no_country" }],
    ["blocked name", { mentionCountry: "BE", blocked: true, decidedByPerson: false, candidates: [c("a", 1)] }, { link: false, why: "blocked" }],
    ["a person dismissed or undid it before", { mentionCountry: "BE", blocked: false, decidedByPerson: true, candidates: [c("a", 1)] }, { link: false, why: "decided_by_person" }],
  ])("%s", (_n, input, expected) => {
    expect(nameAutoLink(input)).toEqual(expected);
  });
});

describe("undoRatePause (undo > 30% of reviewed batches over 14 days)", () => {
  const now = new Date("2026-11-18T00:00:00Z");
  const params = { pauseAboveUndoRate: 0.3, pauseAfterDays: 14, pauseMinDecisions: 10 };
  const day = (d: number) => new Date(now.getTime() - d * 86_400_000).toISOString();
  const batches = (undone: number, kept: number, ageDays = 1) => [
    ...Array.from({ length: undone }, () => ({ reviewedAt: day(ageDays), state: "undone" as const })),
    ...Array.from({ length: kept }, () => ({ reviewedAt: day(ageDays), state: "kept" as const })),
  ];
  it.each<[string, ReturnType<typeof batches>, boolean, boolean]>([
    ["4 of 10 undone → pause", batches(4, 6), false, true],
    ["3 of 10 undone (exactly 30%) → no pause", batches(3, 7), false, false],
    ["too few reviewed", batches(5, 4), false, false],
    ["old reviews do not count", batches(8, 2, 20), false, false],
    ["already off", batches(10, 0), true, false],
  ])("%s", (_n, rows, off, expected) => {
    expect(undoRatePause(rows, params, now, off).pause).toBe(expected);
  });
});

describe("looksLikeDock (dry run 18 Nov 2026: drones proposed as DJI docks)", () => {
  it.each<[string, string, string | null, boolean]>([
    ["Dock 2 named, model Dock 2", "The police installed a DJI Dock 2 on the roof.", "Dock 2", true],
    ["drone-in-a-box, no model", "A drone-in-a-box system will fly from the station.", null, true],
    ["dock-only aircraft M4TD as the model, docking station in the words", "Twee Matrice 4TD drones met docking station.", "M4TD", true],
    ["an aircraft alone is not a dock (owner, 19 Nov 2026)", "De zone kocht twee Matrice 4TD drones.", "M4TD", false],
    ["Matrice 3TD alone, no model", "The force now flies a Matrice 3TD.", null, false],
    ["Air 3S with no dock words", "The unit bought a DJI Air 3S for training.", "Air3S", false],
    ["Mavic 3T with no dock words", "Les pompiers utilisent le DJI Mavic entreprise 3T.", "DJI Mavic entreprise 3T", false],
    ["Matrice 300 with no dock words", "A DJI Matrice 300 RTK was used in the search.", "DJI Matrice 300", false],
    ["dock named but the model is a drone", "Next to the DJI Dock 2 they also fly a Mavic 3T.", "Mavic 3T", false],
  ])("%s", (_, words, model, want) => {
    expect(looksLikeDock(words, model)).toBe(want);
  });

  it("a dock fact whose words name no dock waits for a person", () => {
    const w = "A DJI Matrice 300 RTK was used.";
    expect(factEligibility({ ...dockBase, rows: [{ field: "model", value: "DJI Matrice 300", words: w }], dockWords: w, dockModel: "DJI Matrice 300" }, docksOn)).toEqual({ ok: false, why: "not_a_dock" });
  });
  it("a stage fact is not held by the dock check", () => {
    expect(factEligibility({ ...base, question: "stage", dockWords: "", dockModel: null })).toEqual({ ok: true });
  });
});

describe("isGenericAgencyName (dry run 18 Nov 2026: 'brandweer' linked to one account)", () => {
  it.each<[string, boolean]>([
    ["brandweer", true],
    ["Belgische politie", true],
    ["the fire service", true],
    ["Police nationale", true],
    ["Brandweer Fluvia", false],
    ["Hulpverleningszone Kempen", false],
    ["Politiezone Antwerpen", false],
    ["Thames Valley Police", false],
  ])("%s → %s", (name, want) => {
    expect(isGenericAgencyName(name)).toBe(want);
  });

  it("a generic name never links, even with one strong same-country match", () => {
    expect(nameAutoLink({ rawText: "brandweer", mentionCountry: "BE", blocked: false, decidedByPerson: false, candidates: [{ accountId: "a1", score: 0.9, country: "BE" }] })).toEqual({ link: false, why: "generic_name" });
  });
});
