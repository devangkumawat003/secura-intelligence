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
import { latestRunsByJob } from "../server/latest-runs";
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
  // The radar's lanes and the jobs it runs (owner decisions 20, 22, 23): names from the Jobs board cards.
  radar: { name: "Radar worker", schedule: null },
  ai_extract: { name: "Page reader", schedule: "Every new page" },
  data_checks: { name: "Data quality checks", schedule: "Daily" },
  search_index: { name: "Search index", schedule: "Every 10 minutes" },
  read_model: { name: "Read model", schedule: "Every 20 s" },
  auto_accept: { name: "Auto-accept (all)", schedule: "After each read" },
  auto_accept_facts: { name: "Auto-accept: Facts", schedule: null },
  auto_accept_contacts: { name: "Auto-accept: Contact status", schedule: null },
  auto_accept_events: { name: "Auto-accept: Speakers", schedule: null },
  auto_accept_names: { name: "Auto-accept: Name matches", schedule: null },
  auto_qualify: { name: "Auto-accept: MQL qualification", schedule: null },
};
const RUNNABLE = new Set(["feeds", "crm_sync_argus", "crm_sync_flytforce"]);

type JobRow = { job: string; enabled: boolean; note: string | null; lastRun: string | null; lastStatus: string | null };

async function loadJobs(): Promise<JobRow[]> {
  const supabase = await createClient();
  const sw = await supabase.from("job_switch").select("job, enabled, note").order("job");
  if (sw.error) throw new Error(`Could not load the jobs: ${sw.error.message}`);
  // The newest run of each job (not the newest 1,000 of all jobs, which the 20-second read model fills).
  const runs = await latestRunsByJob(supabase, sw.data.map((s) => s.job));
  return sw.data.map((s) => {
    const last = runs.get(s.job)?.last ?? null;
    return { job: s.job, enabled: s.enabled, note: s.note, lastRun: last?.startedAt ?? null, lastStatus: last?.status ?? null };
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
    { key: "agent", header: W.agentCols.agent, frozen: true, cell: (r) => <b>{W.agentRows[r.key].agent}</b> },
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
      frozen: true,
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
      frozen: true,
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
        <DataTable
          columns={agentCols}
          rows={agentRows}
          rowKey={(r) => r.key}
          caption={W.agents}
          howToRead={[
            { term: W.agentCols.agent, text: "The AI step by name." },
            { term: W.agentCols.job, text: "What the agent does." },
            { term: W.agentCols.runs, text: "When the agent runs." },
            { term: W.agentCols.status, text: "Live: it has a live prompt and both its switch and the all-AI switch are on. Off: its own switch or the all-AI switch is off. Proposed: it has no live prompt yet." },
            { term: W.agentCols.switch, text: "Turns this agent on or off. Only approvers and admins can change it." },
          ]}
        />
      </Section>
      <Section title={W.switches}>
        <DataTable
          columns={stepCols}
          rows={stepRows}
          rowKey={(s) => s.key}
          caption={W.switches}
          howToRead={[
            { term: W.agentCols.agent, text: "One AI step, with a line on what it does." },
            { term: W.agentCols.status, text: "Live when its switch and the all-AI switch are both on; otherwise Off." },
            { term: "Changed", text: "The day the switch was last changed and who changed it. A dash means it has never been changed." },
            { term: W.agentCols.switch, text: "Turns this step on or off. Only approvers and admins can change it; every change is recorded in the audit log." },
          ]}
        />
      </Section>
      <Section title={W.jobs}>
        <DataTable
          columns={jobCols}
          rows={jobs}
          rowKey={(j) => j.job}
          caption={W.jobs}
          empty={<EmptyState title="No scheduled jobs." />}
          howToRead={[
            { term: W.jobCols.job, text: "The job by name, with the note left on its switch." },
            { term: W.jobCols.schedule, text: "How often the job runs. A dash means no fixed schedule is listed." },
            { term: W.jobCols.lastRun, text: "The day of its newest run in the last 31 days, marked failed when that run failed. A dash means no run in that time." },
            { term: W.jobCols.status, text: "Live when the job's switch is on; Off when it is switched off." },
            { term: W.runNow, text: "Starts the job straight away. Only all research sources and the two CRM syncs have it, and only approvers and admins can use it while the job is on." },
          ]}
        />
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
      frozen: true,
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
        <DataTable
          columns={memberCols}
          rows={users}
          rowKey={(u) => u.id}
          caption={W.members}
          foot={<span>{W.memberCount(users.length)}</span>}
          howToRead={[
            { term: W.memberCols.name, text: "The member's name and work email, sorted by email. Inactive means the member's account is switched off." },
            { term: W.memberCols.role, text: "Member, Approver or Admin. Admins can change anyone's role here except their own." },
            { term: W.memberCols.can, text: "What that role allows." },
          ]}
        />
      </Section>
      {isAdmin ? (
        <Section title={W.pendingInvites}>
          <DataTable
            caption={W.pendingInvites}
            rows={inviteRows}
            rowKey={(i) => i.id}
            empty={invites.error ? <EmptyState title={W.invitesFailed} /> : <EmptyState title={W.noInvites} />}
            columns={[
              { key: "email", header: W.inviteCols.email, frozen: true, cell: (i) => i.email },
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
            howToRead={[
              { term: W.inviteCols.email, text: "The work email the invite was sent to. Only invites not yet used or cancelled are listed, newest first." },
              { term: W.inviteCols.role, text: "The role this person gets on their first sign-in with that email." },
              { term: W.inviteCols.invitedBy, text: "The admin who sent the invite." },
              { term: W.inviteCols.invited, text: "The day the invite was sent." },
              { term: W.cancelInvite, text: "Withdraws the invite, so that email no longer gets the role." },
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
            { key: "role", header: W.roleCols.role, frozen: true, cell: (r) => <b>{r.role}</b> },
            { key: "can", header: W.roleCols.can, cell: (r) => r.can },
          ]}
          howToRead={[
            { term: W.roleCols.role, text: "The three roles, from the fewest rights to the most." },
            { term: W.roleCols.can, text: "What each role adds to the one above it." },
          ]}
        />
      </Section>
    </Stack>
  );
}
