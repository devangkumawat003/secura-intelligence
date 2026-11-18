import { describe, expect, it } from "vitest";
import { checkAnswerSet } from "./answer-check";
import { limitImageAnswers } from "./image-answers";
import { READER_JSON_SCHEMA, READER_JSON_SCHEMA_WITH_IMAGES, readerAgencyToAnswerSet, readerUserMessage, UNKNOWN_SOURCE_URL, type ReaderAgency } from "./reader-output";

const PAGE = "https://politie.example/nieuws/dock";
const IMG = "https://politie.example/img/roof.jpg";
const PAGE_TEXT = "Politiezone Westkust test sinds maart 2026 een drone vanaf het dak van het commissariaat.";
const IMG_TEXT = "Photo from the saved page 0b7c2f9e-41aa-4d2e-9c3b-5f1e2d3c4b5a.\nIt shows a DJI Dock 3.";

const answer = (over: Partial<ReaderAgency["answers"][number]>): ReaderAgency["answers"][number] => ({
  question: "dock",
  field: "vendor",
  value: "DJI",
  words: "It shows a DJI Dock 3.",
  wordsEnglish: null,
  group: "g1",
  person: null,
  source: IMG,
  ...over,
});
const agency = (answers: ReaderAgency["answers"]): ReaderAgency => ({
  name: "Politiezone Westkust",
  nameWords: "Politiezone Westkust",
  nameEnglish: "Westkust Police Zone",
  website: null,
  country: "BE",
  people: [],
  answers,
  notStated: [],
});

describe("readerAgencyToAnswerSet with images", () => {
  it.each([
    ["a listed image", IMG, IMG],
    ["the page itself", PAGE, PAGE],
    ["null (the page)", null, PAGE],
    ["absent (older prompts)", undefined, PAGE],
    ["an address not listed", "https://elsewhere.example/x.jpg", UNKNOWN_SOURCE_URL],
  ])("source %s → sourceUrl", (_name, source, want) => {
    const set = readerAgencyToAnswerSet(agency([answer({ source })]), PAGE, "BE", [IMG]);
    expect(set.answers[0]?.sourceUrl).toBe(want);
  });

  it("without images every row is on the page, as before", () => {
    const set = readerAgencyToAnswerSet(agency([answer({ source: IMG })]), PAGE, "BE");
    expect(set.answers[0]?.sourceUrl).toBe(UNKNOWN_SOURCE_URL);
    const old = readerAgencyToAnswerSet(agency([answer({ source: undefined })]), PAGE, "BE");
    expect(old.answers[0]?.sourceUrl).toBe(PAGE);
  });
});

describe("checking image rows against their own text", () => {
  const set = readerAgencyToAnswerSet(
    agency([
      answer({}),
      answer({ field: "model", value: "Dock 3" }),
      answer({ question: "stage", field: "stage", value: "deployed", words: "It shows a DJI Dock 3.", group: "g1" }),
      answer({ question: "stage", field: "stage", value: "pilot", words: "test sinds maart 2026 een drone", source: null, group: "g2" }),
      answer({ field: "vendor", value: "DJI", words: "It shows a DJI Dock 3.", source: null, group: "g3" }),
    ]),
    PAGE,
    "BE",
    [IMG],
  );
  const texts = new Map([
    [PAGE, PAGE_TEXT],
    [IMG, IMG_TEXT],
  ]);
  const checked = checkAnswerSet(set, (url) => texts.get(url) ?? null);
  const limited = limitImageAnswers(checked.ok, [IMG]);

  it("image vendor and model pass; image stage is dropped; page words stay on the page", () => {
    expect(limited.ok.map((r) => [r.question, r.field, r.sourceUrl, r.group])).toEqual([
      ["dock", "vendor", IMG, "img1:g1"],
      ["dock", "model", IMG, "img1:g1"],
      ["stage", "stage", PAGE, "g2"],
    ]);
    expect(limited.dropped.map((d) => d.reason)).toEqual(["image_field"]);
  });

  it("image words claimed for the page are not on the page", () => {
    expect(checked.rejected.map((r) => [r.row.group, r.reason])).toEqual([["g3", "words_not_on_page"]]);
  });

  it("quote offsets are in the image's own text", () => {
    const vendor = limited.ok[0];
    expect(vendor && IMG_TEXT.slice(vendor.start, vendor.end)).toBe("It shows a DJI Dock 3.");
  });
});

describe("readerUserMessage", () => {
  it("is unchanged without images", () => {
    const msg = readerUserMessage({ url: PAGE, title: "T", text: PAGE_TEXT });
    expect(msg).not.toContain("IMAGES ON THIS PAGE");
    expect(msg.endsWith(PAGE_TEXT)).toBe(true);
  });
  it("lists each image's address and text after the page", () => {
    const msg = readerUserMessage({ url: PAGE, title: "T", text: PAGE_TEXT }, [{ url: IMG, text: IMG_TEXT }]);
    expect(msg).toContain(`PAGE TEXT:\n${PAGE_TEXT}\n\nIMAGES ON THIS PAGE`);
    expect(msg.endsWith(`IMAGE 1 ADDRESS: ${IMG}\n${IMG_TEXT}`)).toBe(true);
  });
  it("the images schema adds a required source to every answer, the old one does not", () => {
    const answers = (s: Record<string, unknown>) => JSON.stringify(s).includes('"source"');
    expect(answers(READER_JSON_SCHEMA)).toBe(false);
    expect(answers(READER_JSON_SCHEMA_WITH_IMAGES)).toBe(true);
  });
});
