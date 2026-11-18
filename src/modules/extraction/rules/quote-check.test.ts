import { describe, expect, it } from "vitest";
import { checkQuote, normalizeForMatch } from "./quote-check";

const PT_PAGE =
  "Lisboa, 12 de março de 2026 — A Guarda Regional do Tejo iniciou um piloto\ncom drones em doca na margem sul. " +
  "O comandante disse: “Os resultados são promissores.”";

const EN_PAGE =
  "The Fire Department says the dock is fully opera-\n  tional since May.\r\n\r\n" +
  "Chief O’Neil said the drones   “respond first” to 911 calls. Each unit has a dock.";

describe("FR-SIG-6 normalisation", () => {
  it.each([
    ["curly single quotes → straight", "O’Neil‘s ‚a‛ ′", "O'Neil's 'a' '"],
    ["curly double quotes and guillemets → straight", "“a” „b‟ «c» ″", '"a" "b" "c" "'],
    ["soft hyphen removed", "opera­tional", "operational"],
    ["hyphenation across a line joined", "opera-\ntional", "operational"],
    ["hyphenation with spaces and CRLF joined", "opera- \r\n  tional", "operational"],
    ["hyphen inside a line kept", "drone-based dock", "drone-based dock"],
    ["hyphen before a number at a break kept", "Model-\n3", "Model- 3"],
    ["whitespace, NBSP and newlines collapse", "  a  \t b\n\n c  ", "a b c"],
    ["NFKC: decomposed accent composed, kept", "doca é sul", "doca é sul"],
    ["NFKC: ligature unfolded", "ﬁre", "fire"],
    ["case kept", "Guarda", "Guarda"],
  ])("%s", (_c, input, expected) => {
    expect(normalizeForMatch(input).normalized).toBe(expected);
  });

  it("map points each normalized char back to the original text", () => {
    const original = "  a b-\nc";
    const { normalized, map } = normalizeForMatch(original);
    expect(normalized).toBe("a bc");
    expect(map).toEqual([2, 3, 4, 7]);
  });
});

describe("FR-SIG-6 / 9.13 quote or nothing: real cases", () => {
  it.each([
    ["Portuguese quote with accents, line break inside", PT_PAGE, "A Guarda Regional do Tejo iniciou um piloto com drones em doca"],
    ["smart quotes on the page, straight in the quote", PT_PAGE, 'disse: "Os resultados são promissores."'],
    ["straight apostrophe vs curly on the page", EN_PAGE, "Chief O'Neil said"],
    ["hyphenation across a line", EN_PAGE, "the dock is fully operational since May."],
    ["NBSP between words", EN_PAGE, "Each unit has a dock."],
    ["blank line (CRLF) inside the quote", EN_PAGE, "since May. Chief"],
    ["extra spaces on the page", EN_PAGE, 'the drones "respond first" to 911 calls.'],
    ["quote with its own odd whitespace", EN_PAGE, "  respond   first\n"],
    ["decomposed accents in the quote", PT_PAGE, "Os resultados são promissores"],
  ])("%s → found", (_c, pageText, quote) => {
    const result = checkQuote({ pageText, quote });
    expect(result.found).toBe(true);
    if (!result.found) return;
    // The original slice normalizes to the normalized quote.
    expect(normalizeForMatch(pageText.slice(result.start, result.end)).normalized).toBe(
      normalizeForMatch(quote).normalized,
    );
  });

  it.each([
    ["paraphrase fails", PT_PAGE, "A Guarda Regional do Tejo começou um piloto de drones em doca"],
    ["case difference fails", PT_PAGE, "a guarda regional do tejo"],
    ["accent stripped fails (accents are kept)", PT_PAGE, "Os resultados sao promissores"],
    ["translated quote fails", PT_PAGE, "The Tagus Regional Guard started a pilot"],
    ["overstated stage word fails", EN_PAGE, "the dock is fully deployed"],
  ])("%s → not_found", (_c, pageText, quote) => {
    expect(checkQuote({ pageText, quote })).toEqual({ found: false, reason: "not_found" });
  });

  it.each([
    ["empty", ""],
    ["whitespace only", "  \n\t "],
    ["soft hyphen only", "­"],
  ])("%s quote → empty_quote", (_c, quote) => {
    expect(checkQuote({ pageText: PT_PAGE, quote })).toEqual({ found: false, reason: "empty_quote" });
  });

  it("returns offsets in the original text", () => {
    const pageText = "Intro.\n“Docked drones”  respond.";
    const result = checkQuote({ pageText, quote: '"Docked drones" respond' });
    expect(result).toMatchObject({ found: true, start: 7, end: pageText.length - 1, occurrences: 1 });
  });

  it("a compound word broken at a line keeps its hyphen", () => {
    const pageText = "They run a drone-\nbased first response unit.";
    const result = checkQuote({ pageText, quote: "a drone-based first response" });
    expect(result.found).toBe(true);
    if (result.found) expect(pageText.slice(result.start, result.end)).toBe("a drone-\nbased first response");
  });
});

describe("FR-SIG-2 prefix and suffix pick between repeated quotes", () => {
  const pageText =
    "In 2024 the police said the pilot ended. Two years later, in 2026, the police said the pilot ended in success.";
  const quote = "the police said the pilot ended";
  const second = pageText.lastIndexOf(quote);

  it.each([
    ["no context → first occurrence", {}, 8, true],
    ["prefix picks the second", { prefix: "Two years later, in 2026," }, second, true],
    ["suffix picks the second", { suffix: "in success." }, second, true],
    ["prefix and suffix both match the second", { prefix: "in 2026,", suffix: "in success" }, second, true],
    ["prefix matches the first", { prefix: "In 2024" }, 8, true],
    ["context matches nothing → first, contextMatched false", { prefix: "In 1999" }, 8, false],
    ["only one side matches → that one, contextMatched false", { prefix: "in 2026,", suffix: "in failure" }, second, false],
  ] as const)("%s", (_c, context, start, contextMatched) => {
    const result = checkQuote({ pageText, quote, ...context });
    expect(result).toMatchObject({ found: true, start, occurrences: 2, contextMatched });
  });

  it("context is normalized too (smart quotes, line breaks)", () => {
    const page = "He said “yes” today. Later he said “yes”\nagain.";
    const result = checkQuote({ pageText: page, quote: '"yes"', prefix: "Later he said", suffix: "again." });
    expect(result).toMatchObject({ found: true, start: page.lastIndexOf("“yes”"), contextMatched: true });
  });
});

describe("FR-SIG-6 offsets after characters outside the BMP", () => {
  it("emoji before the quote do not shift the offsets", () => {
    const page = "🚁 Drone day 🚒🚓 talks at AIRMED 2026 in Munich";
    const result = checkQuote({ pageText: page, quote: "AIRMED 2026" });
    expect(result.found && page.slice(result.start, result.end)).toBe("AIRMED 2026");
  });
  it("an emoji inside the quote still matches and maps back", () => {
    const page = "Welcome to 🚁 Drone Day today";
    const result = checkQuote({ pageText: page, quote: "🚁 Drone Day" });
    expect(result.found && page.slice(result.start, result.end)).toBe("🚁 Drone Day");
  });
});
