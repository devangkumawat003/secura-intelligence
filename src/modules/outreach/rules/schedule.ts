import { z } from "zod";

/** Campaign schedule (S-local-39). Days and hours are passed to lemlist, which does the sending (on hold). */
export const DAYS = [
  { key: "mon", label: "Mon" },
  { key: "tue", label: "Tue" },
  { key: "wed", label: "Wed" },
  { key: "thu", label: "Thu" },
  { key: "fri", label: "Fri" },
  { key: "sat", label: "Sat" },
  { key: "sun", label: "Sun" },
] as const;
export type DayKey = (typeof DAYS)[number]["key"];
const DAY_KEYS = DAYS.map((d) => d.key) as [DayKey, ...DayKey[]];

export const scheduleSchema = z
  .object({
    days: z.array(z.enum(DAY_KEYS)).min(1),
    start_hour: z.number().int().min(0).max(23),
    end_hour: z.number().int().min(1).max(24),
    timezone: z.literal("contact").default("contact"),
    start_date: z.iso.date().nullable().default(null),
  })
  .refine((s) => s.end_hour > s.start_hour, { message: "The end hour must be after the start hour." });
export type Schedule = z.infer<typeof scheduleSchema>;

export const DEFAULT_SCHEDULE: Schedule = { days: ["mon", "tue", "wed", "thu"], start_hour: 9, end_hour: 16, timezone: "contact", start_date: null };

export function parseSchedule(raw: unknown): Schedule | null {
  const r = scheduleSchema.safeParse(raw);
  return r.success ? r.data : null;
}

const hh = (h: number) => `${String(h).padStart(2, "0")}:00`;

/** "Mon to Thu, 09:00 to 16:00 local time" (V7_CampaignStep4). Runs of days collapse to "A to B". */
export function scheduleText(s: Schedule): string {
  const idx = DAYS.map((d, i) => (s.days.includes(d.key) ? i : -1)).filter((i) => i >= 0);
  const parts: string[] = [];
  let i = 0;
  while (i < idx.length) {
    let j = i;
    while (j + 1 < idx.length && (idx[j + 1] ?? 0) === (idx[j] ?? 0) + 1) j++;
    const a = DAYS[idx[i] ?? 0]?.label ?? "";
    const b = DAYS[idx[j] ?? 0]?.label ?? "";
    parts.push(j - i >= 2 ? `${a} to ${b}` : j > i ? `${a}, ${b}` : a);
    i = j + 1;
  }
  return `${parts.join(", ")}, ${hh(s.start_hour)} to ${hh(s.end_hour)} local time`;
}
