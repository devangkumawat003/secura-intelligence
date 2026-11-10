/**
 * Date helpers for rule modules. All calendar maths is in UTC so results do
 * not depend on the server's time zone.
 */

/** `date` plus `months` calendar months (day clamped to the target month's length). */
export function addMonths(date: Date, months: number): Date {
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth() + months;
  const lastDay = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  return new Date(
    Date.UTC(
      year,
      month,
      Math.min(date.getUTCDate(), lastDay),
      date.getUTCHours(),
      date.getUTCMinutes(),
      date.getUTCSeconds(),
      date.getUTCMilliseconds(),
    ),
  );
}

/** `date` plus `days` days. */
export function addDays(date: Date, days: number): Date {
  return new Date(date.getTime() + days * 86_400_000);
}

/** True when `date` is no older than `months` before `now` (inclusive). */
export function isWithinMonths(date: Date, now: Date, months: number): boolean {
  return date.getTime() >= addMonths(now, -months).getTime();
}

/** `YYYY-MM` in UTC. */
export function monthKey(date: Date): string {
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
}
