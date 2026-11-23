"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { z } from "zod";
import type { ActionResult } from "@/shared/kit";
import { plainRpcError } from "@/shared/db-errors";
import { requireUser } from "@/shared/auth/session";
import { createClient } from "@/shared/supabase/server";
import { EXPIRATIONS, expiresAtFor } from "../rules/key";
import { generateKey } from "./keys";

/**
 * Settings › API keys (S-local-111): create a key (shown once) and revoke one. Same audited RPCs for everyone; the
 * database checks the person is an active flytbase.com user, the 10-key limit and who may revoke.
 */
const createSchema = z.object({
  name: z.string().trim().min(1, "Name the key, e.g. My Claude Code.").max(80),
  expiration: z.enum(EXPIRATIONS),
});

export type CreateKeyResult = { ok: true; key: string; name: string; expiresAt: string | null } | { ok: false; error: string };

export async function createApiKeyAction(input: { name: string; expiration: string }): Promise<CreateKeyResult> {
  try {
    await requireUser();
    const parsed = createSchema.safeParse(input);
    if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Check the fields." };
    const { key, prefix, hash } = generateKey();
    const expiresAt = expiresAtFor(parsed.data.expiration, new Date());
    const supabase = await createClient();
    const { error } = await supabase.rpc("create_mcp_api_key", {
      p_name: parsed.data.name,
      p_key_prefix: prefix,
      p_key_hash: hash,
      ...(expiresAt ? { p_expires_at: expiresAt } : {}),
    });
    if (error) {
      if (error.code === "54000") return { ok: false, error: "You have 10 working keys. Revoke one first." };
      if (error.code === "42501") return { ok: false, error: "Only active flytbase.com users can create API keys." };
      return { ok: false, error: plainRpcError(error, "Could not create the key") };
    }
    revalidatePath("/settings/api-keys");
    return { ok: true, key, name: parsed.data.name, expiresAt };
  } catch (err) {
    unstable_rethrow(err);
    console.error("mcp: create key failed", err);
    return { ok: false, error: "Could not create the key. Try again." };
  }
}

const revokeSchema = z.object({ id: z.uuid() });

export async function revokeApiKeyAction(fd: FormData): Promise<ActionResult> {
  try {
    await requireUser();
    const parsed = revokeSchema.safeParse({ id: fd.get("id") });
    if (!parsed.success) return { ok: false, error: "Unknown key." };
    const supabase = await createClient();
    const { error } = await supabase.rpc("revoke_mcp_api_key", { p_id: parsed.data.id, p_reason: "Revoked in Settings › API keys" });
    if (error) return { ok: false, error: error.code === "42501" ? "Only the key's owner or an admin can revoke it." : plainRpcError(error, "Could not revoke the key") };
    revalidatePath("/settings/api-keys");
    return { ok: true, message: "Revoked. The key stops working on its next call." };
  } catch (err) {
    unstable_rethrow(err);
    console.error("mcp: revoke key failed", err);
    return { ok: false, error: "Could not revoke the key. Try again." };
  }
}
