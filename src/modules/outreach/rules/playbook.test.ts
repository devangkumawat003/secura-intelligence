import { describe, expect, it } from "vitest";
import { attachmentsUsed, emailDays, fill, parseSteps, segments, summaryText, variablesUsed, type PlaybookStep } from "./playbook";

const email = (subject = "", body = "", attachments: string[] = []): PlaybookStep => ({ kind: "email", subject, body, attachments });
const wait = (days: number): PlaybookStep => ({ kind: "wait", days });
const RES = "3f0b6d7e-8a3c-4e2b-9a1d-5c6f7e8a9b0c";

describe("playbook sequence (V7_Playbook)", () => {
  it("emails fall on Day 1, then after each wait", () => {
    expect(emailDays([email(), wait(3), email(), wait(4), email()]).map((e) => e.day)).toEqual([1, 4, 8]);
  });
  it.each([
    ["3 emails, waits 3 + 4", [email(), wait(3), email(), wait(4), email()], "3 emails over 7 days"],
    ["one email", [email()], "1 email"],
    ["no emails", [], "Talking points only"],
    ["only a wait", [wait(2)], "Talking points only"],
    ["2 emails, 1 day apart", [email(), wait(1), email()], "2 emails over 1 day"],
  ] as const)("%s → %s", (_n, steps, want) => {
    expect(summaryText([...steps])).toBe(want);
  });
});

describe("variables are tokens in storage, chips on screen", () => {
  it("splits known tokens; unknown tokens stay text", () => {
    expect(segments("Hi {{first_name}}, {{nope}} ok")).toEqual([
      { kind: "text", text: "Hi " },
      { kind: "variable", key: "first_name" },
      { kind: "text", text: ", {{nope}} ok" },
    ]);
  });
  it("lists the variables used, in menu order", () => {
    expect(variablesUsed([email("{{why_now}}", "Hi {{first_name}}"), wait(2), email("", "{{first_name}}")])).toEqual(["first_name", "why_now"]);
  });
  it("fills values; a missing value stays a variable", () => {
    expect(fill("Hi {{first_name}}. {{opening_line}}", { first_name: "Vidar", opening_line: null })).toEqual([
      { kind: "text", text: "Hi " },
      { kind: "text", text: "Vidar" },
      { kind: "text", text: ". " },
      { kind: "variable", key: "opening_line" },
    ]);
  });
  it("collects attachments once", () => {
    expect(attachmentsUsed([email("", "", [RES]), email("", "", [RES])])).toEqual([RES]);
  });
  it("drops malformed stored steps", () => {
    expect(parseSteps([{ kind: "email", subject: "a" }, { kind: "wait", days: 0 }, "x"])).toEqual([{ kind: "email", subject: "a", body: "", attachments: [] }]);
    expect(parseSteps(null)).toEqual([]);
  });
});
