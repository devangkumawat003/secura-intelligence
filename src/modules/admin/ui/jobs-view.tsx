import "server-only";
import { ActionForm, Button, Card, CardGrid, DataTable, Section, Small, StatCard, Stack, Switch, type Column } from "@/shared/kit";
import { plainErrorText } from "@/shared/db-errors";
import { Icon } from "@/shared/shell/icons";
import { V7_SETTINGS_WORDS } from "@/shared/ui/words-v7-admin";
import { V8_JOBS_WORDS as W } from "@/shared/ui/words-v8-jobs";
import { getAiSettings } from "@/modules/extraction/server";
import { JOB_STAGES } from "../server/jobs-catalog";
import { getJobsBoard, type JobCardSwitch, type JobCardView, type RecentRun } from "../server/jobs-board";
import { setAiSwitchFormAction, setJobSwitchFormAction } from "../server/settings-actions";
import s from "./jobs.module.css";

/** "17 Nov, 14:20 UTC" (the board's run time). */
const WHEN = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "UTC" });
const when = (iso: string) => `${WHEN.format(new Date(iso))} UTC`;
const short = (t: string) => (t.length > 60 ? `${t.slice(0, 57)}…` : t);

/** "41 s", "1 min 12 s", "22 min". */
function took(startedAt: string, finishedAt: string | null): string {
  if (!finishedAt) return "—";
  const sec = Math.max(0, Math.round((Date.parse(finishedAt) - Date.parse(startedAt)) / 1000));
  if (sec < 60) return `${sec} s`;
  const min = Math.floor(sec / 60);
  if (min >= 60) return min % 60 === 0 ? `${Math.floor(min / 60)} h` : `${Math.floor(min / 60)} h ${min % 60} min`;
  const rest = sec % 60;
  return min >= 10 || rest === 0 ? `${min} min` : `${min} min ${rest} s`;
}

function StatusWord({ status }: { status: JobCardView["status"] }) {
  return (
    <span className={s.status} data-s={status}>
      {W.status[status]}
    </span>
  );
}

function SwitchForm({ sw, name, disabled }: { sw: JobCardSwitch; name: string; disabled: boolean }) {
  return sw.table === "ai_switch" ? (
    <ActionForm action={setAiSwitchFormAction}>
      <input type="hidden" name="scope" value="step" />
      <input type="hidden" name="key" value={sw.key} />
      <input type="hidden" name="enabled" value={String(!sw.on)} />
      <Switch on={sw.on} label={name} disabled={disabled} />
    </ActionForm>
  ) : (
    <ActionForm action={setJobSwitchFormAction}>
      <input type="hidden" name="job" value={sw.key} />
      <input type="hidden" name="enabled" value={String(!sw.on)} />
      <Switch on={sw.on} label={name} disabled={disabled} />
    </ActionForm>
  );
}

function JobCard({ card, canSwitch }: { card: JobCardView; canSwitch: boolean }) {
  const w = W.cards[card.key];
  // A job's error in plain words: a database message becomes "the error is in the server log".
  const lastRun = card.lastRunAt ? `${when(card.lastRunAt)}${card.lastError ? `, ${short(plainErrorText(card.lastError, "the error is in the server log"))}` : ""}` : W.neverRun;
  const week = card.week && card.weekRuns > 0 ? W.counts(card.week.in, card.week.out, card.week.usd) : W.runs(card.weekRuns);
  const named = card.switches.length > 1;
  return (
    <Card title={w.name} icon={<Icon name="settings" size={16} />} action={<StatusWord status={card.status} />} label={w.name}>
      <p className={s.about}>{w.about}</p>
      <dl className={s.fields}>
        {[
          [W.fields.reads, w.reads],
          [W.fields.produces, w.produces],
          [W.fields.schedule, w.schedule],
          [W.fields.lastRun, lastRun],
          [W.fields.days7, week],
        ].map(([label, value]) => (
          <div key={label} className={s.field}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      {card.switches.length ? (
        <div className={s.foot}>
          {card.switches.map((sw) =>
            named ? (
              <span key={sw.key} className={s.namedSwitch}>
                {sw.label}
                <SwitchForm sw={sw} name={`${w.name}: ${sw.label}`} disabled={!canSwitch} />
              </span>
            ) : (
              <SwitchForm key={sw.key} sw={sw} name={w.name} disabled={!canSwitch} />
            ),
          )}
        </div>
      ) : null}
    </Card>
  );
}

const recentCols: Column<RecentRun>[] = [
  { key: "job", header: W.recent.cols.job, frozen: true, cell: (r) => <b>{W.cards[r.card].name}</b> },
  { key: "started", header: W.recent.cols.started, cell: (r) => when(r.startedAt) },
  { key: "took", header: W.recent.cols.took, cell: (r) => (r.status === "running" ? "—" : took(r.startedAt, r.finishedAt)) },
  { key: "in", header: W.recent.cols.in, align: "right", cell: (r) => (r.in === null ? "—" : r.in.toLocaleString("en-GB")) },
  { key: "out", header: W.recent.cols.out, align: "right", cell: (r) => (r.out === null || r.status === "running" ? "—" : r.out.toLocaleString("en-GB")) },
  { key: "state", header: W.recent.cols.state, cell: (r) => W.recent.state[r.status as keyof typeof W.recent.state] ?? r.status },
];

/** Settings › Jobs (board V8_Jobs). Render inside <Suspense>. */
export async function JobsBoardView() {
  const board = await getJobsBoard();
  const on = board.cards.filter((c) => c.status !== "off").length;
  return (
    <Stack gap={5}>
      <Small>{W.onCount(on, board.cards.length)}</Small>
      <CardGrid cols={4}>
        <StatCard label={W.kpi.saved.label} value={board.today.saved} note={W.kpi.saved.note} icon={<Icon name="settings" size={16} />} />
        <StatCard label={W.kpi.read.label} value={board.today.read} note={W.kpi.read.note} icon={<Icon name="settings" size={16} />} />
        {board.today.suggestions !== null ? (
          <StatCard label={W.kpi.suggestions.label} value={board.today.suggestions} note={W.kpi.suggestions.note} icon={<Icon name="settings" size={16} />} />
        ) : null}
        <StatCard label={W.kpi.added.label} value={board.addedPending} note={W.kpi.added.note} icon={<Icon name="leads" size={16} />} />
        <StatCard label={W.kpi.newMqls.label} value={board.today.newMqls} note={W.kpi.newMqls.note} icon={<Icon name="leads" size={16} />} />
      </CardGrid>
      {JOB_STAGES.map((stage) => (
        <Section key={stage} title={W.stages[stage]} id={`jobs-${stage}`}>
          <CardGrid cols={3}>
            {board.cards
              .filter((c) => c.stage === stage)
              .map((c) => (
                <JobCard key={c.key} card={c} canSwitch={board.canSwitch} />
              ))}
          </CardGrid>
        </Section>
      ))}
      <Section title={W.recent.title} id="jobs-recent">
        <DataTable
          columns={recentCols}
          rows={board.recent}
          rowKey={(r) => r.id}
          caption={W.recent.title}
          empty={W.recent.empty}
          foot={W.recent.newestFirst}
          howToRead={[
            { term: W.recent.cols.job, text: "The job card the run belongs to. The 10 newest runs of the last 7 days are listed; hand-run searches are left out." },
            { term: W.recent.cols.started, text: "When the run started, in UTC." },
            { term: W.recent.cols.took, text: "How long the run took. A dash means it is still running or has no finish time." },
            { term: W.recent.cols.in, text: "How many rows the run took in. AI runs show a dash." },
            { term: W.recent.cols.out, text: "How many rows the run produced; for an AI run, the suggestions it made. A dash while it is still running." },
            { term: W.recent.cols.state, text: "Running, Succeeded, Failed or Skipped." },
          ]}
        />
      </Section>
    </Stack>
  );
}

/** The page header's "Switch all AI off" / "Switch all AI on" (the all-AI `ai_switch`). Render inside <Suspense>. */
export async function JobsAllAiSwitch() {
  const ai = await getAiSettings();
  const allOn = ai.switches.find((x) => x.scope === "all")?.enabled !== false;
  return (
    <ActionForm action={setAiSwitchFormAction}>
      <input type="hidden" name="scope" value="all" />
      <input type="hidden" name="key" value="" />
      <input type="hidden" name="enabled" value={String(!allOn)} />
      <Button type="submit" variant="secondary" disabled={!ai.canSwitch}>
        {allOn ? V7_SETTINGS_WORDS.switchAllOff : V7_SETTINGS_WORDS.switchAllOn}
      </Button>
    </ActionForm>
  );
}
