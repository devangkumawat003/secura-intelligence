import { describe, expect, it } from "vitest";
import { cleanText, contentHash } from "./content-hash";

const PAGE = "A Guarda Regional do Tejo iniciou um piloto com drones em doca.\n\nO projeto dura seis meses.";

describe("FR-SRC-13 cleaned text: whitespace-only differences give the same hash", () => {
  it.each([
    ["identical", PAGE],
    ["CRLF line endings", PAGE.replace(/\n/g, "\r\n")],
    ["old Mac CR line endings", PAGE.replace(/\n/g, "\r")],
    ["double spaces and tabs", PAGE.replace(/ /g, "  \t")],
    ["NBSP instead of spaces", PAGE.replace(/ /g, " ")],
    ["indented lines and trailing spaces", PAGE.split("\n").map((l) => `   ${l}  `).join("\n")],
    ["extra blank lines", PAGE.replace("\n\n", "\n\n\n\n\n")],
    ["leading and trailing whitespace", `\n\n  ${PAGE}  \n\n`],
    ["decomposed accents (NFD)", PAGE.normalize("NFD")],
    ["compatibility ligature", PAGE.replace("fi", "ﬁ")],
  ])("%s", (_c, variant) => {
    expect(contentHash(variant)).toBe(contentHash(PAGE));
  });
});

describe("FR-SRC-13 cleaned text: a real text change gives a different hash", () => {
  it.each([
    ["one word changed", PAGE.replace("seis", "sete")],
    ["accent added", PAGE.replace("projeto", "projéto")],
    ["case changed", PAGE.replace("Guarda", "guarda")],
    ["paragraph break removed", PAGE.replace("\n\n", " ")],
    ["sentence added", `${PAGE} Custa 2 milhões.`],
  ])("%s", (_c, variant) => {
    expect(contentHash(variant)).not.toBe(contentHash(PAGE));
  });
});

describe("cleanText", () => {
  it.each([
    ["collapses spaces within a line", "a   b\t\tc", "a b c"],
    ["keeps one blank line between paragraphs", "a\n\n\n\nb", "a\n\nb"],
    ["keeps a single line break", "a\nb", "a\nb"],
    ["blank lines made of spaces collapse", "a\n  \n \t \n\nb", "a\n\nb"],
    ["empty stays empty", "  \n\t ", ""],
    ["NFKC folds ligatures and full-width forms", "\uFB01m \uFF12\uFF10\uFF12\uFF16", "fim 2026"],
  ])("%s", (_c, input, expected) => {
    expect(cleanText(input)).toBe(expected);
  });

  it("hash is sha256 hex", () => {
    expect(contentHash("")).toBe("e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855");
  });
});
