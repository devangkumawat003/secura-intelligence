import { describe, expect, it } from "vitest";
import {
  allowedPrecisions,
  dateAtPrecision,
  foldForMatch,
  isBareDate,
  isRelativeDateWords,
  parseStatedDate,
  statedDateMatches,
  valueInWords,
} from "./grounding";

describe("parseStatedDate: dates stated in the words (S-local-12)", () => {
  it.each([
    // English
    ["June 18, 2026", "2026-06-18", "day"],
    ["18 June 2026", "2026-06-18", "day"],
    ["on the 18th of June 2026", "2026-06-18", "day"],
    ["August 14, 2026", "2026-08-14", "day"],
    ["Aug. 14th 2026", "2026-08-14", "day"],
    ["May of 2024", "2024-05-01", "month"],
    ["beginning in May 2026", "2026-05-01", "month"],
    ["since Sept 2025 the unit", "2025-09-01", "month"],
    ["in 2026", "2026-01-01", "year"],
    ["early 2025", "2025-01-01", "year"],
    ["Q3 2025", "2025-01-01", "year"],
    // Portuguese
    ["18 de junho de 2026", "2026-06-18", "day"],
    ["em março de 2025", "2025-03-01", "month"],
    ["em marco de 2025", "2025-03-01", "month"],
    ["set. 2024", "2024-09-01", "month"],
    ["out. 2024", "2024-10-01", "month"],
    // Spanish
    ["el 3 de febrero de 2026", "2026-02-03", "day"],
    ["en septiembre de 2024", "2024-09-01", "month"],
    ["desde diciembre 2023", "2023-12-01", "month"],
    // French
    ["le 1er mai 2026", "2026-05-01", "day"],
    ["14 août 2026", "2026-08-14", "day"],
    ["14 AOUT 2026", "2026-08-14", "day"],
    ["en février 2025", "2025-02-01", "month"],
    ["depuis févr. 2025", "2025-02-01", "month"],
    // German
    ["am 18. Juni 2026", "2026-06-18", "day"],
    ["im Juni 2024", "2024-06-01", "month"],
    ["seit März 2023", "2023-03-01", "month"],
    ["seit Maerz 2023", "2023-03-01", "month"],
    ["Jänner 2025", "2025-01-01", "month"],
    // Dutch
    ["sinds maart 2024", "2024-03-01", "month"],
    ["op 5 mei 2025", "2025-05-05", "day"],
    ["mrt 2024", "2024-03-01", "month"],
    // Norwegian / Danish / Swedish
    ["i mars 2025", "2025-03-01", "month"],
    ["sommeren 2020", "2020-01-01", "year"],
    ["fra desember 2024", "2024-12-01", "month"],
    ["i marts 2025", "2025-03-01", "month"],
    ["sedan maj 2023", "2023-05-01", "month"],
    ["den 7 augusti 2024", "2024-08-07", "day"],
    // Italian
    ["dal 12 gennaio 2026", "2026-01-12", "day"],
    ["a maggio 2025", "2025-05-01", "month"],
    // Numeric
    ["18.06.2026", "2026-06-18", "day"],
    ["03.04.2026", "2026-04-03", "day"],
    ["18/06/2026", "2026-06-18", "day"],
    ["06/18/2026", "2026-06-18", "day"],
    ["05/05/2026", "2026-05-05", "day"],
    ["2026-06-18", "2026-06-18", "day"],
    ["2026-06", "2026-06-01", "month"],
    // Several dates: the first one
    ["In May 2024 a pilot, deployed on 18 June 2026", "2024-05-01", "month"],
    // Relative words do not hide a real date
    ["now, since March 2024", "2024-03-01", "month"],
  ] as const)("%s → %s (%s)", (words, date, precision) => {
    const r = parseStatedDate(words);
    expect(r).toMatchObject({ eventDate: date, precision });
  });

  it.each([
    ["", "empty"],
    ["   ", "empty"],
    ["now", "relative"],
    ["Politiet bruker nå droner", "relative"],
    ["nu", "relative"],
    ["derzeit", "relative"],
    ["aktuell im Einsatz", "relative"],
    ["currently operating", "relative"],
    ["recently", "relative"],
    ["nylig", "relative"],
    ["today", "relative"],
    ["yesterday", "relative"],
    ["on Thursday", "relative"],
    ["last week", "relative"],
    ["this summer", "relative"],
    ["voortaan", "relative"],
    ["heute", "relative"],
    ["actuellement", "relative"],
    ["atualmente", "relative"],
    ["18 June", "no_year"],
    ["in June", "no_year"],
    ["den 18. juni", "no_year"],
    ["drones", "no_date"],
    ["03/04/2026", "ambiguous"],
    ["12/11/2026", "ambiguous"],
    ["31 June 2026", "not_a_real_date"],
    ["30.02.2026", "not_a_real_date"],
  ] as const)("%j → none (%s)", (words, reason) => {
    expect(parseStatedDate(words)).toEqual({ none: reason });
  });

  it("numbers that are not years are not dates", () => {
    expect(parseStatedDate("2,500 flights")).toEqual({ none: "no_date" });
    expect(parseStatedDate("12000 hours")).toEqual({ none: "no_date" });
    expect(parseStatedDate("€1.990")).toEqual({ none: "no_date" });
  });

  it("returns the exact words the date was read from", () => {
    const r = parseStatedDate("Seit dem 18. Juni 2026 fliegen die Drohnen.");
    expect(r).toMatchObject({ matched: "18. Juni 2026" });
    const pt = parseStatedDate("Desde março de 2025, a GNR");
    expect(pt).toMatchObject({ matched: "março de 2025" });
  });

  it("English words that look like month abbreviations need their dot", () => {
    expect(parseStatedDate("they set 2024 targets")).toMatchObject({ precision: "year" });
    expect(parseStatedDate("rolled out 2024 drones")).toMatchObject({ precision: "year" });
  });
});

describe("statedDateMatches / precision", () => {
  it.each([
    ["18 June 2026", "2026-06-18", "day", true],
    ["18 June 2026", "2026-06-01", "month", true],
    ["18 June 2026", "2026-01-01", "year", true],
    ["June 2026", "2026-06-18", "day", false],
    ["June 2026", "2026-07-01", "month", false],
    ["now", "2026-07-01", "month", false],
  ] as const)("%s as %s (%s) → %s", (words, date, precision, ok) => {
    expect(statedDateMatches(words, date, precision)).toBe(ok);
  });

  it("allowedPrecisions never finer than the words", () => {
    expect(allowedPrecisions("day")).toEqual(["day", "month", "year"]);
    expect(allowedPrecisions("month")).toEqual(["month", "year"]);
    expect(allowedPrecisions("year")).toEqual(["year"]);
  });

  it("dateAtPrecision cuts a date", () => {
    expect(dateAtPrecision("2026-06-18", "month")).toBe("2026-06-01");
    expect(dateAtPrecision("2026-06-18", "year")).toBe("2026-01-01");
    expect(dateAtPrecision("2026-06-18", "day")).toBe("2026-06-18");
  });
});

describe("isRelativeDateWords", () => {
  it.each([
    ["now", true],
    ["nå", true],
    ["Vi bruker nå droner", true],
    ["derzeit", true],
    ["on Thursday", true],
    ["last week", true],
    ["aujourd'hui", true],
    ["l’année dernière", true],
    ["18 June 2026", false],
    ["Dock 3", false],
    ["nao", false],
    ["snow", false],
  ] as const)("%s → %s", (words, expected) => {
    expect(isRelativeDateWords(words)).toBe(expected);
  });
});

describe("valueInWords", () => {
  it.each([
    // numbers: digits
    ["number", 3, "three DJI Docks", true],
    ["number", 3, "3 DJI Docks", true],
    ["number", 1200, "1,200 flights", true],
    ["number", 1200, "1.200 Flüge", true],
    ["number", 1200, "1 200 vols", true],
    ["number", 4, "3 DJI Docks", false],
    // numbers: words
    ["number", 3, "tre droner", true],
    ["number", 2, "to droner", true],
    ["number", 2, "deployed to the station", false],
    ["number", 4, "fire droner", true],
    ["number", 4, "the fire service has drones", false],
    ["number", 3, "drei Docks", true],
    ["number", 5, "vijf docks", true],
    ["number", 6, "seis drones", true],
    ["number", 2, "dois drones", true],
    ["number", 2, "deux drones", true],
    ["number", 12, "zwölf Drohnen", true],
    ["number", 17, "dix-sept drones", true],
    ["number", 20, "twenty docks", true],
    ["number", "3", "three docks", true],
    // vendor / model text
    ["text", "DJI", "DJIs Dock 3", true],
    ["text", "Dock 3", "DJIs Dock 3", true],
    ["text", "Dock 3", "DJI Dock 30", false],
    ["text", "Dock3", "DJI Dock 3", true],
    ["text", "Dock 2", "dji-dock-2 station", true],
    ["text", "DJI", "Skydio X10", false],
    ["text", "Santarém", "base em Santarem", true],
    ["text", "", "anything", false],
    // person names
    ["name", "Ana Sousa", "Comandante Ana Sousa disse", true],
    ["name", "Ana Sousa", "Comandante Sousa disse", false],
    ["name", "John Smith", "Jon Smith said", false],
    ["name", "José Martín", "jose martin", true],
    ["name", "Lars Hansen", "Lars Hansens drone team", true],
  ] as const)("%s %j in %j → %s", (kind, value, words, expected) => {
    expect(valueInWords(kind, value, words)).toBe(expected);
  });
});

describe("foldForMatch / valueInWords: names in every script (18 Nov 2026)", () => {
  const rows: [string, "name" | "text", string, string, boolean][] = [
    ["Greek name in Greek words", "name", "Χρίστος Μαραγκός", "Ο Αρχηγός Χρίστος Μαραγκός δήλωσε", true],
    ["Greek name in capitals", "name", "Χρίστος Μαραγκός", "ΧΡΙΣΤΟΣ ΜΑΡΑΓΚΟΣ, ΑΡΧΗΓΟΣ", true],
    ["another Greek name is not this one", "name", "Παναγιώτης Λιασίδης", "Ο Αρχηγός Χρίστος Μαραγκός δήλωσε", false],
    ["Cyrillic name", "name", "Іван Петренко", "начальник Іван Петренко повідомив", true],
    ["Cyrillic й is a letter, not an accent", "name", "Мий", "директор Мии сказал", false],
    ["Turkish name", "name", "Mehmet Hilmi Güler", "Başkanı Dr. Mehmet Hilmi Güler açıkladı", true],
    ["Cyrillic site text", "text", "Бургас", "две станции в Бургас и Варна", true],
  ];
  it.each(rows)("%s", (_n, kind, value, words, want) => expect(valueInWords(kind, value, words)).toBe(want));

  it("keeps non-Latin letters and never folds a non-blank text to empty", () => {
    expect(foldForMatch("Αστυνομία Κύπρου")).toBe("αστυνομια κυπρου");
    expect(foldForMatch("ГЛАВНА ДИРЕКЦИЯ")).toBe("главна дирекция");
    expect(foldForMatch("Χρίστος")).not.toBe(foldForMatch("Νίκος"));
    expect(foldForMatch("★")).toBe("★");
    expect(foldForMatch("  ")).toBe("");
  });

  it("Latin folding is unchanged", () => {
    expect(foldForMatch("DJIs Dock 3 — Politiet Sør-Øst")).toBe("djis dock 3 politiet sor ost");
    expect(foldForMatch("Straße, Ærø")).toBe("strasse aero");
  });
});

describe("parseStatedDate: month names in every language we read (remediation plan Phase 7, 19 Nov 2026)", () => {
  it.each([
    // [language, words, eventDate, precision]
    ["tr", "14 Nisan 2026'da İstanbul'da", "2026-04-14", "day"],
    ["tr", "Ağustos 2025 itibarıyla", "2025-08-01", "month"],
    ["tr", "3 Şubat 2026 tarihinde", "2026-02-03", "day"],
    ["pl", "14 kwietnia 2026 r.", "2026-04-14", "day"],
    ["pl", "w październiku 2025", "2025-10-01", "month"],
    ["cs", "14. dubna 2026", "2026-04-14", "day"],
    ["cs", "v červenci 2025", "2025-07-01", "month"],
    ["sk", "14. apríla 2026", "2026-04-14", "day"],
    ["sk", "v septembri 2025", "2025-09-01", "month"],
    ["hu", "2026. április 14-én", "2026-04-14", "day"],
    ["hu", "2026. május 3.", "2026-05-03", "day"],
    ["ro", "14 aprilie 2026", "2026-04-14", "day"],
    ["hr", "14. travnja 2026.", "2026-04-14", "day"],
    ["hr", "u svibnju 2025", "2025-05-01", "month"],
    ["sl", "14. aprila 2026", "2026-04-14", "day"],
    ["sl", "julija 2025", "2025-07-01", "month"],
    ["sr", "14. marta 2026", "2026-03-14", "day"],
    ["bg", "14 април 2026 г.", "2026-04-14", "day"],
    ["bg", "през юни 2025", "2025-06-01", "month"],
    ["uk", "15 березня 2026", "2026-03-15", "day"],
    ["el", "14 Απριλίου 2026", "2026-04-14", "day"],
    ["el", "14 Μαΐου 2026", "2026-05-14", "day"],
    ["fi", "14. huhtikuuta 2026", "2026-04-14", "day"],
    ["fi", "kesäkuussa 2025", "2025-06-01", "month"],
    ["et", "14. aprillil 2026", "2026-04-14", "day"],
    ["lv", "2026. gada 14. aprīlī", "2026-04-14", "day"],
    ["lv", "2025. gada jūnijā", "2025-06-01", "month"],
    ["lt", "2026 m. balandžio 14 d.", "2026-04-14", "day"],
    ["lt", "2025 m. birželio mėn.", "2025-06-01", "month"],
  ])("%s: %s", (_lang, words, eventDate, precision) => {
    expect(parseStatedDate(words)).toMatchObject({ eventDate, precision });
  });

  it("a month word that names different months reads as its year only (listopad: Nov in pl/cs, Oct in hr)", () => {
    expect(parseStatedDate("14. listopada 2026")).toMatchObject({ eventDate: "2026-01-01", precision: "year" });
    expect(statedDateMatches("14. listopada 2026", "2026-11-14", "day")).toBe(false);
    expect(statedDateMatches("14. listopada 2026", "2026-01-01", "year")).toBe(true);
  });

  it("no year in the words → no date, whatever the language", () => {
    expect(parseStatedDate("Dron 14 Nisan'da uçtu")).toEqual({ none: "no_year" });
    expect(parseStatedDate("14 kwietnia")).toEqual({ none: "no_year" });
    expect(parseStatedDate("balandžio 14 d.")).toEqual({ none: "no_year" });
  });

  it("a year-first date needs its year mark and a lower-case month (not an English sentence break)", () => {
    expect(parseStatedDate("by 2026. April saw the first flights")).toMatchObject({ eventDate: "2026-01-01", precision: "year" });
    expect(parseStatedDate("in 2026 may be extended")).toMatchObject({ eventDate: "2026-01-01", precision: "year" });
  });

  it("English and German dates read as before", () => {
    expect(parseStatedDate("Launched on June 18, 2026")).toMatchObject({ eventDate: "2026-06-18", precision: "day" });
    expect(parseStatedDate("am 18. Juni 2026")).toMatchObject({ eventDate: "2026-06-18", precision: "day" });
    expect(parseStatedDate("The mail 2026 campaign")).toMatchObject({ precision: "year" });
  });
});

describe("isBareDate: words that are only a date never date a fact (remediation plan Phase 7)", () => {
  it.each([
    ["October 19, 2026", true],
    ["Published 3 May 2026", true],
    ["Monday, October 19, 2026", true],
    ["Veröffentlicht am 14.04.2026", true],
    ["Stand: 14.04.2026, 10:30 Uhr", true],
    ["2026", true],
    ["May 8, 2026 - Red Deer, Alberta", true],
    ["OSLO – 14. april 2026", true],
    ["Launched on June 18, 2026", false],
    ["in Calgary, August 2025, the force launched drones", false],
    ["beginning in May 2026", false],
    ["Seit 2021 nutzt sie Drohnen", false],
    ["14 Nisan 2026'da DJI Dock 3 kurdu", false],
    ["no date here", false],
  ])("%s → %s", (words, bare) => {
    expect(isBareDate(words)).toBe(bare);
  });
});
