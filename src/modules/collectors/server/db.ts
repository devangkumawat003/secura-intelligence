import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/shared/db/types";
import { createAdminClient } from "@/shared/supabase/admin";

/** Feeds run as a job (service role). Reads for screens use the person's client. */
export type Db = SupabaseClient<Database>;
export const jobDb = (): Db => createAdminClient();

export const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** A fixed public index (news.google.com, api.ted.europa.eu) or an RSS address a person set: https only, no local hosts. */
export function checkIndexUrl(raw: string): URL {
  const url = new URL(raw);
  if (url.protocol !== "https:") throw new Error(`Only https addresses can be read: ${raw}`);
  const h = url.hostname.toLowerCase();
  if (h === "localhost" || /^[\d.]+$/.test(h) || h.includes(":") || h.endsWith(".local") || h.endsWith(".internal")) throw new Error(`Refused address: ${raw}`);
  return url;
}

export async function fetchText(url: string, init: RequestInit & { timeoutMs?: number } = {}): Promise<{ status: number; text: string }> {
  checkIndexUrl(url);
  const res = await fetch(url, { ...init, headers: { "user-agent": "Mozilla/5.0 (compatible; SecuraMarketingIntelligence/0.1; research feeds)", accept: "*/*", ...(init.headers ?? {}) }, signal: AbortSignal.timeout(init.timeoutMs ?? 20_000) });
  return { status: res.status, text: await res.text() };
}
