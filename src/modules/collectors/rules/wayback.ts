import { z } from "zod";

/**
 * Wayback Machine fallback (owner decision 16, 3 Nov 2026): when a page cannot be fetched or rendered (403, paywall
 * shell, JavaScript only, timeout), the Internet Archive's closest public copy is saved instead, at its own archive
 * address, so the trail says plainly that it is an archived copy and of which day. Pure helpers; I/O in server/wayback.ts.
 */

export const WAYBACK_HOST = "web.archive.org";

/** The availability lookup for one address (closest capture). */
export function waybackLookupUrl(url: string): string {
  return `https://archive.org/wayback/available?url=${encodeURIComponent(url)}`;
}

const availableSchema = z.object({
  archived_snapshots: z
    .object({
      closest: z.object({ available: z.boolean(), status: z.string().optional(), timestamp: z.string().regex(/^\d{14}$/), url: z.string() }).optional(),
    })
    .default({}),
});

export type WaybackCapture = { timestamp: string; capturedOn: string };

/** The closest capture that the archive marks available with HTTP 200, else null. */
export function parseWaybackAvailable(json: unknown): WaybackCapture | null {
  const parsed = availableSchema.safeParse(json);
  const c = parsed.success ? parsed.data.archived_snapshots.closest : undefined;
  if (!c || !c.available || (c.status && c.status !== "200")) return null;
  return { timestamp: c.timestamp, capturedOn: `${c.timestamp.slice(0, 4)}-${c.timestamp.slice(4, 6)}-${c.timestamp.slice(6, 8)}` };
}

/** The archived page as captured, without the archive's toolbar (the `id_` form). */
export const waybackRawUrl = (timestamp: string, url: string) => `https://${WAYBACK_HOST}/web/${timestamp}id_/${url}`;

/** The address a person opens to see the archived copy; this is what the page is saved under. */
export const waybackViewUrl = (timestamp: string, url: string) => `https://${WAYBACK_HOST}/web/${timestamp}/${url}`;

export const isWaybackUrl = (url: string) => /^https?:\/\/web\.archive\.org\/web\//.test(url);

/** The title a saved archive copy carries, so no screen mistakes it for the live page. */
export const waybackTitle = (title: string | null, url: string, capturedOn: string) => `${title?.trim() || url} (Wayback Machine copy of ${capturedOn})`;
