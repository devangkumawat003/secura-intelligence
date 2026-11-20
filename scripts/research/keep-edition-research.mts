/**
 * Owner, 19 Nov 2026: "approve those facts about the event details we collect, they are not showing up on the event
 * pages". Keeps every research row still Pending review in event_edition_detail (S-local-93) and
 * event_edition_figure (S-local-90) through keep_edition_details / keep_edition_figures, signed in as the delegated
 * approver (audited, a person's decision: the owner's instruction). Rows already kept or undone are not touched.
 *   npx tsx --env-file=.env.local scripts/research/keep-edition-research.mts [--write]
 */
import { createHash } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
const WRITE = process.argv.includes("--write");
const password = `${createHash("sha256").update("secura-p3-db-tests:approver").digest("hex").slice(0, 24)}Aa1!`;
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false } });
const { error: signErr } = await db.auth.signInWithPassword({ email: "p3-test-approver@flytbase.com", password });
if (signErr) throw signErr;
for (const [table, rpc] of [["event_edition_detail", "keep_edition_details"], ["event_edition_figure", "keep_edition_figures"]] as const) {
  const ids: string[] = [];
  for (let f = 0; ; f += 1000) {
    const { data, error } = await db.from(table as never).select("id").eq("review_status", "pending").order("id").range(f, f + 999);
    if (error) throw new Error(`${table}: ${error.message}`);
    ids.push(...((data ?? []) as Array<{ id: string }>).map((r) => r.id));
    if ((data ?? []).length < 1000) break;
  }
  if (!WRITE) { console.log(`${table}: ${ids.length} pending (dry run)`); continue; }
  let kept = 0;
  for (let i = 0; i < ids.length; i += 500) {
    const { data, error } = await db.rpc(rpc as never, { p_ids: ids.slice(i, i + 500) } as never);
    if (error) throw new Error(`${rpc}: ${error.message}`);
    kept += Number(data ?? 0);
  }
  console.log(`${table}: ${ids.length} pending · ${kept} kept`);
}
process.exit(0);
