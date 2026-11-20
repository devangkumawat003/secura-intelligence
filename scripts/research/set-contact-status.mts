/**
 * Set contact statuses the owner decided (rule 9.6), through the app's own action (setContactStatusAction: add_contact /
 * set_contact_status, audited), signed in as the delegated test approver. Each line of <file.tsv>:
 * "personId<TAB>accountId<TAB>champion|decision_maker|drone_advocate|not_relevant<TAB>reason". Lines starting with # are skipped.
 * Champion needs a Verified role or appearance fact of the person at that account (the database refuses otherwise).
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/set-contact-status.mts <file.tsv>
 */
import fs from "node:fs";
import { createHash } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

const [file = ""] = process.argv.slice(2);
if (!file) throw new Error("usage: set-contact-status.mts <file.tsv>");
const password = `${createHash("sha256").update("secura-p3-db-tests:approver").digest("hex").slice(0, 24)}Aa1!`;
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false } });
const { error } = await db.auth.signInWithPassword({ email: "p3-test-approver@flytbase.com", password });
if (error) throw error;
(globalThis as { __SEED_CLIENT__?: unknown }).__SEED_CLIENT__ = db;
const { setContactStatusAction } = await import("@/modules/champions/server/contact-actions");
for (const line of fs.readFileSync(file, "utf8").split("\n").map((l) => l.trim()).filter((l) => l && !l.startsWith("#"))) {
  const [personId = "", accountId = "", status = "", reason = ""] = line.split("\t");
  const { data: existing } = await db.from("champion").select("id").eq("person_id", personId).eq("agency_account_id", accountId).maybeSingle();
  const fd = new FormData();
  fd.set("personId", personId);
  fd.set("accountId", accountId);
  fd.set("status", status);
  if (reason) fd.set("reason", reason);
  if (existing?.id) fd.set("championId", existing.id);
  const r = await setContactStatusAction(fd);
  console.log(`${r.ok ? "SET" : "NOT SET"} · ${personId} · ${status} · ${r.ok ? r.message : r.error}`);
}
