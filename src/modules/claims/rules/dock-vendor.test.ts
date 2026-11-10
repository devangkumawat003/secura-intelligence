import { describe, expect, it } from "vitest";
import { DOCK_VENDOR_UNKNOWN, isUnknownDockVendor, vendorMentions } from "./dock-vendor";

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
