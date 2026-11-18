import { beforeEach, describe, expect, it } from "vitest";
import { configureGap, isPaused, pauseProvider, resetGates, waitTurn } from "./limiter";

describe("provider gate", () => {
  let clock = 0;
  const now = () => clock;
  const sleep = async (ms: number) => {
    clock += ms;
  };
  beforeEach(() => {
    resetGates();
    clock = 0;
  });

  it("serves calls at least the gap apart", async () => {
    configureGap("google", 1500);
    const at: number[] = [];
    await Promise.all([1, 2, 3].map(() => waitTurn("google", now, sleep).then(() => at.push(clock))));
    expect(at).toEqual([0, 1500, 3000]);
  });

  it("providers do not wait for each other", async () => {
    configureGap("google", 1500);
    configureGap("firecrawl", 2000);
    await waitTurn("google", now, sleep);
    await waitTurn("firecrawl", now, sleep);
    expect(clock).toBe(0);
  });

  it("a 429 pauses the provider for everyone", async () => {
    configureGap("google", 1500);
    pauseProvider("google", 60_000, now);
    await waitTurn("google", now, sleep);
    expect(clock).toBe(60_000);
  });

  it("isPaused: true only after a block, not for the normal gap", async () => {
    configureGap("google", 1500);
    await waitTurn("google", now, sleep);
    expect(isPaused("google", now)).toBe(false);
    pauseProvider("google", 15 * 60_000, now);
    expect(isPaused("google", now)).toBe(true);
  });
});
