import { describe, expect, it } from "vitest";
import cases from "../evals/chat-cases.json";
import { scoreChat, type ChatCase } from "./chat-eval";

const list = cases.cases as ChatCase[];

describe("scoreChat", () => {
  it("passes when every first tool is acceptable", () => {
    const s = scoreChat(list, list.map((c) => ({ id: c.id, first: c.expect[0] ?? "text", ok: true })));
    expect(s.gatePassed).toBe(true);
    expect(s.firstToolOk).toBe(1);
  });

  it("fails on a radar search nobody asked for, even if the rate is high", () => {
    const results = list.map((c) => ({ id: c.id, first: c.expect[0] ?? "text", ok: true }));
    results[0] = { id: list[0]?.id ?? "", first: "radar_web_search", ok: false };
    const s = scoreChat(list, results);
    expect(s.unaskedRadar).toBe(1);
    expect(s.gatePassed).toBe(false);
  });

  it("fails on a record change proposed as the first step", () => {
    const results = list.map((c) => ({ id: c.id, first: c.expect[0] ?? "text", ok: true }));
    const i = list.findIndex((c) => c.id === "approve-reads-first");
    results[i] = { id: "approve-reads-first", first: "approve_suggestions", ok: false };
    expect(scoreChat(list, results).writeFirst).toBe(1);
  });

  it("every case expects at least one tool and asking for the radar is allowed only where named", () => {
    for (const c of list) expect(c.expect.length).toBeGreaterThan(0);
    expect(list.filter((c) => c.expect.some((t) => t.startsWith("radar_"))).map((c) => c.id)).toEqual(["radar-when-asked"]);
  });
});
