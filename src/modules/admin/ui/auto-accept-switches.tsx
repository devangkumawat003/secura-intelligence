import "server-only";
import { z } from "zod";
import { ActionForm, DataTable, Small, Stack, Switch, type Column } from "@/shared/kit";
import { requireUser } from "@/shared/auth/session";
import { Icon } from "@/shared/shell/icons";
import { createClient } from "@/shared/supabase/server";
import { AUTO_ACCEPT_WORDS } from "@/shared/ui/words";
import { setJobSwitchFormAction } from "../server/settings-actions";

const W = AUTO_ACCEPT_WORDS.switches;
const KEYS = ["auto_accept", "auto_accept_facts", "auto_accept_contacts", "auto_accept_events", "auto_accept_names", "auto_qualify"] as const;
type Key = (typeof KEYS)[number];
type Row = { key: Key; on: boolean };

/** Undo rate of reviewed batches over the pause window, and the limit, from `rule_version 'ai_budget'` (decision 23). */
async function undoRate(db: Awaited<ReturnType<typeof createClient>>): Promise<{ pct: string | null; days: number; limit: string } | null> {
  const { data: rule } = await db.from("rule_version").select("params").eq("rule", "ai_budget").eq("program", "dfr").is("valid_to", null).order("version", { ascending: false }).limit(1).maybeSingle();
  const p = z.object({ pauseAboveUndoRate: z.number().min(0).max(1), pauseAfterDays: z.number().int().positive() }).safeParse(rule?.params ?? {});
  if (!p.success) return null;
  const since = new Date(Date.now() - p.data.pauseAfterDays * 86_400_000).toISOString();
  // Two counts (was one `.limit(10_000)` read, which PostgREST cut at 1,000 rows).
  const head = { count: "exact" as const, head: true };
  const [all, und] = await Promise.all([
    db.from("auto_accept_batch").select("id", head).in("review_state", ["kept", "undone"]).gte("reviewed_at", since),
    db.from("auto_accept_batch").select("id", head).eq("review_state", "undone").gte("reviewed_at", since),
  ]);
  if (all.error || und.error) return null;
  const reviewed = all.count ?? 0;
  const undone = und.count ?? 0;
  return { pct: reviewed ? `${Math.round((undone / reviewed) * 100)}%` : null, days: p.data.pauseAfterDays, limit: `${Math.round(p.data.pauseAboveUndoRate * 100)}%` };
}

/** Settings › AI features, Auto-accept card (board V8_SetAIFeatures): the five `job_switch` rows of owner decision 23. Render inside <Suspense>. */
export async function AutoAcceptSwitchesView() {
  const user = await requireUser();
  const can = user.tokenRole === "approver" || user.tokenRole === "admin";
  const db = await createClient();
  const [{ data, error }, rate] = await Promise.all([db.from("job_switch").select("job, enabled").in("job", [...KEYS]), undoRate(db)]);
  if (error) throw new Error(`Could not load the Auto-accept switches: ${error.message}`);
  // A missing row reads as on, like every job switch (jobs-board `jobOn`).
  const rows: Row[] = KEYS.map((key) => ({ key, on: data.find((s) => s.job === key)?.enabled !== false }));
  const columns: Column<Row>[] = [
    {
      key: "name",
      header: W.cols.name,
      frozen: true,
      cell: (r) => (
        <Stack gap={1}>
          <span style={{ fontWeight: 500 }}>{W.rows[r.key].name}</span>
          <Small>{W.rows[r.key].about}</Small>
        </Stack>
      ),
    },
    {
      key: "switch",
      header: W.cols.switch,
      align: "right",
      cell: (r) => (
        <ActionForm action={setJobSwitchFormAction}>
          <input type="hidden" name="job" value={r.key} />
          <input type="hidden" name="enabled" value={String(!r.on)} />
          <Switch on={r.on} label={W.rows[r.key].name} disabled={!can} />
        </ActionForm>
      ),
    },
  ];
  return (
    <DataTable
      title={W.title}
      icon={<Icon name="leads" size={16} />}
      action={rate ? <Small>{W.undoRate(rate.pct, rate.days, rate.limit)}</Small> : undefined}
      caption={W.title}
      rows={rows}
      rowKey={(r) => r.key}
      columns={columns}
      howToRead={[
        { term: W.cols.name, text: "What the job accepts on its own, with a line on when. Facts, contact status, name matches and MQL qualification each run only while Auto-accept (all) is also on." },
        { term: W.cols.switch, text: "Turns that part on or off. Only approvers and admins can change it; what was already added stays on its account with Keep and Undo." },
      ]}
    />
  );
}
