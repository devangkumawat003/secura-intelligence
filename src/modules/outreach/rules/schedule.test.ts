import { describe, expect, it } from "vitest";
import { DEFAULT_SCHEDULE, parseSchedule, scheduleText, type Schedule } from "./schedule";

const s = (days: Schedule["days"], start = 9, end = 16): Schedule => ({ ...DEFAULT_SCHEDULE, days, start_hour: start, end_hour: end });

describe("schedule summary (V7_CampaignStep4)", () => {
  it.each([
    [s(["mon", "tue", "wed", "thu"]), "Mon to Thu, 09:00 to 16:00 local time"],
    [s(["mon", "wed", "fri"], 8, 12), "Mon, Wed, Fri, 08:00 to 12:00 local time"],
    [s(["mon", "tue", "thu", "fri"]), "Mon, Tue, Thu, Fri, 09:00 to 16:00 local time"],
    [s(["tue"]), "Tue, 09:00 to 16:00 local time"],
  ] as const)("%j → %s", (sched, want) => {
    expect(scheduleText(sched)).toBe(want);
  });
  it("rejects no days or an end before the start", () => {
    expect(parseSchedule({ ...DEFAULT_SCHEDULE, days: [] })).toBeNull();
    expect(parseSchedule({ ...DEFAULT_SCHEDULE, start_hour: 16, end_hour: 9 })).toBeNull();
    expect(parseSchedule({})).toBeNull();
    expect(parseSchedule(DEFAULT_SCHEDULE)).toEqual(DEFAULT_SCHEDULE);
  });
});
