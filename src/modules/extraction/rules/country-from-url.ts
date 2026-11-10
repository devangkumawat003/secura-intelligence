/**
 * The country a website belongs to, from its country-code ending (politiet.no → NO,
 * met.police.uk → GB). Used only when the reader gave no country, so a name like
 * "Politiet" is matched within its own country (owner, 1 Nov 2026). Generic endings
 * (.com, .org, .eu) and country codes sold as brands (.io, .co, .tv, .ai, .me …) give none.
 */
const BRANDED = new Set(["io", "co", "tv", "ai", "me", "fm", "ws", "cc", "to", "ly", "gg", "sh", "ac", "eu", "su", "app", "dev"]);
const RENAMED: Record<string, string> = { uk: "GB" };

export function countryFromUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  let host: string;
  try {
    host = new URL(/^[a-z]+:\/\//i.test(url) ? url : `https://${url}`).hostname.toLowerCase();
  } catch {
    return null;
  }
  const end = host.split(".").pop() ?? "";
  if (!/^[a-z]{2}$/.test(end) || BRANDED.has(end)) return null;
  return RENAMED[end] ?? end.toUpperCase();
}
