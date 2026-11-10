import { describe, expect, it } from "vitest";
import { BRIEF_QUESTIONS } from "./vocab";

describe("9.10: the five questions, in order", () => {
  it("keys match the brief columns q1..q5", () => {
    expect(BRIEF_QUESTIONS.map((q) => q.key)).toEqual([
      "q1_account_why",
      "q2_trigger",
      "q3_champion",
      "q4_angle",
      "q5_path_in",
    ]);
  });
});
