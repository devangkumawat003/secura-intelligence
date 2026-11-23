import "server-only";
import { unstable_rethrow } from "next/navigation";
import { listAppUsers } from "@/modules/admin/server";
import { requireUser } from "@/shared/auth/session";
import { createClient } from "@/shared/supabase/server";
import { keyStatus, type KeyStatus } from "../rules/key";

/** Settings › API keys (S-local-111): the person's own keys; an admin sees everyone's. Render inside <Suspense>. */
export type ApiKeyRow = {
  id: string;
  name: string;
  keyPrefix: string;
  createdAt: string;
  expiresAt: string | null;
  lastUsedAt: string | null;
  revokedAt: string | null;
  status: KeyStatus;
  ownerId: string;
  ownerLabel: string;
  isMine: boolean;
  callsLast30Days: number;
};

export async function listApiKeys(): Promise<{ rows: ApiKeyRow[]; isAdmin: boolean }> {
  try {
    const user = await requireUser();
    const isAdmin = user.tokenRole === "admin";
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("mcp_api_key")
      .select("id, user_id, name, key_prefix, created_at, expires_at, last_used_at, revoked_at")
      .order("revoked_at", { ascending: false, nullsFirst: true })
      .order("created_at", { ascending: false })
      .limit(500);
    if (error) throw new Error(`Could not load API keys: ${error.message}`);
    const keys = data ?? [];
    const since = new Date(Date.now() - 30 * 86_400_000).toISOString();
    const [users, counts] = await Promise.all([
      isAdmin ? listAppUsers() : Promise.resolve([]),
      Promise.all(
        keys.map(async (k) => {
          const { count, error: countError } = await supabase.from("mcp_request").select("id", { count: "exact", head: true }).eq("key_id", k.id).gte("created_at", since);
          if (countError) throw new Error(`Could not count API key calls: ${countError.message}`);
          return count ?? 0;
        }),
      ),
    ]);
    const names = new Map(users.map((u) => [u.id, u.display_name ?? u.email]));
    const now = new Date();
    const rows = keys.map((k, i) => ({
      id: k.id,
      name: k.name,
      keyPrefix: k.key_prefix,
      createdAt: k.created_at,
      expiresAt: k.expires_at,
      lastUsedAt: k.last_used_at,
      revokedAt: k.revoked_at,
      status: keyStatus(k, now),
      ownerId: k.user_id,
      ownerLabel: k.user_id === user.id ? "You" : (names.get(k.user_id) ?? "Another member"),
      isMine: k.user_id === user.id,
      callsLast30Days: counts[i] ?? 0,
    }));
    return { rows, isAdmin };
  } catch (err) {
    unstable_rethrow(err);
    throw err;
  }
}
