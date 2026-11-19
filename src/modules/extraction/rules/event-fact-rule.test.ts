import { describe, expect, it } from "vitest";
import { droneTalk, editionDay, planEventFact, titleNearName, type EventAppearanceInput, type EventEditionInput } from "./event-fact-rule";

const NOW = new Date("2026-11-19T12:00:00Z");

describe("S-local-97 › titleNearName (words from kept event appearances, 19 Nov 2026)", () => {
  const cases: Array<[string, string, string | null]> = [
    ["Gonçalo Reis Vice-Presidente da Câmara Municipal de Lisboa", "Gonçalo Reis", "Vice-Presidente da Câmara Municipal de Lisboa"],
    ["Welcome message from Cathal O’Donnell, Clinical Director, National Ambulance Service of Ireland", "Cathal O’Donnell", "Welcome message from Clinical Director"],
    ['"Gerade die ersten Minuten …", erklärt korpschef Jurgen Gouwy uit.', "Jurgen Gouwy", "erklärt korpschef uit."],
    // a list of people never lends one person's title to the next
    ["Zastępcy Komendanta Wojewódzkiego Policji w Rzeszowie - insp. Jacek Juwa oraz insp. Piotr Stępka, a także Komendanci", "Piotr Stępka", "a także Komendanci"],
    ["no such name here", "Jan Jansen", null],
    ["Marianne Schuurmans is sinds 10 juli 2019 burgemeester van gemeente Haarlemmermeer. Een gemeente met meer dan 167.000 inwoners", "Marianne Schuurmans", "is sinds 10 juli 2019 burgemeester van gemeente Haarlemmermeer"],
  ];
  it.each(cases)("%s / %s", (words, name, near) => {
    const got = titleNearName(words, name);
    if (near === null) expect(got).toBeNull();
    else expect(got).toContain(near.split(" ")[0]);
  });
});

describe("S-local-97 › editionDay", () => {
  it.each([
    [{ startDate: "2026-05-06", year: 2026 }, "2026-05-06"],
    [{ startDate: null, year: 2025 }, "2025-01-01"],
    [{ startDate: null, year: null }, null],
  ] as const)("%o → %s", (e, day) => expect(editionDay(e)).toBe(day));
});

const app = (over: Partial<EventAppearanceInput> = {}): EventAppearanceInput => ({
  id: "a1",
  role: "speaker",
  reviewStatus: "kept",
  topic: "Drones in de politiezone",
  words: "Jurgen Gouwy, korpschef van de politiezone Assenede-Evergem",
  sourceItemId: "p1",
  evidenceClaimId: null,
  ...over,
});
const edition: EventEditionInput = { startDate: "2026-03-13", year: 2026, label: "2026", city: "Gent", seriesName: "Politiecongres" };
const police = { id: "acc1", agencyType: "police_local", name: "Politiezone Assenede/Evergem", countryCode: "BE", isAgency: true };
const base: Parameters<typeof planEventFact>[0] = {
  appearance: app(),
  edition,
  person: { fullName: "Jurgen Gouwy", nativeName: null },
  jobs: [{ accountId: "acc1", startDate: null, endDate: null }],
  account: police,
  pageText: "Programma. Jurgen Gouwy, korpschef van de politiezone Assenede-Evergem. 10:00 Drones in de politiezone.",
  now: NOW,
};

describe("S-local-97 › planEventFact", () => {
  it("a drone talk by the head of the zone → a talk fact and a title fact", () => {
    const p = planEventFact(base);
    expect(p.ok).toBe(true);
    if (!p.ok) return;
    expect(p.accountId).toBe("acc1");
    expect(p.talk?.summary).toBe('Speaker at Politiecongres 2026 (Gent, 2026-03-13): "Drones in de politiezone"');
    expect(p.title?.phrase).toBe("korpschef");
  });

  it("a head's talk on another topic → only the title fact", () => {
    const p = planEventFact({ ...base, appearance: app({ topic: "Homelessness and the law" }), edition: { ...edition, seriesName: "Congress" } });
    expect(p.ok && p.talk === null && p.title?.phrase === "korpschef").toBe(true);
  });

  it("spot-check 19 Nov 2026: the title after the name wins over a neighbour's title before it (Galway)", () => {
    const words = "| 9:45 | Address of Chief Executives: Mr. Michael Owens, Deputy Chief Executive of Galway County Council Mr. Leonard Cleary, Chief Executive of Galway City Council |";
    const p = planEventFact({
      ...base,
      appearance: app({ words, topic: "Opening" }),
      person: { fullName: "Leonard Cleary", nativeName: null },
      account: { id: "acc1", agencyType: "municipality", name: "Galway City Council", countryCode: "IE", isAgency: true },
      edition: { ...edition, seriesName: "CFOA conference" },
      pageText: `x ${words} y`,
    });
    expect(p.ok && p.title).toEqual({ roleTitle: "Chief Executive of Galway City Council", phrase: "chief executive", deputy: false });
  });

  it("spot-check: markdown around a programme title is dropped (IFRE 2025)", () => {
    const words = "**nadbryg. Wojciech KRUCZEK** – Komendant Główny PSP";
    const p = planEventFact({
      ...base,
      appearance: app({ words, topic: "Otwarcie" }),
      person: { fullName: "Wojciech Kruczek", nativeName: null },
      account: { id: "acc1", agencyType: "fire", name: "State Fire Service Headquarters", countryCode: "PL", isAgency: true },
      edition: { ...edition, seriesName: "IFRE" },
      pageText: `x ${words} y`,
    });
    expect(p.ok && p.title?.roleTitle).toBe("Komendant Główny PSP");
  });

  it("spot-check: a company's speaker gets no fact (Securiton)", () => {
    const p = planEventFact({ ...base, account: { ...police, isAgency: false } });
    expect(p.ok ? "ok" : p.why).toBe("not_an_agency");
  });

  it("a drone talk by an inspector → only the talk fact", () => {
    const words = "Jurgen Gouwy, hoofdinspecteur droneteam";
    const p = planEventFact({ ...base, appearance: app({ words }), pageText: `x ${words} y` });
    expect(p.ok && p.talk !== null && p.title === null).toBe(true);
  });

  type Skip = [string, Partial<typeof base>, string];
  const skips: Skip[] = [
    ["pending row", { appearance: app({ reviewStatus: "pending" }) }, "not_kept"],
    ["attendee", { appearance: app({ role: "attendee" }) }, "not_a_talk"],
    ["no page", { appearance: app({ sourceItemId: null }) }, "no_page"],
    ["already proved", { appearance: app({ evidenceClaimId: "c9" }) }, "already_proved"],
    ["edition over 24 months ago", { edition: { ...edition, startDate: "2024-10-01" } }, "too_old"],
    ["edition over 12 months ahead", { edition: { ...edition, startDate: "2028-01-10" } }, "too_far_ahead"],
    ["no date at all", { edition: { ...edition, startDate: null, year: null } }, "no_date"],
    ["no current job", { jobs: [{ accountId: "acc1", startDate: null, endDate: "2025-12-31" }] }, "no_current_job"],
    ["job started after the talk", { jobs: [{ accountId: "acc1", startDate: "2026-06-01", endDate: null }] }, "no_current_job"],
    ["jobs at two accounts", { jobs: [{ accountId: "acc1", startDate: null, endDate: null }, { accountId: "acc2", startDate: null, endDate: null }] }, "several_jobs"],
    ["page text missing", { pageText: null }, "page_text_missing"],
    ["words not on the page", { pageText: "something else entirely" }, "words_not_on_page"],
    ["name not in the words", { person: { fullName: "Piet Peeters", nativeName: null } }, "name_not_in_words"],
    [
      "no drone topic and no head title",
      { appearance: app({ topic: "Budget", words: "Jurgen Gouwy, adviseur" }), pageText: "x Jurgen Gouwy, adviseur y", edition: { ...edition, seriesName: "Congress" } },
      "nothing_to_prove",
    ],
  ];
  it.each(skips)("%s → %s", (_label, over, why) => {
    const p = planEventFact({ ...base, ...over });
    expect(p.ok ? "ok" : p.why).toBe(why);
  });
});

describe("S-local-97 › droneTalk (spot-check 19 Nov 2026)", () => {
  it.each([
    [["Polisens drönargrupp och Drone in a Box"], true],
    [["El ecosistema de drones de Sant Josep"], true],
    [["UAS, espaces aériens et compétences militaires dans la lutte anti-drones"], false],
    [["The Power of Integration – Drone Detection and Robotics"], false],
    [["pilot of underwater drones (ROV's) for search and rescue"], false],
    [["Polismyndighetens UAS-verksamhet och counter-UAS", "drönargrupp"], true],
    [["Homelessness and the law"], false],
  ] as const)("%o → %s", (texts, ok) => expect(droneTalk(texts)).toBe(ok));
});
