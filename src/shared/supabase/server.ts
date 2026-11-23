import "server-only";
import { AsyncLocalStorage } from "node:async_hooks";
import { connection } from "next/server";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import type { Database } from "@/shared/db/types";
import { publicEnv } from "@/shared/env";

export type ServerClient = ReturnType<typeof createServerClient<Database>>;

/**
 * S-local-111 (MCP server): a request that is not a browser (an agent with an API key) runs as the key's owner. The
 * MCP route opens that person's session and runs its tools inside `runAsSessionClient`; every `createClient()` in that
 * scope returns this client, so module reads, `requireUser()`, `authorize()` and RLS behave exactly as in the app.
 */
const sessionScope = new AsyncLocalStorage<ServerClient>();

export function runAsSessionClient<T>(client: ServerClient, fn: () => Promise<T>): Promise<T> {
  return sessionScope.run(client, fn);
}

/**
 * Per-request Supabase client acting as the signed-in user (RLS applies).
 * Create a new one per request; never share across requests.
 */
export async function createClient(): Promise<ServerClient> {
  // Session checks read the clock (token expiry). Mark this as request-time
  // work so Cache Components never tries to prerender it.
  await connection();
  const scoped = sessionScope.getStore();
  if (scoped) return scoped;
  const cookieStore = await cookies();

  return createServerClient<Database>(
    publicEnv.NEXT_PUBLIC_SUPABASE_URL,
    publicEnv.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            // Called from a Server Component, where cookies are read-only.
            // The proxy refreshes the session, so this is safe to ignore.
          }
        },
      },
    },
  );
}
