import { describe, expect, it } from "vitest";
import { checkQuote } from "@/modules/extraction";
import { findQuoteOnPage as find, nameAnchors, numberAnchors, quotedWords } from "./quote-find";

const page = `Lov om offentlige anskaffelser.
Loven gjelder for anskaffelser med en anslått verdi som er lik eller overstiger 500 000 kroner eksklusive merverdiavgift.
Andre regler følger av forskriften. De overheidsopdrachten waarvan de geraamde waarde lager is dan 30.000 euro kunnen tot stand komen via een aanvaarde factuur.`;

const findQuoteOnPage = (page: string, fact: { text: string; quoted?: string[] }) => find(page, fact, checkQuote);

describe("quote finder for the country-fact loader", () => {
  it("pulls quoted words out of a research line", () => {
    expect(quotedWords('Small purchases: "De overheidsopdrachten waarvan" (art. 92)')).toEqual(["De overheidsopdrachten waarvan"]);
  });

  it("number anchors drop thousand separators", () => {
    expect(numberAnchors("Below 500,000 and 30.000 euro in 2026")).toEqual(["500000", "30000", "2026"]);
  });

  it("name anchors skip common words", () => {
    expect(nameAnchors("The Police college in Antwerpen")).toEqual(["Antwerpen"]);
  });

  it("uses the research file's quoted words, split at an ellipsis", () => {
    const r = findQuoteOnPage(page, { text: 'Small purchases: "De overheidsopdrachten waarvan de geraamde waarde lager is dan 30.000 euro … kunnen tot stand komen via een aanvaarde factuur"' });
    expect(r?.how).toBe("quoted_words");
    expect(r?.quote).toBe("De overheidsopdrachten waarvan de geraamde waarde lager is dan 30.000 euro");
  });

  it("falls back to the sentence holding the fact's numbers", () => {
    const r = findQuoteOnPage(page, { text: "Loven: the floor is NOK 500,000 since 1 Jul 2026" });
    expect(r?.how).toBe("anchors");
    expect(r?.quote).toContain("500 000 kroner");
  });

  it("an amount alone is not enough", () => {
    expect(findQuoteOnPage(page, { text: "A floor of NOK 500,000" })).toBeNull();
  });

  it("returns null when nothing on the page backs the fact", () => {
    expect(findQuoteOnPage(page, { text: "The police hold 12 districts" })).toBeNull();
    expect(findQuoteOnPage(page, { text: 'It says "this sentence is nowhere on the page at all"' })).toBeNull();
  });
});
