import { describe, expect, it } from "vitest";
import { checkFigure, numbersIn } from "./figures";

describe("S-local-90 figure check: the value is written in the words", () => {
  it.each([
    ["plus de 4.000 visiteurs attendus", 4000],
    ["12 000 Besucher", 12000],
    ["4,000+ attendees", 4000],
    ["2.5k delegates", 2500],
    ["450 exhibitors from 30 countries", 450],
    ["450 exhibitors from 30 countries", 30],
    ["ruim 1.250 bezoekers", 1250],
    ["20,000 m2 exhibition hall", 20000],
  ])("%s → %d", (words, value) => {
    expect(checkFigure({ metric: value === 20000 ? "floor_space" : "attendees", value, words, unit: value === 20000 ? "m2" : null })).toEqual({ ok: true });
  });

  it("a value not written refuses", () => {
    expect(checkFigure({ metric: "attendees", value: 5000, words: "over 4,000 visitors" })).toEqual({ ok: false, reason: "not_in_words" });
  });
  it("numbers in words are not read", () => {
    expect(checkFigure({ metric: "attendees", value: 12000, words: "zwölftausend Besucher" })).toEqual({ ok: false, reason: "not_in_words" });
  });
  it("a bare year refuses", () => {
    expect(checkFigure({ metric: "attendees", value: 2025, words: "In 2025 the summit welcomed visitors" })).toEqual({ ok: false, reason: "looks_like_year" });
  });
  it("2,025 written with a separator is a count, not a year", () => {
    expect(checkFigure({ metric: "attendees", value: 2025, words: "2,025 attendees" })).toEqual({ ok: true });
  });
  it("floor space needs a unit, other metrics none", () => {
    expect(checkFigure({ metric: "floor_space", value: 20000, words: "20,000 m2", unit: null })).toEqual({ ok: false, reason: "unit" });
    expect(checkFigure({ metric: "attendees", value: 300, words: "300 attendees", unit: "m2" })).toEqual({ ok: false, reason: "unit" });
  });
  it("reads every number", () => {
    expect(numbersIn("128 Chefs de corps, 16 octobre 2025").map((n) => n.value)).toEqual([128, 16, 2025]);
  });
});
