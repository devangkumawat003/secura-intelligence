import "server-only";
import { screenNote } from "@/shared/ui/words";
import { getAiSettings } from "@/modules/extraction/server";
import {
  ActionForm,
  Button,
  DataTable,
  EmptyState,
  Field,
  Input,
  PlainList,
  Section,
  Select,
  Small,
  Stack,
  Switch,
  formatDay,
  type Column,
} from "@/shared/kit";
import { createClient } from "@/shared/supabase/server";
import { requireUser } from "@/shared/auth/session";
import { V7_SETTINGS_WORDS as W } from "@/shared/ui/words-v7-admin";
import { SettingsKitHeader } from "@/shared/ui/settings-kit-header";
import { listAppUsers } from "../server/users";
import { cancelInviteAction, inviteMemberAction, runJobNowFormAction, setAiSwitchFormAction, setRoleFormAction } from "../server/settings-actions";

/** A real on/off switch for one AI switch; `on` is its current state, clicking sends the opposite. */
const switchToggle = (scope: "all" | "step", key: string, on: boolean, name: string, disabled: boolean) => (
  <ActionForm action={setAiSwitchFormAction}>
    <input type="hidden" name="scope" value={scope} />
    <input type="hidden" name="key" value={key} />
    <input type="hidden" name="enabled" value={String(!on)} />
    <Switch on={on} label={name} disabled={disabled} />
  </ActionForm>
);

const switchForm = (scope: "all" | "step", key: string, enabled: boolean, label: string, disabled: boolean, variant: "secondary" | "text" = "text") => (
  <ActionForm action={setAiSwitchFormAction}>
    <input type="hidden" name="scope" value={scope} />
    <input type="hidden" name="key" value={key} />
    <input type="hidden" name="enabled" value={String(enabled)} />
    <Button type="submit" variant={variant} disabled={disabled}>
      {label}
    </Button>
  </ActionForm>
);

/* ---------------- AI agent ---------------- */

type AgentKey = keyof typeof W.agentRows;
/** Agent → ai_switch step (a step with no live prompt shows Proposed). Every agent has its own switch. */
const AGENTS: Array<{ key: AgentKey; step: string }> = [
  { key: "ask", step: "chat" },
  { key: "reader", step: "reader" },
  { key: "verifier", step: "verifier" },
  { key: "kundli", step: "kundli" },
  { key: "signalSummary", step: "signal_summary" },
];

/** Job names and schedules (board words where the board names them; otherwise the job's own note). */
const JOB_INFO: Record<string, { name: string; schedule: string | null }> = {
  feed_register: { name: "Tender notices (TED and national portals)", schedule: "Daily" },
  feed_news: { name: "News searches per country", schedule: "Daily" },
  feed_agency_site: { name: "Agency websites", schedule: null },
  feeds: { name: "All research sources", schedule: null },
  crm_sync_flytforce: { name: "FlytForce sync, read-only", schedule: "Nightly" },
  crm_sync_argus: { name: "Argus sync, read-only", schedule: "Nightly" },
  detect_changes: { name: "Change detection for Signals", schedule: "Nightly" },
  ai_quality: { name: "AI quality check", schedule: "Daily" },
  ai_drift: { name: "AI drift check on the test set", schedule: "Monthly" },
  firecrawl: { name: "Firecrawl search and page fetch", schedule: null },
  ai_text: { name: "AI text fields", schedule: null },
};
const RUNNABLE = new Set(["feeds", "crm_sync_argus", "crm_sync_flytforce"]);

type JobRow = { job: string; enabled: boolean; note: string | null; lastRun: string | null; lastStatus: string | null };

async function loadJobs(): Promise<JobRow[]> {
  const supabase = await createClient();
  const since = new Date(Date.now() - 31 * 86_400_000).toISOString();
  const [sw, runs] = await Promise.all([
    supabase.from("job_switch").select("job, enabled, note").order("job"),
    supabase.from("job_run").select("job, status, started_at").gte("started_at", since).order("started_at", { ascending: false }).limit(1000),
  ]);
  if (sw.error) throw new Error(`Could not load the jobs: ${sw.error.message}`);
  return (sw.data ?? []).map((s) => {
    const last = (runs.data ?? []).find((r) => r.job === s.job || r.job.startsWith(`${s.job}:`) || (s.job === "feeds" && r.job.startsWith("feed:")));
    return { job: s.job, enabled: s.enabled, note: s.note, lastRun: last?.started_at ?? null, lastStatus: last?.status ?? null };
  });
}

/** `/settings/ai` (board V7_Settings). Render inside <Suspense>. */
export async function SettingsAiView() {
  const [ai, jobs] = await Promise.all([getAiSettings(), loadJobs()]);
  const all = ai.switches.find((s) => s.scope === "all");
  const allOn = all?.enabled !== false;
  const stepOn = (key: string) => ai.switches.find((s) => s.scope === "step" && s.key === key)?.enabled !== false;
  const live = (step: string) => ai.prompts.some((p) => p.step === step && p.status === "live");
  const can = ai.canSwitch;

  const agentRows = AGENTS.map((a) => ({
    ...a,
    status: !live(a.step) ? W.status.proposed : allOn && stepOn(a.step) ? W.status.live : W.status.off,
    on: stepOn(a.step),
  }));
  const agentCols: Column<(typeof agentRows)[number]>[] = [
    { key: "agent", header: W.agentCols.agent, cell: (r) => <b>{W.agentRows[r.key].agent}</b> },
    { key: "job", header: W.agentCols.job, cell: (r) => W.agentRows[r.key].job },
    { key: "runs", header: W.agentCols.runs, cell: (r) => W.agentRows[r.key].runs },
    { key: "status", header: W.agentCols.status, cell: (r) => r.status },
    {
      key: "switch",
      header: W.agentCols.switch,
      cell: (r) => switchToggle("step", r.step, r.on, W.agentRows[r.key].agent, !can),
    },
  ];

  const stepRows = ai.switches.filter((s) => s.scope === "step");
  const stepCols: Column<(typeof stepRows)[number]>[] = [
    {
      key: "name",
      header: W.agentCols.agent,
      cell: (s) => (
        <Stack gap={1}>
          <b>{s.label}</b>
          {s.hint ? <Small>{s.hint}</Small> : null}
        </Stack>
      ),
    },
    { key: "status", header: W.agentCols.status, cell: (s) => (s.enabled ? (allOn ? W.status.live : W.status.off) : W.status.off) },
    { key: "changed", header: "Changed", cell: (s) => (s.changedOn ? <Small>{`${s.changedOn}${s.changedBy ? ` · ${s.changedBy}` : ""}`}</Small> : "—") },
    { key: "switch", header: W.agentCols.switch, cell: (s) => switchToggle("step", s.key, s.enabled, s.label, !can) },
  ];

  const jobCols: Column<JobRow>[] = [
    {
      key: "job",
      header: W.jobCols.job,
      cell: (j) => (
        <Stack gap={1}>
          <b>{JOB_INFO[j.job]?.name ?? j.job}</b>
          {j.note ? <Small>{screenNote(j.note)}</Small> : null}
        </Stack>
      ),
    },
    { key: "schedule", header: W.jobCols.schedule, cell: (j) => JOB_INFO[j.job]?.schedule ?? "—" },
    { key: "last", header: W.jobCols.lastRun, cell: (j) => (j.lastRun ? <span style={{ fontVariantNumeric: "tabular-nums" }}>{formatDay(j.lastRun)}{j.lastStatus === "failed" ? " · failed" : ""}</span> : "—") },
    { key: "status", header: W.jobCols.status, cell: (j) => (j.enabled ? W.status.live : W.status.off) },
    {
      key: "run",
      header: <span style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}>{W.runNow}</span>,
      cell: (j) =>
        RUNNABLE.has(j.job) ? (
          <ActionForm action={runJobNowFormAction}>
            <input type="hidden" name="job" value={j.job} />
            <Button type="submit" variant="text" disabled={!can || !j.enabled}>
              {W.runNow}
            </Button>
          </ActionForm>
        ) : null,
    },
  ];

  return (
    <Stack gap={5}>
      <SettingsKitHeader
        active="/settings/ai"
        description={W.aiIntro}
        actions={switchForm("all", "", !allOn, allOn ? W.switchAllOff : W.switchAllOn, !can, "secondary")}
      />
      {!ai.provider.on ? <Small>{ai.provider.reason}</Small> : null}
      <Section title={W.agents}>
        <DataTable columns={agentCols} rows={agentRows} rowKey={(r) => r.key} caption={W.agents} />
      </Section>
      <Section title={W.switches}>
        <DataTable columns={stepCols} rows={stepRows} rowKey={(s) => s.key} caption={W.switches} />
      </Section>
      <Section title={W.jobs}>
        <DataTable columns={jobCols} rows={jobs} rowKey={(j) => j.job} caption={W.jobs} empty={<EmptyState title="No scheduled jobs." />} />
      </Section>
      <Section title={W.guardrails}>
        <PlainList>
          {W.guardrailItems.map((g) => (
            <li key={g}>{g}</li>
          ))}
        </PlainList>
      </Section>
    </Stack>
  );
}

/* ---------------- Members ---------------- */

const ROLE_WORD: Record<string, string> = { member: W.roleRows.member.role, approver: W.roleRows.approver.role, admin: W.roleRows.admin.role };
const ROLE_OPTIONS = (["member", "approver", "admin"] as const).map((r) => ({ value: r, label: ROLE_WORD[r] ?? r }));

/** `/settings/members` (board V7_SetMembers). Render inside <Suspense>. */
export async function SettingsMembersView() {
  const me = await requireUser();
  const isAdmin = me.tokenRole === "admin";
  const supabase = await createClient();
  const [users, invites] = await Promise.all([
    listAppUsers(),
    supabase.from("app_user_invite").select("id, email, role, invited_by, created_at").is("accepted_at", null).is("cancelled_at", null).order("created_at", { ascending: false }).limit(200),
  ]);
  type U = (typeof users)[number];
  const nameOf = (id: string | null) => (id ? (users.find((u) => u.id === id)?.display_name ?? users.find((u) => u.id === id)?.email ?? "") : "");

  const memberCols: Column<U>[] = [
    {
      key: "name",
      header: W.memberCols.name,
      cell: (u) => (
        <Stack gap={1}>
          <b>{u.display_name ?? u.email}</b>
          <Small>
            {u.email}
            {u.active ? "" : ` · ${W.inactive}`}
          </Small>
        </Stack>
      ),
    },
    {
      key: "role",
      header: W.memberCols.role,
      cell: (u) =>
        isAdmin && u.id !== me.id ? (
          <ActionForm action={setRoleFormAction}>
            <input type="hidden" name="userId" value={u.id} />
            <div style={{ display: "flex", gap: "var(--s2)", alignItems: "center", flexWrap: "wrap" }}>
              <Select name="role" defaultValue={u.role} options={ROLE_OPTIONS} aria-label={`${W.changeRole}: ${u.display_name ?? u.email}`} />
              <Button type="submit" variant="text">
                {W.changeRole}
              </Button>
            </div>
          </ActionForm>
        ) : (
          (ROLE_WORD[u.role] ?? u.role)
        ),
    },
    { key: "can", header: W.memberCols.can, cell: (u) => W.roleCanShort[u.role as keyof typeof W.roleCanShort] ?? "" },
  ];

  const roleRows = (["member", "approver", "admin"] as const).map((r) => ({ key: r, ...W.roleRows[r] }));
  const inviteRows = invites.data ?? [];

  return (
    <Stack gap={5}>
      <SettingsKitHeader active="/settings/members" description={W.membersIntro} />
      {isAdmin ? (
        <Section title={W.invite}>
          <ActionForm action={inviteMemberAction}>
            <Stack gap={3}>
              <div style={{ display: "grid", gap: "var(--s3)", gridTemplateColumns: "repeat(auto-fit, minmax(min(220px, 100%), 1fr))", alignItems: "end" }}>
                <Field label={W.inviteEmail}>
                  <Input name="email" type="email" required autoComplete="off" placeholder="name@flytbase.com" />
                </Field>
                <Field label={W.inviteRole}>
                  <Select name="role" defaultValue="member" options={ROLE_OPTIONS} />
                </Field>
                <div>
                  <Button type="submit" variant="primary">
                    {W.inviteSend}
                  </Button>
                </div>
              </div>
              <Small>{W.inviteHelp}</Small>
            </Stack>
          </ActionForm>
        </Section>
      ) : null}
      <Section title={W.members}>
        <DataTable columns={memberCols} rows={users} rowKey={(u) => u.id} caption={W.members} foot={<span>{W.memberCount(users.length)}</span>} />
      </Section>
      {isAdmin ? (
        <Section title={W.pendingInvites}>
          <DataTable
            caption={W.pendingInvites}
            rows={inviteRows}
            rowKey={(i) => i.id}
            empty={<EmptyState title={W.noInvites} />}
            columns={[
              { key: "email", header: W.inviteCols.email, cell: (i) => i.email },
              { key: "role", header: W.inviteCols.role, cell: (i) => ROLE_WORD[i.role] ?? i.role },
              { key: "by", header: W.inviteCols.invitedBy, cell: (i) => nameOf(i.invited_by) },
              { key: "on", header: W.inviteCols.invited, cell: (i) => formatDay(i.created_at) },
              {
                key: "cancel",
                header: <span style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}>{W.cancelInvite}</span>,
                cell: (i) => (
                  <ActionForm action={cancelInviteAction}>
                    <input type="hidden" name="inviteId" value={i.id} />
                    <Button type="submit" variant="text">
                      {W.cancelInvite}
                    </Button>
                  </ActionForm>
                ),
              },
            ]}
          />
        </Section>
      ) : null}
      <Section title={W.roles}>
        <DataTable
          caption={W.roles}
          rows={roleRows}
          rowKey={(r) => r.key}
          columns={[
            { key: "role", header: W.roleCols.role, cell: (r) => <b>{r.role}</b> },
            { key: "can", header: W.roleCols.can, cell: (r) => r.can },
          ]}
        />
      </Section>
    </Stack>
  );
}
