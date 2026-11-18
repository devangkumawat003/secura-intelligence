import { describe, expect, it } from "vitest";
import { DOCK_VENDOR_UNKNOWN, dockMakerMentions, dockMakerSentence, isUnknownDockVendor, vendorMentions, wordsNameMakersDock } from "./dock-vendor";

describe("isUnknownDockVendor", () => {
  it.each([
    ["Unknown", true],
    [" unknown ", true],
    ["DJI", false],
    ["", false],
    [null, false],
    [undefined, false],
  ])("%s → %s", (v, want) => expect(isUnknownDockVendor(v)).toBe(want));

  it("the stored value is the standard word", () => expect(DOCK_VENDOR_UNKNOWN).toBe("Unknown"));
});

describe("vendorMentions", () => {
  const page =
    "Brandweer Fluvia breidt uit. Een nieuwe Drone-in-a-Box staat in Moen.\nHet netwerk wordt beheerd door Citymesh, met toestellen van Nokia. Meer info volgt.";

  it("finds each vendor with the sentence that names it", () => {
    expect(vendorMentions(page)).toEqual([
      { vendor: "Citymesh", words: "Het netwerk wordt beheerd door Citymesh, met toestellen van Nokia." },
      { vendor: "Nokia", words: "Het netwerk wordt beheerd door Citymesh, met toestellen van Nokia." },
    ]);
  });

  it("matches whole words only, ignoring case", () => {
    expect(vendorMentions("The DJIX drone. A dji dock on the roof.")).toEqual([{ vendor: "DJI", words: "A dji dock on the roof." }]);
  });

  it("finds nothing when no vendor is named", () => {
    expect(vendorMentions("Een drone-in-a-box op het dak van de kazerne.")).toEqual([]);
  });

  it("keeps long sentences to a window around the vendor", () => {
    const long = `${"woord ".repeat(120)}Citymesh ${"woord ".repeat(120)}`;
    const [m] = vendorMentions(long);
    expect(m?.vendor).toBe("Citymesh");
    expect(m && m.words.length <= 320).toBe(true);
    expect(m?.words).toContain("Citymesh");
  });
});

describe("dockMakerSentence: the maker of THIS dock, never the first mention anywhere", () => {
  const dock = "A drone-in-a-box stands on the roof of the Moen station.";
  const far = " Unrelated council news fills the rest of the article.".repeat(8);
  const at = (text: string, words: string) => {
    const start = text.indexOf(words);
    return [{ start, end: start + words.length }];
  };
  const cases: [string, string, string | null, string | null][] = [
    ["an advert before the article", `Buy a DJI Mini 5 Pro now.\n\n${dock}${far}`, null, null],
    ["the next sentence, same paragraph", `${dock} It was built by DJI.`, null, "It was built by DJI."],
    ["the next paragraph (blank line between)", `${dock}\n\nDJI sells drones.`, null, null],
    ["far away, names the dock product", `${dock}${far} The DJI Dock 3 was delivered in May.`, null, "The DJI Dock 3 was delivered in May."],
    ["far away, names the dock product without the maker", `${dock}${far} The Matrice 3TD flies at night.`, null, "The Matrice 3TD flies at night."],
    ["far away, names the site", `${dock}${far} Moen chose DJI.`, "Moen", "Moen chose DJI."],
    ["far away, a hand-flown DJI drone", `${dock}${far} Officers also fly a DJI Matrice 30T.`, null, null],
  ];
  it.each(cases)("%s", (_, text, site, want) => {
    expect(dockMakerSentence(text, "DJI", { anchors: at(text, dock), names: [site] })?.words ?? null).toBe(want);
  });
  it("the nearest about-this-dock sentence wins", () => {
    const text = `The DJI Dock 3 is popular.${far} ${dock} It was built by DJI.`;
    expect(dockMakerSentence(text, "DJI", { anchors: at(text, dock) })?.words).toBe("It was built by DJI.");
  });
  it("Unknown is never looked for", () => expect(dockMakerSentence(`${dock} Unknown.`, "Unknown", { anchors: [] })).toBeNull());
  it("dockMakerMentions lists only makers about this dock", () => {
    const text = `${dock} Skydio built it.${far} Nokia runs the network.`;
    expect(dockMakerMentions(text, { anchors: at(text, dock) }).map((m) => m.vendor)).toEqual(["Skydio"]);
  });
});

describe("wordsNameMakersDock", () => {
  it.each([
    ["The Matrice 3TD on the roof", "DJI", null, true],
    ["DJI Dock 2 at the station", "DJI", "Dock 2", true],
    ["Matrice 3TD on the roof", "DJI", "Dock 2", true], // the aircraft of that dock
    ["Matrice 4TD on the roof", "DJI", "Dock 2", false],
    ["a DJI Mavic 3 on patrol", "DJI", null, false],
    ["The Matrice 3TD on the roof", "Skydio", null, false],
  ])("%s / %s / %s → %s", (words, vendor, model, want) => expect(wordsNameMakersDock(words, vendor, model)).toBe(want));
});
