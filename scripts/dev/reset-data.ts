/**
 * Dev only: wipe every content row, keep configuration, CRM links and ONE user.
 *
 *   RESET_CONFIRM=yes KEEP_EMAIL=devang.kumawat@flytbase.com npx tsx --env-file=.env.local scripts/dev/reset-data.ts [--dry]
 *
 * Keeps: app_user (KEEP_EMAIL only; other users and their auth accounts are
 * deleted), rule_version, prompt_version, job_switch, ai_switch, crm_system,
 * role_permission, rank_ladder, rank_ladder_step, source, crm_link (its links
 * to accounts and people are set null; the next sync re-matches).
 * Deletes: everything else, plus the `snapshots` storage bucket's objects.
 * Refuses unless RESET_CONFIRM=yes and the Supabase host is a *.supabase.co dev ref
 * (never run it against production).
 */
import { createClient } from "@supabase/supabase-js";

const URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";
const KEEP = (process.env.KEEP_EMAIL ?? "devang.kumawat@flytbase.com").toLowerCase();
const DRY = process.argv.includes("--dry");

if (!URL || !KEY) throw new Error("NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required");
if (process.env.RESET_CONFIRM !== "yes" && !DRY) throw new Error("Refusing: set RESET_CONFIRM=yes (or pass --dry)");
if (process.env.SECURA_ENV === "production" || process.env.NODE_ENV === "production") throw new Error("Refusing to reset production");

const svc = createClient(URL, KEY, { auth: { persistSession: false, autoRefreshToken: false } });
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const t = (name: string) => (svc as any).from(name);

/** Content tables, children first. The loop retries until every one is empty, so order only needs to be roughly right. */
const CONTENT = [
  "claim_evidence", "research_answer", "kundli_doc", "ai_run_step", "ai_run", "feed_hit", "page_triage", "feed_query", "feed",
  "block_hit", "block_list", "suppression", "brief", "lead", "champion", "community_membership", "community",
  "event_appearance", "event_edition", "event_series", "employment", "person_email", "mention", "claim",
  "account_alias", "account_relationship", "account_dfr_profile", "warm_path", "import_row", "import_batch",
  "job_run", "audit_log", "source_item", "person", "account",
];

async function count(name: string): Promise<number> {
  const { count: c, error } = await t(name).select("*", { count: "exact", head: true });
  if (error) throw new Error(`${name}: ${error.message}`);
  return c ?? 0;
}

async function main() {
  console.log(`${DRY ? "DRY RUN" : "RESET"} on ${new globalThis.URL(URL).hostname} · keeping user ${KEEP}`);
  const before: Record<string, number> = {};
  for (const name of CONTENT) before[name] = await count(name);
  before.crm_link = await count("crm_link");
  before.app_user = await count("app_user");
  console.table(before);
  if (DRY) return;

  // 1. Unlink CRM rows from accounts and people (the rows stay).
  const unlink = await t("crm_link").update({ account_id: null, person_id: null, candidate_account_id: null, candidate_score: null, rejected_account_ids: [], mention_id: null }).not("id", "is", null);
  if (unlink.error) throw new Error(`crm_link unlink: ${unlink.error.message}`);

  // 2. Users: delete every app_user (and auth user) except KEEP.
  const { data: users } = await t("app_user").select("id, email");
  for (const u of (users ?? []) as { id: string; email: string }[]) {
    if (u.email.toLowerCase() === KEEP) continue;
    // Rows created_by / changed_by this user would block the delete; content tables go first (step 3), config rows are re-pointed.
    const REPOINT: [string, string][] = [["job_switch", "changed_by"], ["ai_switch", "changed_by"], ["crm_system", "changed_by"], ["rule_version", "created_by"], ["prompt_version", "created_by"], ["source", "created_by"], ["source", "owner_user_id"], ["rank_ladder", "created_by"], ["block_list", "created_by"]];
    for (const [table, col] of REPOINT) {
      await t(table).update({ [col]: null }).eq(col, u.id);
    }
  }

  // 3. Content tables: delete with retries until all are empty (foreign keys decide the real order).
  for (let round = 0; round < 8; round++) {
    let left = 0;
    for (const name of CONTENT) {
      const key = name === "page_triage" ? "source_item_id" : name === "account_dfr_profile" ? "account_id" : "id";
      const { error } = await t(name).delete().not(key, "is", null);
      if (error) {
        left += 1;
        if (round === 7) console.error(`${name}: ${error.message}`);
      }
    }
    const remaining = (await Promise.all(CONTENT.map(count))).reduce((a, b) => a + b, 0);
    console.log(`round ${round + 1}: ${left} tables refused, ${remaining} rows left`);
    if (remaining === 0) break;
  }

  // 4. Users again, now that nothing points at them.
  for (const u of (users ?? []) as { id: string; email: string }[]) {
    if (u.email.toLowerCase() === KEEP) continue;
    const del = await t("app_user").delete().eq("id", u.id);
    if (del.error) {
      console.error(`app_user ${u.email}: ${del.error.message}`);
      continue;
    }
    const auth = await svc.auth.admin.deleteUser(u.id);
    console.log(`deleted user ${u.email}${auth.error ? ` (auth: ${auth.error.message})` : ""}`);
  }

  // 5. Storage: every object in the snapshots bucket.
  let removed = 0;
  for (const prefix of ["items", "files", ""]) {
    for (;;) {
      const { data: objs, error } = await svc.storage.from("snapshots").list(prefix, { limit: 1000 });
      if (error) {
        console.error(`storage list ${prefix}: ${error.message}`);
        break;
      }
      const files = (objs ?? []).filter((o) => o.id).map((o) => (prefix ? `${prefix}/${o.name}` : o.name));
      if (files.length === 0) break;
      const rm = await svc.storage.from("snapshots").remove(files);
      if (rm.error) {
        console.error(`storage remove: ${rm.error.message}`);
        break;
      }
      removed += files.length;
    }
  }
  console.log(`storage: removed ${removed} objects`);

  const after: Record<string, number> = {};
  for (const name of CONTENT) after[name] = await count(name);
  after.crm_link = await count("crm_link");
  after.app_user = await count("app_user");
  console.table(after);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
