/**
 * Calls per key per minute on the MCP server (S-local-111). Pure: the caller keeps the timestamps.
 * Returns whether this call may run and the timestamps to keep (the window's calls, plus this one when allowed).
 */
export const MCP_CALLS_PER_MINUTE = 60;

export function takeCall(
  recent: readonly number[],
  now: number,
  limit = MCP_CALLS_PER_MINUTE,
  windowMs = 60_000,
): { allowed: boolean; kept: number[] } {
  const kept = recent.filter((t) => now - t < windowMs);
  if (kept.length >= limit) return { allowed: false, kept };
  return { allowed: true, kept: [...kept, now] };
}
