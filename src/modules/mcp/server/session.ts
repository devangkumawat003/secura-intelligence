import "server-only";
import { createServerClient } from "@supabase/ssr";
import type { Database } from "@/shared/db/types";
import { publicEnv } from "@/shared/env";
import { createAdminClient } from "@/shared/supabase/admin";
import type { ServerClient } from "@/shared/supabase/server";

/**
 * The key owner's own Supabase session for MCP calls (S-local-111). The service role is used only to make a one-time
 * sign-in token for that person (Auth admin magic link: no email is sent); the token is exchanged for a normal session,
 * signed by Supabase with the access-token hook's claims. Every read then runs as that person under RLS.
 * Sessions are kept in memory per person and opened again after 45 minutes (tokens last an hour).
 */
const REOPEN_AFTER_MS = 45 * 60_000;

type Jar = { cookies: Map<string, string>; openedAt: number };
const jars = new Map<string, Jar>();
const opening = new Map<string, Promise<Jar>>();

function clientFor(jar: Jar): ServerClient {
  return createServerClient<Database>(publicEnv.NEXT_PUBLIC_SUPABASE_URL, publicEnv.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, {
    cookies: {
      getAll: () => [...jar.cookies].map(([name, value]) => ({ name, value })),
      setAll: (list) => {
        for (const { name, value, options } of list) {
          if (!value || options?.maxAge === 0) jar.cookies.delete(name);
          else jar.cookies.set(name, value);
        }
      },
    },
  });
}

async function open(userId: string, email: string): Promise<Jar> {
  const admin = createAdminClient();
  const { data, error } = await admin.auth.admin.generateLink({ type: "magiclink", email });
  if (error || !data.properties?.hashed_token) throw new Error(`could not open a session: ${error?.message ?? "no token"}`);
  if (data.user?.id !== userId) throw new Error("could not open a session: the key's owner does not match");
  const jar: Jar = { cookies: new Map(), openedAt: Date.now() };
  const { data: verified, error: verifyError } = await clientFor(jar).auth.verifyOtp({ type: "magiclink", token_hash: data.properties.hashed_token });
  if (verifyError || verified.user?.id !== userId) throw new Error(`could not open a session: ${verifyError?.message ?? "wrong user"}`);
  return jar;
}

/** A client acting as this person. Concurrent calls for the same person share one sign-in. */
export async function sessionClientFor(userId: string, email: string): Promise<ServerClient> {
  const jar = jars.get(userId);
  if (jar && Date.now() - jar.openedAt < REOPEN_AFTER_MS) return clientFor(jar);
  let pending = opening.get(userId);
  if (!pending) {
    pending = open(userId, email).finally(() => opening.delete(userId));
    opening.set(userId, pending);
  }
  const fresh = await pending;
  jars.set(userId, fresh);
  return clientFor(fresh);
}
