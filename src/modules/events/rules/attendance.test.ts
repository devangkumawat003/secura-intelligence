import { describe, expect, it } from "vitest";
import { ATTENDANCE_RANK, attendanceOf, isAttending, type AttendanceValue } from "./attendance";

describe("attendance (S-local-91)", () => {
  it.each<[string | null, string | null, AttendanceValue]>([
    [null, null, "none"],
    ["undecided", null, "none"],
    ["maybe", null, "none"],
    ["go", null, "going"],
    ["go", "L1", "L1"],
    ["go", "L2", "L2"],
    ["go", "L3", "L3"],
    ["go", "L9", "going"],
    ["no_go", null, "not_going"],
    ["no_go", "L1", "not_going"],
  ])("decision %s, level %s → %s", (d, l, v) => {
    expect(attendanceOf(d, l)).toBe(v);
  });

  it("sorts L1, L2, L3, Going, Not set, Not going", () => {
    const order = (["not_going", "none", "going", "L3", "L1", "L2"] as AttendanceValue[]).sort((a, b) => ATTENDANCE_RANK[a] - ATTENDANCE_RANK[b]);
    expect(order).toEqual(["L1", "L2", "L3", "going", "none", "not_going"]);
  });

  it("Going and every level count as attending", () => {
    expect(["going", "L1", "L2", "L3"].every((v) => isAttending(v as AttendanceValue))).toBe(true);
    expect(isAttending("none")).toBe(false);
    expect(isAttending("not_going")).toBe(false);
  });
});
