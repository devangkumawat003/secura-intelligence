import { describe, expect, it } from "vitest";
import { DRONE_SESSION_TOPICS, isDroneSession, OTHER_SESSION_TOPICS, SESSION_TOPICS } from "./vocab";

describe("session topics (S-local-105, S-local-110)", () => {
  it("is the seven drone topics plus the three other topics", () => {
    expect(DRONE_SESSION_TOPICS).toHaveLength(7);
    expect(OTHER_SESSION_TOPICS).toEqual(["remote_monitoring", "ai_video_analytics", "perimeter_critical_infrastructure"]);
    expect(SESSION_TOPICS).toHaveLength(10);
  });
  it.each([
    [["drones"], true],
    [["counter_drone"], true],
    [["security_drones", "perimeter_critical_infrastructure"], true],
    [["remote_monitoring"], false],
    [["ai_video_analytics", "perimeter_critical_infrastructure"], false],
    [[], false],
  ])("isDroneSession(%j) = %s", (topics, want) => {
    expect(isDroneSession(topics)).toBe(want);
  });
});
