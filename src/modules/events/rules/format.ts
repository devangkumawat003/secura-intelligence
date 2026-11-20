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

/**
 * "Commercial UAV Expo 2026" — the series name plus the edition label unless the label already says it.
 * With `originalName` (the series name is shown in English, S-local-70; owner 19 Nov 2026), a label that repeats the
 * original name has it swapped for the English: "Congrès national des sapeurs-pompiers 2025" → "National Firefighters
 * Congress 2025".
 */
export function editionTitle(seriesName: string, editionLabel: string, originalName?: string | null): string {
  const label = editionLabel.trim();
  if (!label) return seriesName;
  if (originalName && originalName !== seriesName) {
    const at = label.toLowerCase().indexOf(originalName.trim().toLowerCase());
    if (at >= 0) {
      const rest = `${label.slice(0, at)} ${label.slice(at + originalName.trim().length)}`.replace(/\s+/g, " ").trim();
      return rest ? `${seriesName} ${rest}` : seriesName;
    }
  }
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
