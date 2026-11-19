import { productsIn, provesDock } from "@/shared/dock-models";
import { DOCK_WORDS, withoutDockFalseFriends } from "@/shared/dock-words";

/**
 * Words that name a drone dock (owner, 3 Nov 2026: "drone in a box means
 * Docks"). A dock stores, charges and launches a drone by itself, with no
 * pilot on site. English, Dutch, French and German as patterns below; every other
 * language from the shared list (`SHARED_DOCK_TERMS`). Pure.
 *
 * Used by the answer check: a reader may give a dock's vendor as "Unknown"
 * only when its words name a dock, so the fact stays in the page's words.
 * A drone alone ("3 drones", "a Matrice 30T") is never a dock, and neither is
 * "DFR" / "drone as first responder": a programme that can run with a pilot on site.
 */
export const DOCK_WORD_PATTERNS: readonly RegExp[] = [
  // English
  // "drones-in-a-box" (Citymesh, Belgium) was missed until 19 Nov 2026.
  /drones?[\s-]*in[\s-]*(?:a|the)[\s-]*box/i,
  /\bdiab'?s?\b/i,
  /\b(?:drone[\s-]?)?dock(?:s|ed|ing)?\b(?![\s-]*(?:worker|yard|side|lands))/i,
  /docking[\s-]?station/i,
  /\bdrone[\s-]?(?:station|nest|hangar|box|port)(?:e?s)?\b/i,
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

/**
 * Owner decision 25 (17 Nov 2026): every language's dock words also come from the shared list (30 languages, native
 * words from saved pages). Left out: words that name a first-responder programme, first aid or drones in general
 * rather than a dock (a programme can run with a pilot on site).
 */
const NOT_A_DOCK = /first|f[øo]rst|primo|primer|primeir|pierwsz|ensipartio|respon|soccorso|pomoc|interviniente|\bdfr\b|patrulla|vigil|rete di|aut[oó]nomos?\b|automatyczny/i;
const fold = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
export const SHARED_DOCK_TERMS: readonly string[] = [
  ...new Set(
    Object.entries(DOCK_WORDS)
      // Every language, English, Dutch, French and German included (18 Nov 2026): the patterns above cover their older
      // words, but words added to the shared list later (the UK "remote box", "rooftop box", "Automated Deployment
      // System", 11 Nov 2026) were never read here, so real docks were refused.
      .flatMap(([, words]) => words as readonly string[])
      .filter((w) => !NOT_A_DOCK.test(w))
      .map(fold)
      // Short words ("dock", "dok", "docka") also mean a harbour dock; the English patterns above handle "dock".
      .filter((w) => w.length > 5),
  ),
];
const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
// Start of a word only, so inflected forms count (Finnish "drooniaseman", Polish "stację dokującą" via its own forms).
const SHARED_DOCK_PATTERNS = SHARED_DOCK_TERMS.map((w) => new RegExp(`(^|[^\\p{L}\\p{N}])${escape(w)}`, "u"));

/** True when the words name a drone dock in any language we hold. */
export function mentionsDock(text: string): boolean {
  // A laptop docking station or the "DronePortal" is not a drone dock (`DOCK_FALSE_FRIENDS`, 19 Nov 2026).
  const words = withoutDockFalseFriends(text);
  if (DOCK_WORD_PATTERNS.some((p) => p.test(words))) return true;
  // A dock product by name (DJI Dock 4, Skydio Dock…; `@/shared/dock-models`). An aircraft name (Matrice 3TD, M4TD,
  // M5TD) is not a dock (owner, 19 Nov 2026).
  if (productsIn(words).some(provesDock)) return true;
  const t = fold(words);
  return SHARED_DOCK_PATTERNS.some((p) => p.test(t));
}

/** The vendor a reader gives for a dock whose page does not name its maker. */
export const UNKNOWN_DOCK_VENDOR = "Unknown";
export const isUnknownVendorAnswer = (value: unknown): boolean =>
  typeof value === "string" && value.trim().toLowerCase() === UNKNOWN_DOCK_VENDOR.toLowerCase();
