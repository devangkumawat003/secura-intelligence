import { describe, expect, it } from "vitest";
import { DOCK_ONLY_AIRCRAFT, NATIVE_KEYWORDS, VENDOR_WORDS, agencyWordsFor, keywordsFor, languageFor, languageForAgency } from "./keywords";
import { countryNewsQueries } from "./queries";
import { wordSort } from "./word-sort";

/** FR-SRC-4 native keywords: the Phase 0 words from docs/research/<cc>/country-map.md block H (owner, 6 Nov 2026). */
describe("FR-SRC-4 native keywords (Phase 0 country maps)", () => {
  it.each([
    ["CZ", "cs"], ["SK", "sk"], ["HU", "hu"], ["HR", "hr"], ["IS", "is"], ["SI", "sl"], ["LU", "fr"], ["LI", "de"],
    ["MC", "fr"], ["SM", "it"], ["VA", "it"], ["AD", "ca"], ["MT", "en"],
    ["NO", "no"], ["BE", "nl"],
    ["EE", "et"], ["LV", "lv"], ["LT", "lt"], ["RO", "ro"], ["BG", "bg"], ["GR", "el"], ["CY", "el"], ["TR", "tr"],
    ["AL", "sq"], ["MK", "mk"], ["XK", "sq"], ["RS", "sr"], ["BA", "hr"], ["ME", "hr"], ["UA", "uk"],
  ])("languageFor(%s) → %s", (country, expected) => {
    expect(languageFor(country, null)).toBe(expected);
  });

  it.each([
    ["LU", "Police grand-ducale", "fr"],
    ["LU", "Corps grand-ducal d'incendie et de secours", "fr"],
    ["CH", "Police cantonale de Genève", "fr"],
    ["CH", "Polizia cantonale ticinese", "it"],
    ["CH", "Polizia comunale di Lugano", "it"],
    ["CH", "Corpo pompieri Bellinzona", "it"],
    ["CH", "Kantonspolizei Zürich", "de"],
    ["BE", "Politiezone Gent", "nl"],
  ])("languageForAgency(%s, %s) → %s", (country, name, expected) => {
    expect(languageForAgency(country, name)).toBe(expected);
  });

  it.each([
    ["cs", "dron", "dokovací stanice", "policie"],
    ["sk", "dron", "dron v boxe", "polícia"],
    ["hu", "drón", "dokkolóállomás", "rendőrség"],
    ["hr", "dron", "DJI Dock", "policija"],
    ["is", "dróni", "dokkum", "lögreglan"],
    ["sl", "dron", "DJI Dock", "policija"],
    ["ca", "drons", "niu de drons", "Policia"],
    ["et", "droon", "pesadroon", "Päästeamet"],
    ["lv", "drons", "dokstacija", "Valsts policija"],
    ["lt", "dronas", "dronų stotelė", "Policijos departamentas"],
    ["ro", "dronă", "platformă de andocare", "Salvamont"],
    ["bg", "дрон", "докинг станция", "Гранична полиция"],
    ["el", "ΣμηΕΑ", "droneport", "Ελληνική Αστυνομία"],
    ["el", "τετρακόπτερο", "DJI Dock", "Αστυνομία Κύπρου"],
    ["tr", "insansız hava aracı", "drone istasyonu", "AFAD"],
    ["sq", "dronë", "dron autonom", "Policia e Kosovës"],
    ["mk", "дрон", "беспилотна станица", "МВР"],
    ["sr", "bespilotni vazduhoplov", "autonomna stanica za dronove", "Kosovska policija"],
    ["sr", "беспилотни ваздухоплов", "dock stanica", "Горска служба спасавања"],
    ["hr", "bespilotni vazduhoplov", "DJI Dock", "Granična policija"],
    ["uk", "БпЛА", "дрон-у-коробці", "рятувальники"],
  ])("keywordsFor(%s) returns the new native lists", (lang, drone, dock, agency) => {
    const kw = keywordsFor(lang);
    expect(kw.drone).toContain(drone);
    expect(kw.dock).toContain(dock);
    expect(kw.agency).toContain(agency);
  });

  it("every language has drone, dock and agency words (no empty query part)", () => {
    for (const [lang, kw] of Object.entries(NATIVE_KEYWORDS)) {
      expect([lang, kw.drone.length > 0, kw.dock.length > 0, kw.agency.length > 0]).toEqual([lang, true, true, true]);
    }
  });

  it.each([
    ["da", "dok"],
    ["nl", "eerste hulp"],
    ["fi", "ensivaste"],
    ["fi", "telakka"],
    ["sv", "första insats"],
  ])("%s dock list drops the misleading word %s", (lang, word) => {
    expect(keywordsFor(lang).dock).not.toContain(word);
  });

  it.each([
    ["uk", "док-станція"],
    ["lt", "bazinių stočių"],
    ["el", "σε σταθερή βάση"],
    ["el", "Μ.Ε.Α"],
    ["sq", "SAP"],
    ["sr", "dok"],
  ])("%s lists leave out the ambiguous word %s", (lang, word) => {
    const kw = keywordsFor(lang);
    expect([...kw.drone, ...kw.dock]).not.toContain(word);
  });

  it.each(["DBOX", "Hextronics", "KORGAN-M"])("VENDOR_WORDS has the dock maker %s", (w) => {
    expect(VENDOR_WORDS).toContain(w);
  });

  it("first-pass hr words stay in place (BA and ME additions are appended)", () => {
    expect(keywordsFor("hr").drone.slice(0, 3)).toEqual(["dron", "dronovi", "dronova"]);
  });

  it("pt agency list drops guarda municipal and has polícia municipal", () => {
    expect(keywordsFor("pt").agency).not.toContain("guarda municipal");
    expect(keywordsFor("pt").agency).toContain("polícia municipal");
  });

  it.each(["Matrice 3DT", "M3DT", "Matrice 4DT", "M4DT", "Matrice 3D-T"])("DOCK_ONLY_AIRCRAFT has the swapped spelling %s", (w) => {
    expect(DOCK_ONLY_AIRCRAFT).toContain(w);
  });

  it.each([
    ["Rendőrség: a drónok száma 129-re nőtt", "hu", "maybe"],
    ["Policie ČR testuje dron z dokovací stanice", "cs", "relevant"],
    ["Dok. 12: Svar til Folketinget om droner", "da", "maybe"],
    ["Meyerin telakka rakentaa laivan, drooni kuvasi", "fi", "maybe"],
    ["Гранична полиция получи дронове", "bg", "maybe"],
    ["Пожарната получи дрон и докинг станция", "bg", "relevant"],
    ["МВР: дронот на полицијата", "mk", "maybe"],
    ["Policia Rrugore me dronë", "sq", "maybe"],
    ["Vilniuje dronai skris iš DBOX stotelių", "lt", "relevant"],
    ["Пожарна безопасност: дрон станции в общината", "bg", "relevant"],
    ["Ноутбук і док-станція для поліції, БпЛА", "uk", "maybe"],
    ["Belediye drone istasyonu kurdu", "tr", "relevant"],
  ])("word sort: %s (%s) → %s", (text, lang, expected) => {
    expect(wordSort(text, lang).sort).toBe(expected);
  });
});

describe("Belgian agency words (12 Nov 2026)", () => {
  it("are in the Dutch list for the word sort", () => {
    expect(keywordsFor("nl").agency).toEqual(expect.arrayContaining(["lokale politie", "politiezone", "hulpverleningszone"]));
  });
  it("lead Belgium's searches, not the Netherlands'", () => {
    expect(agencyWordsFor("nl", "BE").slice(0, 3)).toEqual(["lokale politie", "politiezone", "hulpverleningszone"]);
    expect(agencyWordsFor("nl", "NL")[0]).toBe("politie");
    expect(new Set(agencyWordsFor("nl", "BE").map((w) => w.toLowerCase())).size).toBe(agencyWordsFor("nl", "BE").length);
  });
  it("Belgian country news searches start with them", () => {
    const q = countryNewsQueries("nl", "BE", undefined, 0).map((x) => x.query);
    expect(q[0]).toContain('"lokale politie"');
    expect(q[1]).toContain("politiezone");
    expect(q[2]).toContain("hulpverleningszone");
    expect(countryNewsQueries("nl", "NL")[0]?.query.startsWith("politie ")).toBe(true);
  });
});
