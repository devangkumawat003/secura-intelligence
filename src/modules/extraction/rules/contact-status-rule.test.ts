import { describe, expect, it } from "vitest";
import {
  jobCheckFact,
  jobNeedsCheck,
  matchHeadTitle,
  ruleReason,
  spokeAtDroneEvent,
  suggestContactStatus,
  type CurrentContact,
  type StatusAccount,
  type StatusFact,
} from "./contact-status-rule";

const NOW = new Date("2026-11-19T12:00:00Z");
const police: StatusAccount = { agencyType: "police_local", name: "Politiezone CARMA", countryCode: "BE" };
const fire: StatusAccount = { agencyType: "fire", name: "Brandweer Zone Oost", countryCode: "BE" };
const muni: StatusAccount = { agencyType: "municipality", name: "Gmina Lipowa", countryCode: "PL" };

describe("rule 9.6 › matchHeadTitle (titles from saved pages, 19 Nov 2026)", () => {
  const cases: Array<[string, StatusAccount, string | null, boolean?]> = [
    // heads, as written on the pages we hold
    ["korpschef", police, "korpschef"],
    ["Korpschef Politiezone KOUTER", police, "korpschef"],
    ["korpschef a.i", police, "korpschef"],
    ["adjunct-korpschef", police, "korpschef", true],
    ["waarnemend zonechef", police, "zonechef", true],
    ["chef de corps de la zone de police", police, "chef de corps"],
    ["Chief Constable", police, "chief constable"],
    ["Deputy Chief Constable", police, "chief constable", true],
    ["Met Commissioner", police, "commissioner"],
    ["Polizeipräsident", { agencyType: "police_national", name: "Polizei Hamburg", countryCode: "DE" }, "polizeipräsident"],
    ["der stellvertretende Leiter der Feuerwehr Essen", { agencyType: "fire", name: "Feuerwehr Essen", countryCode: "DE" }, "leiter der feuerwehr", true],
    ["Oberbranddirektor", { agencyType: "fire", name: "Feuerwehr München", countryCode: "DE" }, "oberbranddirektor"],
    ["zonecommandant", fire, "zonecommandant"],
    ["commandant", fire, "commandant"],
    ["Brannsjef", { agencyType: "fire", name: "Bergen brannvesen", countryCode: "NO" }, "brannsjef"],
    ["varabrannsjef", { agencyType: "fire", name: "Bergen brannvesen", countryCode: "NO" }, "varabrannsjef", true],
    ["daglig leder og brannsjef i Salten Brann IKS", { agencyType: "fire", name: "Salten Brann IKS", countryCode: "NO" }, "daglig leder"],
    ["Wójt Gminy Lipowa", muni, "wójt"],
    ["komendant główny Państwowej Straży Pożarnej", { agencyType: "fire", name: "Państwowa Straż Pożarna", countryCode: "PL" }, "komendant główny"],
    ["Prezes", { agencyType: "fire", name: "Ochotnicza Straż Pożarna w Kłodawie", countryCode: "PL" }, "prezes"],
    ["Beredskabschef (Chief Fire Officer)", { agencyType: "fire", name: "Beredskab Øst", countryCode: "DK" }, "chief fire officer"],
    ["lögreglustjóri", { agencyType: "police_local", name: "Lögreglan á Suðurnesjum", countryCode: "IS" }, "lögreglustjóri"],
    ["policijos generalinis komisaras", { agencyType: "police_national", name: "Lietuvos policija", countryCode: "LT" }, "policijos generalinis komisaras"],
    ["CEO Port of Antwerp-Bruges", { agencyType: "port_authority", name: "Port of Antwerp-Bruges", countryCode: "BE" }, "ceo"],
    ["jefe de la Policía Local de Sant Josep", { agencyType: "police_local", name: "Policía Local de Sant Josep", countryCode: "ES" }, "jefe de la policía local"],
    ["Förbundsdirektör", { agencyType: "fire", name: "Räddningstjänsten Syd", countryCode: "SE" }, "förbundsdirektör"],
    ["politidirektør", { agencyType: "police_national", name: "Politidirektoratet", countryCode: "NO" }, "politidirektør"],
    ["politidirektør", { agencyType: "police_local", name: "Københavns Politi", countryCode: "DK" }, "politidirektør"],
    // not heads
    ["politidirektør", { agencyType: "police_local", name: "Oslo politidistrikt", countryCode: "NO" }, null],
    ["Prezes", { agencyType: "fire", name: "Komenda Miejska PSP", countryCode: "PL" }, null],
    ["Assistant Chief Constable", police, null],
    ["Assistant Commissioner", police, null],
    ["Vagthavende brandchef", { agencyType: "fire", name: "Beredskab Øst", countryCode: "DK" }, null],
    ["ancien chef de corps de la police du Val de l'Escaut", police, null],
    ["hoofdinspecteur", police, null],
    ["commissaris", police, null],
    ["commissaire divisionnaire", police, null],
    ["Chief Drone Pilot", police, null],
    ["Leiter Verkehrspolizei", police, null],
    ["Projektleiter", fire, null],
    ["woordvoerder", police, null],
    ["Seksjonssjef", police, null],
    ["Basiscommandant", { agencyType: "ministry_of_defence", name: "Defensie", countryCode: "NL" }, null],
    ["commandant de brigade", police, null],
    ["Operations Director", { agencyType: "airport_operator", name: "Avinor", countryCode: "NO" }, null],
    ["burgemeester", police, null], // a mayor heads a municipality, not a police zone
    // spot-check 19 Nov 2026: German fire ranks, not the head (Munich's head is the Oberbranddirektor)
    ["Leitender Branddirektor bei der Feuerwehr München", { agencyType: "fire", name: "Feuerwehr München", countryCode: "DE" }, null],
    ["Branddirektor", { agencyType: "fire", name: "Feuerwehr Köln", countryCode: "DE" }, null],
    // dry run 19 Nov 2026: a region's head inside a national agency, a department head inside a regional government
    ["Regionpolischef Polisregion Nord", { agencyType: "police_national", name: "Swedish Police Authority", countryCode: "SE" }, null],
    ["Regionpolischef", { agencyType: "police_local", name: "Polisregion Syd", countryCode: "SE" }, "regionpolischef"],
    ["direttore generale PC di Regione Calabria", { agencyType: "regional_government", name: "Calabria Region", countryCode: "IT" }, null],
    ["rikspolischef", { agencyType: "police_national", name: "Swedish Police Authority", countryCode: "SE" }, "rikspolischef"],
    ["Zastępca Komendanta Głównego PSP", { agencyType: "fire", name: "State Fire Service Headquarters", countryCode: "PL" }, "zastępca komendanta głównego", true],
    ["Vice-Mayor of the City of Antwerp and President of the board of directors of Port of Antwerp-Bruges", { agencyType: "port_authority", name: "Port of Antwerp-Bruges", countryCode: "BE" }, null],
    ["vice questore", { agencyType: "police_local", name: "Questura di Roma", countryCode: "IT" }, null],
    ["pelastuspäällikkö", { agencyType: "fire", name: "Helsingin pelastuslaitos", countryCode: "FI" }, null],
    ["", police, null],
  ];
  it.each(cases)("%s at %o → %s", (title, account, phrase, deputy) => {
    const m = matchHeadTitle(title, account);
    expect(m?.phrase ?? null).toBe(phrase);
    if (phrase) expect(m?.deputy).toBe(deputy === true);
  });
});

const fact = (over: Partial<StatusFact>): StatusFact => ({
  claimId: "c1",
  type: "person_role",
  confidence: "verified",
  live: true,
  roleTitle: "korpschef",
  championRole: null,
  summary: null,
  date: "2026-06-01",
  checkDate: "2026-06-01",
  quotes: ["The korpschef leads the zone's drone team."],
  ...over,
});
const job = { employmentId: "e1", endDate: null, lastVerifiedAt: null };
const none: CurrentContact | null = null;

describe("rule 9.6 › spokeAtDroneEvent (owner, 18 Nov 2026: speaking is thought leadership)", () => {
  const cases: Array<[string, string | null, boolean]> = [
    ['Speaker at DroneExpo 2026 (Madrid, 6 Nov 2026): "El ecosistema de drones de Sant Josep"', "2026-11-06", true],
    ["Panellist at the UAS Summit on BVLOS for police", "2026-03-01", true],
    ["Speaker at the TOPR international drone workshops (Zakopane, 23–25 May 2025)", "2024-10-01", false], // over 24 months
    ["Speaker at the annual fire officers' congress", "2026-03-01", false], // no drone words
    ["Leader of the Croatian RRTUAS (drone) team at the EU MODEX exercise", "2026-01-23", false], // did not speak
    ["Speaker at NL Drone Dag", null, false], // no date
  ];
  it.each(cases)("%s (%s) → %s", (summary, date, ok) => {
    expect(spokeAtDroneEvent({ type: "appearance", summary, date }, NOW)).toBe(ok);
  });
});

describe("rule 9.6 › suggestContactStatus", () => {
  type Case = [string, Parameters<typeof suggestContactStatus>[0], string | null, string];
  const base = { facts: [fact({})], job, account: police, current: none, personBlocked: false, now: NOW };
  const cases: Case[] = [
    ["head title on a Verified role fact → Decision maker", base, "decision_maker", "head_title"],
    ["head title on a Likely role fact → Decision maker", { ...base, facts: [fact({ confidence: "likely" })] }, "decision_maker", "head_title"],
    ["head title on a single weak source → none", { ...base, facts: [fact({ confidence: "single_weak_source" })] }, null, "no_basis"],
    ["archived fact → none", { ...base, facts: [fact({ live: false })] }, null, "no_basis"],
    ["running the programme, Verified → Champion", { ...base, facts: [fact({ roleTitle: "hoofdinspecteur", championRole: "running" })] }, "champion", "running"],
    [
      "running, but no words show drone work → falls back to the head title (spot-check: Brandweerzone Rivierenland)",
      { ...base, facts: [fact({ roleTitle: "zonecommandant", championRole: "running", quotes: ["“Ons geëngageerde brandweerteam staat de klok rond in voor de veiligheid van 422.000 inwoners”, zegt zonecommandant Bert Michielsen."] })], account: fire },
      "decision_maker",
      "head_title",
    ],
    [
      "running, drone work only in the job title → Champion (spot-check: Netherlands Police)",
      { ...base, job: { ...job, title: "Projectleider Pilot Automatische Drone" }, facts: [fact({ roleTitle: "Projectleider", championRole: "running", quotes: ["Projectleider Remco Aagtjes is sinds de start van de pilot betrokken bij het project"] })] },
      "champion",
      "running",
    ],
    [
      "running, BVLOS lead → Champion (spot-check: Hampshire Constabulary)",
      { ...base, facts: [fact({ roleTitle: "Pilot and NPCC Project Lead", championRole: "running", quotes: ["Chris Stagg … is the NPCC BVLOS Project Lead."] })] },
      "champion",
      "running",
    ],
    ["running, only Likely → none (the Champion guard needs Verified)", { ...base, facts: [fact({ roleTitle: "hoofdinspecteur", championRole: "running", confidence: "likely" })] }, null, "no_basis"],
    ["running + head title → Champion wins", { ...base, facts: [fact({}), fact({ claimId: "c2", roleTitle: "korpschef", championRole: "running" })] }, "champion", "running"],
    [
      "Verified appearance as a drone speaker → Champion",
      { ...base, facts: [fact({ type: "appearance", roleTitle: null, summary: "Speaker at DroneExpo 2026: the police drone project", date: "2026-11-06" })] },
      "champion",
      "speaker",
    ],
    ["job ended → none", { ...base, job: { ...job, endDate: "2026-01-31" } }, null, "no_current_job"],
    ["job ends next year → still current", { ...base, job: { ...job, endDate: "2027-06-30" } }, "decision_maker", "head_title"],
    ["no job at the account → none", { ...base, job: null }, null, "no_current_job"],
    ["middle manager → none", { ...base, facts: [fact({ roleTitle: "hoofdinspecteur" })] }, null, "no_basis"],
    ["blocked person → none", { ...base, personBlocked: true }, null, "blocked"],
    ["a person set Drone advocate → their value stands", { ...base, current: { status: "drone_advocate", origin: "manual", reviewedByPerson: false } }, null, "set_by_person"],
    ["a person undid or kept an automatic status → final", { ...base, current: { status: null, origin: null, reviewedByPerson: true } }, null, "decided_by_person"],
    ["Not relevant set by the AI → never changed", { ...base, current: { status: "not_relevant", origin: "ai", reviewedByPerson: false } }, null, "not_relevant"],
    ["already Champion → never downgraded", { ...base, current: { status: "champion", origin: "rule", reviewedByPerson: false } }, null, "already_set"],
    ["already Decision maker by the rule → nothing to do", { ...base, current: { status: "decision_maker", origin: "rule", reviewedByPerson: false } }, null, "already_set"],
    [
      "Decision maker by the rule, now a running fact → upgraded to Champion",
      { ...base, facts: [fact({ championRole: "running" })], current: { status: "decision_maker", origin: "rule", reviewedByPerson: false } },
      "champion",
      "running",
    ],
    ["Drone advocate from an AI suggestion → upgraded", { ...base, current: { status: "drone_advocate", origin: "ai", reviewedByPerson: false } }, "decision_maker", "head_title"],
    ["mayor at a municipality → Decision maker", { ...base, account: muni, facts: [fact({ roleTitle: "Wójt Gminy Lipowa" })] }, "decision_maker", "head_title"],
  ];
  it.each(cases)("%s", (_label, input, status, why) => {
    const s = suggestContactStatus(input);
    expect(s.status).toBe(status);
    expect(s.status ? (s as { why: string }).why : (s as { why: string }).why).toBe(why);
  });

  it("names the fact it rests on, newest first", () => {
    const s = suggestContactStatus({ ...base, facts: [fact({ claimId: "old", date: "2025-01-01" }), fact({ claimId: "new", date: "2026-09-01" })] });
    expect(s.status && s.basisClaimId).toBe("new");
    if (s.status) expect(ruleReason(s)).toBe('Set automatically: the job title on the proof page names the head of the agency ("korpschef")');
  });
});

describe("rule 9.12 › job check from the newest dated proof (S-local-61)", () => {
  it.each([
    [null, true],
    ["2025-10-01T00:00:00Z", true],
    ["2026-01-01T00:00:00Z", false],
  ] as const)("last checked %s → needs a check %s", (at, needs) => {
    expect(jobNeedsCheck(at, NOW)).toBe(needs);
  });

  it.each([
    ["newest dated fact within 12 months", [fact({ claimId: "a", checkDate: "2026-02-01" }), fact({ claimId: "b", checkDate: "2026-08-01" })], "b"],
    ["only an old page → none", [fact({ checkDate: "2024-08-01" })], null],
    ["no page date → none", [fact({ checkDate: null })], null],
    ["sources disagree → not used", [fact({ checkDate: "2026-08-01", confidence: "sources_disagree" })], null],
    ["future page date → not used", [fact({ checkDate: "2027-01-01" })], null],
  ] as const)("%s", (_label, facts, claimId) => {
    expect(jobCheckFact(facts, NOW)?.claimId ?? null).toBe(claimId);
  });
});
