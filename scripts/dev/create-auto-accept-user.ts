/**
 * Creates (or repairs) the Auto-accept user (owner decision 23, S-local-51): auth user
 * auto-accept@flytbase.com + its app_user row, display name "Auto-accept", role approver, active.
 * The Auto-accept job signs in as it and calls the same RPCs a person uses.
 *
 *   npx tsx --env-file=.env.local scripts/dev/create-auto-accept-user.ts
 *
 * Password: AUTO_ACCEPT_PASSWORD from the environment. When it is unset, a new random one is generated
 * and appended to .env.local (never printed). Idempotent: run it again to reset the password to the
 * env value, the role to approver and the user to active.
 */
import { randomBytes } from "node:crypto";
import { appendFileSync, existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

const EMAIL = "auto-accept@flytbase.com";
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.SUPABASE_ANON_KEY;
if (!url || !serviceKey || !publishableKey) throw new Error("Set NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (use --env-file=.env.local).");

let password = process.env.AUTO_ACCEPT_PASSWORD?.trim() ?? "";
if (!password) {
  password = `${randomBytes(24).toString("base64url")}Aa1!`;
  const envFile = path.join(process.cwd(), ".env.local");
  const text = existsSync(envFile) ? readFileSync(envFile, "utf8") : "";
  if (/^AUTO_ACCEPT_PASSWORD=/m.test(text)) throw new Error(".env.local has an empty AUTO_ACCEPT_PASSWORD line: fill it or delete it, then run again.");
  appendFileSync(envFile, `${text.endsWith("\n") || text === "" ? "" : "\n"}# Auto-accept user (S-local-51), written by scripts/dev/create-auto-accept-user.ts\nAUTO_ACCEPT_PASSWORD=${password}\n`);
  console.log("AUTO_ACCEPT_PASSWORD was unset: a new password was written to .env.local (not shown).");
}

const opts = { auth: { persistSession: false, autoRefreshToken: false } };
const service = createClient(url, serviceKey, opts);

async function userId(): Promise<string | null> {
  const { data, error } = await service.from("app_user").select("id").ilike("email", EMAIL).maybeSingle();
  if (error) throw new Error(`app_user lookup: ${error.message}`);
  return (data as { id: string } | null)?.id ?? null;
}

async function main(): Promise<void> {
let id = await userId();
if (!id) {
  const created = await service.auth.admin.createUser({ email: EMAIL, password, email_confirm: true, user_metadata: { full_name: "Auto-accept" } });
  id = created.data.user?.id ?? (await userId());
  if (!id) throw new Error(`Could not create ${EMAIL}: ${created.error?.message ?? "unknown error"}`);
  console.log(`Created ${EMAIL}.`);
} else {
  const upd = await service.auth.admin.updateUserById(id, { password, email_confirm: true });
  if (upd.error) throw new Error(`Resetting the password of ${EMAIL}: ${upd.error.message}`);
  console.log(`${EMAIL} exists: password reset to the env value.`);
}

const role = await service.from("app_user").update({ role: "approver", active: true, display_name: "Auto-accept" }).eq("id", id);
if (role.error) throw new Error(`Setting ${EMAIL} to approver: ${role.error.message}`);

// Check: it can sign in and the database knows it as the Auto-accept user.
const client = createClient(url as string, publishableKey as string, opts); // both checked at the top
const signIn = await client.auth.signInWithPassword({ email: EMAIL, password });
if (signIn.error) throw new Error(`Signing in as ${EMAIL}: ${signIn.error.message}`);
const who = await client.rpc("is_auto_accept_user");
if (who.error || who.data !== true) throw new Error(`is_auto_accept_user() did not return true: ${who.error?.message ?? String(who.data)}`);
console.log(`OK: ${EMAIL} (app_user ${id}) is active, role approver, and signs in.`);
}

main().catch((err: unknown) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
