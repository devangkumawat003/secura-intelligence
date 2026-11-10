/**
 * Pure display helpers for events and communities. Dates in UTC so server and
 * browser render the same strings. Unit-tested.
 */

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "14 May 2026", "May 2026" (precision month), or the year, or null. */
export function editionDate(startDate: string | null, precision: string | null, year: number | null): string | null {
  if (startDate) {
    const [y, m, d] = startDate.split("-");
    const month = MONTHS[Number(m) - 1];
    if (!month) return y ?? null;
    return precision === "month" ? `${month} ${y}` : `${Number(d)} ${month} ${y}`;
  }
  return year ? String(year) : null;
}

/** "Commercial UAV Expo 2026" — the series name plus the edition label unless the label already says it. */
export function editionTitle(seriesName: string, editionLabel: string): string {
  const label = editionLabel.trim();
  if (!label) return seriesName;
  if (label.toLowerCase().includes(seriesName.trim().toLowerCase())) return label;
  return `${seriesName} ${label}`;
}

/** "Lisbon · 14 May 2026" from the parts that are known. */
export function placeAndDate(city: string | null, date: string | null): string | null {
  return [city, date].filter(Boolean).join(" · ") || null;
}

/** "Since Mar 2021", "Mar 2021 – Jun 2024", "Until Jun 2024", or null. */
export function membershipPeriod(since: string | null, until: string | null): string | null {
  const fmt = (iso: string | null) => (iso ? editionDate(iso, "month", null) : null);
  const s = fmt(since);
  const u = fmt(until);
  if (s && u) return `${s} – ${u}`;
  if (s) return `Since ${s}`;
  if (u) return `Until ${u}`;
  return null;
}
