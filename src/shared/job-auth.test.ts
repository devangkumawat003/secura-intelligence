import { describe, expect, it, vi } from "vitest";

vi.mock("./server-env", () => ({ serverEnv: { JOB_SECRET: "a-test-secret-of-24-chars" } }));
const { refuseJobCall } = await import("./job-auth");

const call = (auth?: string) => new Request("https://app.test/api/jobs/x", { method: "POST", headers: auth === undefined ? {} : { authorization: auth } });

describe("NFR-9 job routes: Bearer JOB_SECRET", () => {
  it.each([
    ["right secret → runs", "Bearer a-test-secret-of-24-chars", null],
    ["no header → 401", undefined, 401],
    ["wrong secret → 401", "Bearer a-test-secret-of-24-charz", 401],
    ["different length → 401", "Bearer short", 401],
    ["no Bearer word → 401", "a-test-secret-of-24-chars", 401],
  ])("%s", (_n, auth, status) => {
    const r = refuseJobCall(call(auth));
    expect(r?.status ?? null).toBe(status);
  });
});
