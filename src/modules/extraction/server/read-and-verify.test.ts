import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const readPage = vi.fn();
const verifyPage = vi.fn();
vi.mock("./reader", () => ({ readPage: (...a: unknown[]) => readPage(...a) }));
vi.mock("./verifier", () => ({ verifyPage: (...a: unknown[]) => verifyPage(...a) }));

const { readAndVerify } = await import("./read-and-verify");
const { AiOffError } = await import("./provider");

const db = {} as never;
const opts = { config: { baseUrl: "http://x", apiKey: null } as never, trigger: "job" as const };
const read = (over: Record<string, unknown> = {}) => ({ runId: "r", status: "succeeded", message: "", proposals: 3, dropped: [], agencies: [], tokensIn: 0, tokensOut: 0, costUsd: 0.1, ...over });

describe("readAndVerify", () => {
  beforeEach(() => {
    readPage.mockReset();
    verifyPage.mockReset();
  });

  it("reads, then checks what was proposed; counts and cost include the second reader's", async () => {
    readPage.mockResolvedValue(read());
    verifyPage.mockResolvedValue({ status: "succeeded", message: "ok", missedProposed: 2, costUsd: 0.05 });
    const r = await readAndVerify(db, "p", opts);
    expect(verifyPage).toHaveBeenCalledWith(db, "p", opts);
    expect(r).toMatchObject({ proposals: 5, verify: { status: "succeeded", missedProposed: 2 } });
    expect(r.costUsd).toBeCloseTo(0.15);
  });

  it.each([
    ["nothing proposed", read({ proposals: 0 })],
    ["the read failed", read({ status: "failed", proposals: 0 })],
    ["the read was skipped", read({ status: "skipped", proposals: 0 })],
  ])("no second reader when %s", async (_n, r) => {
    readPage.mockResolvedValue(r);
    expect((await readAndVerify(db, "p", opts)).verify).toBeNull();
    expect(verifyPage).not.toHaveBeenCalled();
  });

  it("the second reader switched off never fails the read", async () => {
    readPage.mockResolvedValue(read());
    verifyPage.mockRejectedValue(new AiOffError("The second reviewer is switched off."));
    const r = await readAndVerify(db, "p", opts);
    expect(r).toMatchObject({ status: "succeeded", proposals: 3, verify: { status: "off" } });
  });

  it("a second-reader error is reported, the read still succeeds", async () => {
    readPage.mockResolvedValue(read());
    verifyPage.mockRejectedValue(new Error("boom"));
    expect(await readAndVerify(db, "p", opts)).toMatchObject({ status: "succeeded", verify: { status: "failed", message: "boom" } });
  });

  it("the reader's own error reaches the caller, as before", async () => {
    readPage.mockRejectedValue(new AiOffError("The page reader is switched off."));
    await expect(readAndVerify(db, "p", opts)).rejects.toBeInstanceOf(AiOffError);
  });
});
