import { BOARD_COLUMNS } from "./lane";
import type { TenderLane } from "./vocab";

/**
 * Money on a card in compact form ("NOK 300M", "€450K"): UI/UX Pro Max rule
 * "number formatting: use abbreviations" (en-US compact: K, M, B). Pure; currency code when Intl does
 * not know it.
 */
export function compactMoney(amount: number | null, currency: string | null): string | null {
  if (amount === null || !Number.isFinite(amount)) return null;
  try {
    return new Intl.NumberFormat("en-US", { style: currency ? "currency" : "decimal", currency: currency ?? undefined, notation: "compact", maximumFractionDigits: 1 }).format(amount);
  } catch {
    return `${currency ?? ""} ${new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(amount)}`.trim();
  }
}

/** On a phone the board shows one column: the first of Act now → Open → Planning with notices, else Act now. */
export function defaultMobileLane(counts: Readonly<Record<TenderLane, number>>): TenderLane {
  for (const lane of ["closing_soon", "open", "early"] as const) if (counts[lane] > 0) return lane;
  return BOARD_COLUMNS.find((l) => counts[l] > 0) ?? "closing_soon";
}
