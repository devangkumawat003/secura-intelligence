import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * 19 Nov 2026 (the Researcher's "find a contact at Gdańsk Regional State Fire Service HQ"): a statement timeout came
 * back to the model as "Search failed: canceling statement due to statement timeout", and long questions found
 * nothing because a keyword hit needs every word. `searchDatabase` now answers a timeout in plain words (`slow`),
 * retries without the meaning branch when that one was on, and retries with any of the words when no chunk has all.
 */
const embed = vi.hoisted(() => ({ config: null as null | { baseURL: string; model: string }, texts: vi.fn(async () => [[0.1, 0.2]]) }));
vi.mock("./embed", () => ({ embedConfig: () => embed.config, embedTexts: embed.texts, toVector: (v: number[]) => `[${v.join(",")}]` }));
vi.mock("./indexer", () => ({ loadSearchParams: async () => ({ rrfK: 50, fullTextWeight: 1, semanticWeight: 1, k: 10, rankPool: 2000 }) }));

import { SEARCH_TOO_SLOW, searchDatabase } from "./search";

type Call = { p_query: string; p_embedding?: string; p_filters: Record<string, unknown> };
type Answer = { data: readonly unknown[] | null; error: { code?: string; message: string } | null };
const TIMEOUT: Answer = { data: null, error: { code: "57014", message: "canceling statement due to statement timeout" } };
const row = (title: string) => ({ entity_kind: "account", entity_id: "11111111-1111-4111-8111-111111111111", chunk_no: 0, title, text: `${title} text`, account_id: null, country: "PL", status: null, published_on: null, source_item_id: null, score: 0.02 });

function fakeDb(answers: readonly Answer[]) {
  const calls: Call[] = [];
  const queue = [...answers];
  const db = { rpc: vi.fn(async (_fn: string, args: Call) => (calls.push(args), queue.shift() ?? { data: [], error: null })) };
  return { db: db as never, calls };
}

beforeEach(() => {
  embed.config = null;
  embed.texts.mockClear();
});

describe("searchDatabase fallbacks", () => {
  it.each([
    {
      name: "a hit with every word: one call, all_words",
      query: "Gdańsk Regional State Fire Service HQ",
      answers: [{ data: [row("Gdańsk Regional State Fire Service HQ")], error: null }],
      queries: ["Gdańsk Regional State Fire Service HQ"],
      hits: 1,
      matched: "all_words",
      slow: undefined,
    },
    {
      name: "no chunk has every word: retried with any of the words",
      query: "Gdańsk straż pożarna grupa dronowa",
      answers: [{ data: [], error: null }, { data: [row("Pomorska straż szkoli się z dronów")], error: null }],
      queries: ["Gdańsk straż pożarna grupa dronowa", "gdańsk or straż or pożarna or grupa or dronowa"],
      hits: 1,
      matched: "any_word",
      slow: undefined,
    },
    {
      name: "one word and nothing found: no retry",
      query: "zzzqx",
      answers: [{ data: [], error: null }],
      queries: ["zzzqx"],
      hits: 0,
      matched: "all_words",
      slow: undefined,
    },
    {
      name: "statement timeout: plain words, no throw",
      query: "drone",
      answers: [TIMEOUT],
      queries: ["drone"],
      hits: 0,
      matched: undefined,
      slow: true,
    },
  ] as const)("$name", async ({ query, answers, queries, hits, matched, slow }) => {
    const { db, calls } = fakeDb(answers);
    const r = await searchDatabase(db, query, { kinds: ["person", "account", "page"] });
    expect(calls.map((c) => c.p_query)).toEqual(queries);
    expect(r.hits).toHaveLength(hits);
    expect(r.matched).toBe(matched);
    expect(r.slow).toBe(slow);
    if (slow) {
      expect(r.note).toContain(SEARCH_TOO_SLOW);
      expect(r.note).not.toMatch(/canceling statement|statement timeout/);
    }
  });

  it("passes the filters and the rank pool from rule_version", async () => {
    const { db, calls } = fakeDb([{ data: [row("x")], error: null }]);
    await searchDatabase(db, "drone", { country: "pl", accountId: "a1", kinds: ["person"] });
    expect(calls[0]?.p_filters).toEqual({ country: "PL", account_id: "a1", kinds: ["person"], rank_pool: 2000 });
  });

  it("a timeout with the meaning branch on is retried with keywords only", async () => {
    embed.config = { baseURL: "http://127.0.0.1:11434/v1", model: "bge-m3" };
    const { db, calls } = fakeDb([TIMEOUT, { data: [row("Gdańsk Regional State Fire Service HQ")], error: null }]);
    const r = await searchDatabase(db, "Gdańsk fire service", { kinds: ["person", "account"] });
    expect(calls.map((c) => Boolean(c.p_embedding))).toEqual([true, false]);
    expect(r.mode).toBe("full_text");
    expect(r.hits).toHaveLength(1);
    expect(r.note).toContain("Meaning search took too long");
    // The query embedding fails fast: no retries, a timeout.
    expect(embed.texts).toHaveBeenCalledWith(embed.config, ["Gdańsk fire service"], { maxRetries: 0, timeoutMs: 5000 });
  });

  it("any other database error still throws (the tool reports it)", async () => {
    const { db } = fakeDb([{ data: null, error: { code: "42501", message: "search_chunks: not allowed" } }]);
    await expect(searchDatabase(db, "drone")).rejects.toThrow("Search failed");
  });
});
