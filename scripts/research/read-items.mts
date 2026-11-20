/**
 * Read given saved pages again with the app's own "Read with AI" action (readPageWithAiAction: reader, then the second
 * reader), signed in as the delegated test approver, even when the AI has read them before (e.g. an older reader prompt
 * missed a person). The reader only proposes; nothing is accepted.
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/read-items.mts <itemId> [itemId…]
 */
import { createHash } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

const ids = process.argv.slice(2).filter((x) => /^[0-9a-f-]{36}$/.test(x));
if (!ids.length) throw new Error("usage: read-items.mts <itemId> [itemId…]");
const password = `${createHash("sha256").update("secura-p3-db-tests:approver").digest("hex").slice(0, 24)}Aa1!`;
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false } });
const { error } = await db.auth.signInWithPassword({ email: "p3-test-approver@flytbase.com", password });
if (error) throw error;
(globalThis as { __SEED_CLIENT__?: unknown }).__SEED_CLIENT__ = db;
const { readPageWithAiAction } = await import("@/modules/extraction/server/actions");
for (const id of ids) {
  const r = await readPageWithAiAction({ itemId: id });
  console.log(`${r.ok ? "read" : "NOT READ"} · ${id} · ${r.message.slice(0, 200)}`);
}
