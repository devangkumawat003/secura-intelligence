/**
 * Attendance on the event page and the All events list (S-local-91): one screen value
 * maps to event_participation.decision + level. Maybe (S-local-60) is no longer offered;
 * an old Maybe reads as Not set.
 */
export const ATTENDANCE_VALUES = ["none", "going", "not_going", "L1", "L2", "L3"] as const;
export type AttendanceValue = (typeof ATTENDANCE_VALUES)[number];
export const ATTENDANCE_LEVELS = ["L1", "L2", "L3"] as const;
export type AttendanceLevel = (typeof ATTENDANCE_LEVELS)[number];

export function attendanceOf(decision: string | null | undefined, level: string | null | undefined): AttendanceValue {
  if (decision === "go") return level === "L1" || level === "L2" || level === "L3" ? level : "going";
  if (decision === "no_go") return "not_going";
  return "none";
}

/** Sort by attendance: L1, L2, L3, Going, Not set, Not going. */
export const ATTENDANCE_RANK: Record<AttendanceValue, number> = { L1: 0, L2: 1, L3: 2, going: 3, none: 4, not_going: 5 };

export const isAttending = (v: AttendanceValue) => v === "going" || v === "L1" || v === "L2" || v === "L3";
