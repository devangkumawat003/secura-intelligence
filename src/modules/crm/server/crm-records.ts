import "server-only";
import { z } from "zod";
import { selectAll } from "@/shared/paging";
import { withJob, type JobDb } from "@/shared/jobs";
import { serverEnv } from "@/shared/server-env";
import { createAdminClient } from "@/shared/supabase/admin";
import { companyRecords, crmRecordText, crmRecordTitle, CRM_RECORD_TYPE_WORDS, dealNeedsFetch, hasContactDetails, isEmailRecord, recordFromFlytForce, recordNeedsSave, type CrmRecord } from "../rules/crm-records";
import { McpClient, withRetry } from "./mcp-client";
import { isTrackedAccountKind } from "@/shared/tracked-kinds";

/**
 * FlytForce calls, meetings and deal notes as Primary sources (owner decisions 19 Nov 2026, S-local-82/85). Read-only:
 * only `list_deals`, `get_account_meetings` and `list_notes` are called; **`get_account_emails` never is**.
 *
 * Job `crm_calls` (its own switch, default on; lock and job_run through withJob). Per FlytForce company linked to an
 * **agency** account (crm_link, not gone): its meetings, and the notes of its deals that had activity since the last
 * successful run (the cursor). Each record is mapped and scrubbed (`rules/crm-records.ts`), then saved through
 * `save_crm_record` (evidence's `saveCrmRecordSource`): Primary, `secura://crm-call|crm-note/<id>`, idempotent; a
 * record whose words are unchanged is not written again. The CRM's suppress policy is for leads only: it never stops
 * reading. The saved items then wait in the page reader's queue like any page.
 */
export const CRM_CALLS_JOB = "crm_calls";

export type CrmRecordsCounts = {
  companies: number;
  deals: number;
  dealsRead: number;
  meetings: number;
  notes: number;
  emailsSkipped: number;
  notSaved: number;
  duplicates: number;
  unchanged: number;
  saved: number;
  created: number;
  failed: number;
  failures: string[];
  items: { itemId: string; created: boolean; account: string; type: string; title: string }[];
};

const PACE_MS = 200;
const PER_CALL = 100;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

const linkRow = z.object({
  crm_id: z.string(),
  account_id: z.uuid(),
  account: z.object({ canonical_name: z.string(), kind: z.string(), merged_into_id: z.uuid().nullable() }).nullable(),
});
const dealRow = z.object({ id: z.string(), company_id: z.string().nullish(), last_activity_at: z.string().nullish(), created_at: z.string().nullish() }).passthrough();
const savedRow = z.object({ crm_record_id: z.string(), source_item: z.object({ content_hash: z.string() }).nullable() });

type Company = { crmId: string; accountId: string; accountName: string };

async function linkedAgencies(db: JobDb, only: string[] | null): Promise<Company[]> {
  const rows = await selectAll(
    (from, to) => {
      let q = db
        .from("crm_link")
        .select("crm_id, account_id, account:account_id(canonical_name, kind, merged_into_id)")
        .eq("crm_system", "flytforce")
        .neq("kind", "contact")
        .not("account_id", "is", null)
        .is("gone_at", null);
      if (only) q = q.in("crm_id", only);
      return q.order("id").range(from, to);
    },
    { what: "linked FlytForce companies", cap: 50_000 },
  );
  const out = new Map<string, Company>();
  for (const raw of rows ?? []) {
    const r = linkRow.safeParse(raw);
    // Scope (owner, 19 Nov 2026): agency facts only, so only companies linked to an agency account are read.
    // Owner, 20 Nov 2026 (decision 27): private security companies too, same rules (facts and job roles, never emails).
    if (!r.success || !r.data.account || !isTrackedAccountKind(r.data.account.kind) || r.data.account.merged_into_id) continue;
    out.set(`${r.data.crm_id}|${r.data.account_id}`, { crmId: r.data.crm_id, accountId: r.data.account_id, accountName: r.data.account.canonical_name });
  }
  return [...out.values()];
}

async function savedHashes(db: JobDb): Promise<Map<string, Set<string>>> {
  const rows = await selectAll(
    (from, to) => db.from("crm_record_item").select("crm_record_id, source_item:source_item_id(content_hash)").eq("crm_system", "flytforce").order("id").range(from, to),
    { what: "saved CRM records", cap: 200_000 },
  );
  const map = new Map<string, Set<string>>();
  for (const raw of rows ?? []) {
    const r = savedRow.safeParse(raw);
    if (!r.success || !r.data.source_item) continue;
    const set = map.get(r.data.crm_record_id) ?? new Set<string>();
    set.add(r.data.source_item.content_hash);
    map.set(r.data.crm_record_id, set);
  }
  return map;
}

/** The run note of a run over every linked agency starts with this; only such a run is a cursor. */
const ALL_SCOPE = "all agencies";

/** When the last successful crm_calls run over every linked agency started (the cursor), or null. */
async function cursorOf(db: JobDb): Promise<string | null> {
  const { data, error } = await db
    .from("job_run")
    .select("started_at")
    .eq("job", CRM_CALLS_JOB)
    .eq("status", "succeeded")
    .like("error", `${ALL_SCOPE}%`)
    .order("started_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw new Error(`job_run ${CRM_CALLS_JOB}: ${error.message}`);
  return data?.started_at ?? null;
}

/** The work, without the job wrapper (the wrapper is `runCrmRecordsSync`). */
async function syncRecords(db: JobDb, client: McpClient, opts: { companyIds: string[] | null; full: boolean; log?: (m: string) => void }): Promise<CrmRecordsCounts> {
  const { saveCrmRecordSource, crmRecordHash } = await import("@/modules/evidence/server");
  const counts: CrmRecordsCounts = { companies: 0, deals: 0, dealsRead: 0, meetings: 0, notes: 0, emailsSkipped: 0, notSaved: 0, duplicates: 0, unchanged: 0, saved: 0, created: 0, failed: 0, failures: [], items: [] };
  const companies = await linkedAgencies(db, opts.companyIds);
  counts.companies = companies.length;
  if (companies.length === 0) return counts;
  // A run limited to some companies reads all their deals (no cursor) and is never a cursor itself.
  const cursor = opts.full || opts.companyIds ? null : await cursorOf(db);
  const known = await savedHashes(db);

  const wanted = new Set(companies.map((c) => c.crmId));
  const deals = (await client.callAll("list_deals", { fields: "id,company_id,last_activity_at,created_at" }, 1000))
    .map((d) => dealRow.safeParse(d))
    .flatMap((d) => (d.success && d.data.company_id && wanted.has(d.data.company_id) ? [d.data] : []));
  counts.deals = deals.length;

  for (const company of companies) {
    try {
      const rawMeetings = await withRetry(() => client.callTool("get_account_meetings", { company_id: company.crmId, limit: PER_CALL }));
      await sleep(PACE_MS);
      const rawNotes: unknown[] = [];
      for (const deal of deals.filter((d) => d.company_id === company.crmId)) {
        if (!dealNeedsFetch({ lastActivityAt: deal.last_activity_at ?? null, createdAt: deal.created_at ?? null }, cursor)) continue;
        rawNotes.push(...(await withRetry(() => client.callTool("list_notes", { deal_id: deal.id, limit: PER_CALL }))));
        counts.dealsRead += 1;
        await sleep(PACE_MS);
      }
      counts.meetings += rawMeetings.length;
      counts.notes += rawNotes.length;
      const map = (rows: unknown[], from: "meetings" | "notes") =>
        rows.flatMap((raw) => {
          if (raw && typeof raw === "object" && isEmailRecord(raw as Record<string, string>)) {
            counts.emailsSkipped += 1;
            return [];
          }
          const r = recordFromFlytForce(raw, from);
          if (!r) counts.notSaved += 1;
          return r ? [r] : [];
        });
      const { records, dropped } = companyRecords(map(rawMeetings, "meetings"), map(rawNotes, "notes"));
      counts.duplicates += dropped.length;
      for (const r of records) await saveOne(r, company);
    } catch (err) {
      counts.failed += 1;
      counts.failures.push(`${company.accountName}: ${err instanceof Error ? err.message : String(err)}`.slice(0, 300));
    }
  }
  return counts;

  async function saveOne(r: CrmRecord, company: Company): Promise<void> {
    const text = crmRecordText(r, company.accountName);
    // Last guard: a contact detail the scrub missed means the record is not saved.
    if (hasContactDetails(text)) {
      counts.notSaved += 1;
      opts.log?.(`not saved (contact details left): ${r.kind} ${r.id}`);
      return;
    }
    if (!recordNeedsSave(r.id, crmRecordHash(text), known)) {
      counts.unchanged += 1;
      return;
    }
    const res = await saveCrmRecordSource(db, {
      system: "flytforce",
      kind: r.kind,
      type: r.type,
      recordId: r.id,
      companyId: company.crmId,
      dealId: r.dealId,
      accountId: company.accountId,
      text,
      title: crmRecordTitle(r),
      recordedAt: r.at,
      capturedFrom: `FlytForce · ${CRM_RECORD_TYPE_WORDS[r.type]}`,
    });
    if (!res.ok) {
      counts.failed += 1;
      counts.failures.push(`${company.accountName} ${r.kind} ${r.id}: ${res.message}`.slice(0, 300));
      return;
    }
    counts.saved += 1;
    if (res.created) counts.created += 1;
    const set = known.get(r.id) ?? new Set<string>();
    set.add(res.hash);
    known.set(r.id, set);
    counts.items.push({ itemId: res.itemId, created: res.created, account: company.accountName, type: r.type, title: crmRecordTitle(r) });
  }
}

export type CrmRecordsResult =
  | { outcome: "off"; message: string }
  | { outcome: "disabled" | "already_running"; message: string }
  | { outcome: "succeeded" | "failed"; message: string; counts?: CrmRecordsCounts };

/**
 * Run the FlytForce calls and notes sync once. `companyIds` limits it to some FlytForce companies (dev runs); `full`
 * ignores the cursor. Off when FlytForce is not set up (no URL and key) or a fixture file is used.
 */
export async function runCrmRecordsSync(opts: { trigger: "job" | "ui"; companyIds?: string[]; full?: boolean; db?: JobDb; log?: (m: string) => void } = { trigger: "job" }): Promise<CrmRecordsResult> {
  const url = serverEnv.FLYTFORCE_MCP_URL;
  const key = serverEnv.FLYTFORCE_API_KEY;
  if (!url || !key || serverEnv.FLYTFORCE_FIXTURE_FILE) return { outcome: "off", message: "FlytForce calls and notes: off (no FlytForce URL and key on the server)." };
  const db = opts.db ?? createAdminClient();
  const client = new McpClient(url, key, "FlytForce");
  const r = await withJob(db, CRM_CALLS_JOB, () => syncRecords(db, client, { companyIds: opts.companyIds ?? null, full: opts.full ?? false, ...(opts.log ? { log: opts.log } : {}) }), {
    staleMinutes: 120,
    summary: (c) => ({
      rowsIn: c.meetings + c.notes,
      rowsOut: c.saved,
      failed: c.failed > 0 && c.saved === 0 && c.unchanged === 0,
      note: `${opts.companyIds?.length ? "some agencies" : ALL_SCOPE} (${c.companies}), ${c.dealsRead}/${c.deals} deals read: ${c.meetings} meetings/calls, ${c.notes} notes; ${c.saved} saved (${c.created} new), ${c.unchanged} unchanged, ${c.emailsSkipped} emails skipped, ${c.duplicates} same-call summaries, ${c.notSaved} not saved, ${c.failed} failed${c.failures.length ? ` (${c.failures.slice(0, 3).join(" | ")})` : ""}`,
    }),
  });
  if (r.outcome === "disabled" || r.outcome === "already_running") return { outcome: r.outcome, message: r.message };
  return { outcome: r.outcome, message: r.message, ...("value" in r && r.value ? { counts: r.value } : {}) };
}
