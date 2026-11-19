import { describe, expect, it } from "vitest";
import { secondReaderLine } from "./second-reader";

const row = (verdict: "ok" | "wrong" | "not_supported" | "missed" | null, verifierReason: "wrong_entity" | "not_in_text" | "overstated" | "irrelevant" | null = null, verifierNote: string | null = null) => ({ verdict, verifierReason, verifierNote });

describe("secondReaderLine (S-local-59 on the review row)", () => {
  it.each([
    ["wrong with a reason and note", "wrong", [row("ok"), row("wrong", "wrong_entity", "The page is about Antwerp.")], "Verification: Wrong — about another agency or person. The page is about Antwerp.", true],
    ["not supported, reason only", "not_supported", [row("not_supported", "overstated")], "Verification: Not supported — says more than the page does", true],
    ["wrong from v1 (no reason)", "wrong", [row("wrong", null, "Other city")], "Verification: Wrong. Other city", true],
    ["agrees", "ok", [row("ok")], "Verification: Agrees", false],
    ["missed", "missed", [row("missed")], "Found by verification", false],
    ["not checked", null, [row(null)], "Verification: Not checked", false],
  ] as const)("%s", (_name, verdict, rows, text, flagged) => {
    expect(secondReaderLine(verdict, [...rows])).toEqual({ text, flagged });
  });
});
