// Pure helpers for mention context and event names (no I/O).
import type { MentionContext } from "./types";

const str = (v: unknown): string | null => (typeof v === "string" && v.trim() !== "" ? v.trim() : null);

/** Read the known context keys; anything else is ignored. */
export function parseMentionContext(raw: unknown): MentionContext {
  const obj = raw && typeof raw === "object" && !Array.isArray(raw) ? (raw as Record<string, unknown>) : {};
  const country = str(obj.country)?.toUpperCase() ?? null;
  const yearRaw = typeof obj.year === "number" ? obj.year : Number(str(obj.year));
  const year = Number.isInteger(yearRaw) && yearRaw >= 1990 && yearRaw <= 2100 ? yearRaw : null;
  return {
    country: country && /^[A-Z]{2}$/.test(country) ? country : null,
    year,
    email: str(obj.email),
    domain: str(obj.domain),
    title: str(obj.title),
  };
}

const YEAR = /\b(19[9]\d|20\d{2})\b/;

/** "Iberian Emergency Tech Forum 2026" → { name: "Iberian Emergency Tech Forum", year: 2026 }. */
export function splitEventYear(text: string, contextYear: number | null): { name: string; year: number | null } {
  const m = YEAR.exec(text);
  const year = contextYear ?? (m ? Number(m[1]) : null);
  const name = m ? text.replace(m[0], " ").replace(/\s+/g, " ").replace(/[\s,–—-]+$/u, "").trim() : text.trim();
  return { name: name || text.trim(), year };
}
