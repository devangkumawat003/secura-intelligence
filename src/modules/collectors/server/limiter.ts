import "server-only";

/**
 * Polite pace per outside service (owner decision 20, the radar): one gate per provider, shared by every caller in
 * the process (the radar's lanes, the sweep script, the Researcher chat), so two lanes never burst the same service.
 * After a 429 the provider pauses for everyone. One process only; several workers would need a database-backed gate.
 */
export type Provider = "google" | "firecrawl";

type Gate = { gapMs: number; next: number; chain: Promise<void> };

const DEFAULT_GAP: Record<Provider, number> = { google: 1500, firecrawl: 2000 };
/** How long a block pauses a provider: Google's block lasts (15 min), Firecrawl's per-minute window resets (60 s). */
const BLOCK_PAUSE: Record<Provider, number> = { google: 15 * 60_000, firecrawl: 60_000 };
const gates = new Map<Provider, Gate>();

function gate(p: Provider): Gate {
  let g = gates.get(p);
  if (!g) {
    g = { gapMs: DEFAULT_GAP[p], next: 0, chain: Promise.resolve() };
    gates.set(p, g);
  }
  return g;
}

/** Set the gap between calls (from `rule_version 'radar'`). */
export function configureGap(p: Provider, gapMs: number): void {
  gate(p).gapMs = Math.max(0, gapMs);
}

/** Waits for this provider's turn; calls are served one by one, at least `gapMs` apart. */
export function waitTurn(p: Provider, now: () => number = Date.now, sleep: (ms: number) => Promise<void> = (ms) => new Promise((r) => setTimeout(r, ms))): Promise<void> {
  const g = gate(p);
  const turn = g.chain.then(async () => {
    const wait = g.next - now();
    if (wait > 0) await sleep(wait);
    g.next = Math.max(g.next, now()) + g.gapMs;
  });
  g.chain = turn.catch(() => undefined);
  return turn;
}

/** Tests only: how long a block pauses a provider. */
export function configureBlockPause(p: Provider, ms: number): void {
  BLOCK_PAUSE[p] = ms;
}

/** After a 429: nobody calls this provider for `ms` (default: the provider's block pause). */
export function pauseProvider(p: Provider, ms: number = BLOCK_PAUSE[p], now: () => number = Date.now): void {
  const g = gate(p);
  g.next = Math.max(g.next, now() + ms);
}

/** Is this provider paused after a block (longer than its normal gap)? */
export function isPaused(p: Provider, now: () => number = Date.now): boolean {
  const g = gate(p);
  return g.next - now() > g.gapMs;
}

/** How long until this provider's next call may go out (0 when it is free now). */
export function waitMs(p: Provider, now: () => number = Date.now): number {
  return Math.max(0, gate(p).next - now());
}

/** Tests only. */
export function resetGates(): void {
  gates.clear();
}
