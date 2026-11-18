import { describe, expect, it } from "vitest";
import { foldName } from "./name-fold";

describe("foldName (Unicode-aware name fold, Dock Radar namefold port)", () => {
  const rows: [string, string, string][] = [
    ["Latin accents dropped", "Tecnologías S.A.", "tecnologias s a"],
    ["curly apostrophe = straight", "Sheriff’s Office", "sheriff s office"],
    ["Norwegian ø", "Sør-Øst politidistrikt", "sor ost politidistrikt"],
    ["German ß", "Straße", "strasse"],
    ["Turkish İ and ı (as unaccent)", "Konya İl Emniyet Müdürlüğü", "konya il emniyet mudurlugu"],
    ["Turkish dotless ı", "Komutanlığı", "komutanligi"],
    ["Greek kept, accents dropped", "Αστυνομία Κύπρου", "αστυνομια κυπρου"],
    ["Greek capitals = Greek lower case", "ΑΣΤΥΝΟΜΙΑ ΚΥΠΡΟΥ", "αστυνομια κυπρου"],
    ["Greek final sigma", "Σαββίδης", "σαββιδησ"],
    ["Bulgarian kept", "Главна дирекция „Национална полиция“", "главна дирекция национална полиция"],
    ["Ukrainian й and ї kept whole", "ВИКОНАВЧИЙ КОМІТЕТ НОВОВОЛИНСЬКОЇ", "виконавчий комітет нововолинської"],
    ["Serbian Cyrillic kept", "Министарство унутрашњих послова", "министарство унутрашњих послова"],
    ["full-width Latin → ASCII, CJK kept", "ＪＲ東日本", "jr東日本"],
    ["symbols only keep their written form", "★", "★"],
    ["blank stays blank", "   ", ""],
  ];
  it.each(rows)("%s", (_n, input, want) => expect(foldName(input)).toBe(want));

  it("never folds a non-empty native-script name to empty", () => {
    for (const s of ["대구자치경찰위원회", "شرطة دبي", "สำนักงานตำรวจแห่งชาติ", "Χρίστος Μαραγκός", "Київ"]) expect(foldName(s)).not.toBe("");
  });

  it("two different native names never compare equal", () => {
    expect(foldName("Χρίστος Μαραγκός")).not.toBe(foldName("Παναγιώτης Λιασίδης"));
    expect(foldName("仙台市")).not.toBe(foldName("一宮町"));
  });

  it("й is not и (Cyrillic letters are not accents)", () => expect(foldName("Мий")).not.toBe(foldName("Мии")));
  it("null and undefined fold to empty", () => {
    expect(foldName(null)).toBe("");
    expect(foldName(undefined)).toBe("");
  });
});
