import { describe, expect, it } from "vitest";
import {
  allowedPrecisions,
  dateAtPrecision,
  foldForMatch,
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
