/**
 * Words that name a drone dock (owner, 3 Nov 2026: "drone in a box means
 * Docks"). A dock stores, charges and launches a drone by itself, with no
 * pilot on site. English, Dutch, French and German, as Belgian and other
 * European pages write it. Pure.
 *
 * Used by the answer check: a reader may give a dock's vendor as "Unknown"
 * only when its words name a dock, so the fact stays in the page's words.
 * A drone alone ("3 drones", "a Matrice 30T") is never a dock, and neither is
 * "DFR" / "drone as first responder": a programme that can run with a pilot on site.
 */
export const DOCK_WORD_PATTERNS: readonly RegExp[] = [
  // English
  /drone[\s-]*in[\s-]*(?:a|the)[\s-]*box/i,
  /\bdiab'?s?\b/i,
  /\b(?:drone[\s-]?)?dock(?:s|ed|ing)?\b(?![\s-]*(?:worker|yard|side|lands))/i,
  /docking[\s-]?station/i,
  /\bdrone[\s-]?(?:station|nest|hangar|box|port)s?\b/i,
  /\bbase[\s-]?station/i,
  /\bsafety[\s-]drones?\b/i,
  /\bdrone[\s-]shield\b/i,
  /\b(?:autonomous|automated)\s+(?:\w+\s+)?drones?\b/i,
  // Dutch
  /\bdronebox(?:en)?\b|\bdrone-?doos\b|\bdronestation\b|\bdronenest\b|\bdronehangar\b/i,
  /\bdockingstation\b|\bbasisstation\b|\blaadstation\b|\boplaadstation\b/i,
  /\binterventiedrones?\b/i,
  /\b(?:autonome|volautomatische|zelfvliegende|vast opgestelde)\s+(?:\w+)?drones?\b/i,
  /\bbeschermende box\b|\bbox op het dak\b/i,
  // French
  /station d['’]accueil|station de (?:drones?|recharge)|base de drones?|hangar (?:à|a) drones?/i,
  /\bdrones?\s+(?:autonomes?|automatis[ée]e?s?)\b/i,
  /d[ée]coll(?:e|ent) automatiquement/i,
  // German
  /drohnen(?:station|box|hangar|dock)/i,
  /\b(?:autonome|automatisierte|fest installierte)\s+drohnen?\b/i,
];

/** True when the words name a drone dock in any of the languages above. */
export function mentionsDock(words: string): boolean {
  return DOCK_WORD_PATTERNS.some((p) => p.test(words));
}

/** The vendor a reader gives for a dock whose page does not name its maker. */
export const UNKNOWN_DOCK_VENDOR = "Unknown";
export const isUnknownVendorAnswer = (value: unknown): boolean =>
  typeof value === "string" && value.trim().toLowerCase() === UNKNOWN_DOCK_VENDOR.toLowerCase();
