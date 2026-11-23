import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { KEY_PREFIX, keyPrefixOf } from "../rules/key";

/** sha256 hex of a key: the only form stored (mcp_api_key.key_hash). */
export function hashKey(key: string): string {
  return createHash("sha256").update(key, "utf8").digest("hex");
}

/** A new key: 32 random bytes. The plain key is shown once and never stored. */
export function generateKey(): { key: string; prefix: string; hash: string } {
  const key = `${KEY_PREFIX}${randomBytes(32).toString("base64url")}`;
  return { key, prefix: keyPrefixOf(key), hash: hashKey(key) };
}
