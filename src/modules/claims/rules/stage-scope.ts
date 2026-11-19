import { describesInstalledDrone, DOCK_PRODUCT_WORDS, productsIn, provesDock } from "@/shared/dock-models";
import { DOCK_WORDS, withoutDockFalseFriends } from "@/shared/dock-words";
import type { StageScope } from "./stage";

/**
 * S-local-45 (owner, 11 Nov 2026): is a stage fact about the dock / DFR
 * programme, or about drones in general? Decided by code from the proof quote's
 * own words, never guessed; a person can change it on the fact page.
 *
 * Words: every language's dock words (shared with the page word sort), plus the
 * dock products by name. A dock-only aircraft (Matrice 3TD, M4TD, M5TD…) is NOT a
 * dock word (owner, 19 Nov 2026: "don't treat dock aircraft as docks"). A few page-sort words are too broad to say a stage fact is
 * about a dock (they also mean first aid, first response in general, aerial
 * patrols, any hangar, or onboard autonomy), so they are left out here.
 */
const TOO_BROAD = new Set(
  [
    "first responder",
    "første responder",
    "primo intervento",
    "primo soccorso",
    "pierwsza pomoc",
    "primera respuesta",
    "primeira resposta",
    "patrullas aéreas",
    "hangár",
    // "autonomous drone" in French and Spanish also means onboard autonomy (a drone that follows a person), not a dock.
    "drone autonome",
    "dron autónomo",
    "drones autónomos",
  ].map((w) => w.normalize("NFKC").toLowerCase()),
);

// The dock products by name (one list: `@/shared/dock-models`, checked on the web 18 Nov 2026), plus the generic product
// word. Dock aircraft are left out since 19 Nov 2026 (owner).
const PRODUCTS = [...DOCK_PRODUCT_WORDS, "drone-in-a-box"];

const fold = (s: string) => s.normalize("NFKC").toLowerCase();
const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const STAGE_SCOPE_WORDS: readonly string[] = [
  ...new Set(
    [...Object.values(DOCK_WORDS).flat(), ...PRODUCTS]
      .map(fold)
      .filter((w) => w && !TOO_BROAD.has(w)),
  ),
];

/** The dock words found in `quote` (whole words for short tokens, as in the page word sort). */
export function dockWordsIn(quote: string): string[] {
  const t = fold(withoutDockFalseFriends(quote));
  return STAGE_SCOPE_WORDS.filter((w) =>
    w.length <= 4
      ? new RegExp(
          `(^|[^\\p{L}\\p{N}])${escape(w)}([^\\p{L}\\p{N}]|$)`,
          "u",
        ).test(t)
      : t.includes(w),
  );
}

/** "dock" when the quote names a dock, a dock product, a drone-in-a-box or an installed drone; else "drones" (an aircraft name alone is "drones"). */
export const stageScopeFromWords = (quote: string): StageScope =>
  dockWordsIn(quote).length > 0 || productsIn(quote).some(provesDock) || describesInstalledDrone(quote) ? "dock" : "drones";

/**
 * The value to store for a new fact: a stage fact gets `scope` from its proof
 * quote unless a person already chose one. Other facts are returned unchanged.
 */
export function withStageScope<V extends Record<string, unknown>>(claimType: string, value: V, quote: string): V {
  if (claimType !== "stage" || value.scope === "dock" || value.scope === "drones") return value;
  return { ...value, scope: stageScopeFromWords(quote) };
}
