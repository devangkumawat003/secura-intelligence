/**
 * MCP API keys (S-local-111, owner 23 Nov 2026). Pure: the key's shape, how it is read from a request, its prefix,
 * expiration choices and status. Hashing and random bytes live in the server (server/keys.ts).
 */

/** Every key starts with this, so a leaked key is easy to recognise (GitHub `ghp_`, Stripe `sk_` convention). */
export const KEY_PREFIX = "smi_";

/** `smi_` + 32 random bytes in base64url (43 characters). */
export const KEY_PATTERN = /^smi_[A-Za-z0-9_-]{43}$/;

/** What the list shows of a key: `smi_` + its first 8 characters. */
export function keyPrefixOf(key: string): string {
  return key.slice(0, KEY_PREFIX.length + 8);
}

/** The key from `Authorization: Bearer smi_…`, or null when the header is missing or not one of our keys. */
export function bearerKey(header: string | null | undefined): string | null {
  const m = /^Bearer\s+(\S+)$/i.exec((header ?? "").trim());
  const key = m?.[1];
  return key && KEY_PATTERN.test(key) ? key : null;
}

/** Expiration choices when a key is made (the GitHub / OpenAI key dialogs offer the same). */
export const EXPIRATIONS = ["30", "90", "365", "never"] as const;
export type Expiration = (typeof EXPIRATIONS)[number];
export const DEFAULT_EXPIRATION: Expiration = "90";
export const EXPIRATION_LABELS: Record<Expiration, string> = { "30": "30 days", "90": "90 days", "365": "1 year", never: "No expiration" };

/** When a key made now with this choice stops working; null = No expiration. */
export function expiresAtFor(choice: Expiration, now: Date): string | null {
  if (choice === "never") return null;
  return new Date(now.getTime() + Number(choice) * 86_400_000).toISOString();
}

export type KeyStatus = "active" | "expired" | "revoked";
export const KEY_STATUS_LABELS: Record<KeyStatus, string> = { active: "Active", expired: "Expired", revoked: "Revoked" };

export function keyStatus(row: { expires_at: string | null; revoked_at: string | null }, now: Date): KeyStatus {
  if (row.revoked_at) return "revoked";
  if (row.expires_at && new Date(row.expires_at).getTime() <= now.getTime()) return "expired";
  return "active";
}
