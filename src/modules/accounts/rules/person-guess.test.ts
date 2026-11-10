import { describe, expect, it } from "vitest";
import { guessPersonName } from "./person-guess";

describe("guessPersonName (review › Who leads pre-fill)", () => {
  const cases: [string, Parameters<typeof guessPersonName>[0], string | null][] = [
    ["Dutch name with particle after the role", { words: ["zegt adjunct-korpschef Christiaan De Ridder"], role: "adjunct-korpschef", markedNames: [] }, "Christiaan De Ridder"],
    ["name ends at punctuation", { words: ["\"…aansturen\", zegt adjunct-korpschef Christiaan De Ridder. Verder"], role: "adjunct-korpschef", markedNames: [] }, "Christiaan De Ridder"],
    ["a name marked on the page inside the words wins", { words: ["zegt adjunct-korpschef Christiaan De Ridder"], role: "adjunct-korpschef", markedNames: ["Christiaan De Ridder", "Jan Peeters"] }, "Christiaan De Ridder"],
    ["a marked name not in the words is ignored", { words: ["zegt korpschef Jan Peeters"], role: "korpschef", markedNames: ["Anna Smit"] }, "Jan Peeters"],
    ["multi-word role", { words: ["said Chief Inspector Sarah van der Berg, who leads"], role: "chief inspector", markedNames: [] }, "Sarah van der Berg"],
    ["one capitalised word is not a full name", { words: ["zegt korpschef Peeters"], role: "korpschef", markedNames: [] }, null],
    ["role not in the words", { words: ["De politie test een drone"], role: "korpschef", markedNames: [] }, null],
    ["no role", { words: ["anything"], role: null, markedNames: [] }, null],
  ];
  it.each(cases)("%s", (_name, input, want) => {
    expect(guessPersonName(input)).toBe(want);
  });
});
