import { describe, expect, it } from "vitest";
import type { CheckedAnswer } from "./answer-check";
import { imageGroupKey, limitImageAnswers } from "./image-answers";

const PAGE = "https://news.example/a";
const IMG = "https://news.example/img/roof.jpg";
const row = (over: Partial<CheckedAnswer>): CheckedAnswer => ({
  question: "dock",
  field: "vendor",
  value: "DJI",
  words: "It shows a DJI Dock 3.",
  sourceUrl: IMG,
  group: "g1",
  start: 0,
  end: 10,
  quote: "It shows a DJI Dock 3.",
  ...over,
});

describe("limitImageAnswers", () => {
  it.each([
    ["dock vendor from an image", row({}), true, null],
    ["dock model from an image", row({ field: "model", value: "Dock 3" }), true, null],
    ["dock count from an image", row({ field: "count", value: 2 }), false, "image_field"],
    ["dock site from an image", row({ field: "site", value: "roof" }), false, "image_field"],
    ["stage from an image", row({ question: "stage", field: "stage", value: "deployed" }), false, "image_field"],
    ["date from an image", row({ question: "date", field: "date", value: "2026" }), false, "image_field"],
    ["a person from an image", row({ question: "people", field: "role", value: "Chief", person: "A" }), false, "image_field"],
    ["vendor from an image whose words name no dock", row({ words: "It shows a drone: DJI Mavic 3T." }), false, "image_no_dock"],
    ["a page row is untouched", row({ sourceUrl: PAGE, question: "stage", field: "stage", value: "pilot" }), true, null],
  ])("%s", (_name, r, kept, reason) => {
    const out = limitImageAnswers([r], [IMG]);
    expect(out.ok.length === 1).toBe(kept);
    expect(out.dropped[0]?.reason ?? null).toBe(reason);
  });

  it("image rows move to their own group; page rows keep theirs", () => {
    const out = limitImageAnswers([row({}), row({ sourceUrl: PAGE, question: "stage", field: "stage", value: "pilot", words: "pilot" })], [IMG]);
    expect(out.ok.map((r) => r.group)).toEqual([imageGroupKey(0, "g1"), "g1"]);
  });

  it("a page date left alone when its facts came from an image is dropped", () => {
    const out = limitImageAnswers([row({}), row({ sourceUrl: PAGE, question: "date", field: "date", value: "2026", words: "in 2026" })], [IMG]);
    expect(out.ok.map((r) => r.question)).toEqual(["dock"]);
    expect(out.dropped.map((d) => d.reason)).toEqual(["date_without_fact"]);
  });

  it("a page date with a page fact in its group stays", () => {
    const out = limitImageAnswers(
      [row({}), row({ sourceUrl: PAGE, question: "stage", field: "stage", value: "pilot", words: "pilot" }), row({ sourceUrl: PAGE, question: "date", field: "date", value: "2026", words: "in 2026" })],
      [IMG],
    );
    expect(out.ok).toHaveLength(3);
  });
});
