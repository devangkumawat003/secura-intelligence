import "server-only";
import Link from "next/link";
import { AGENCY_TYPES, AGENCY_TYPE_LABELS } from "@/modules/accounts";
import { SettingsKitHeader } from "@/shared/ui/settings-kit-header";
import {
  ActionForm,
  Button,
  DataTable,
  ExpandLink,
  KeyFields,
  NameCell,
  Field,
  Input,
  LinkButton,
  PageHeader,
  Pager,
  RecordLayout,
  Section,
  Select,
  Small,
  Stack,
  formatDay,
  kitStyles as s,
  listParams,
} from "@/shared/kit";
import { countryName, getScopeCountry, listScopeCountries } from "@/shared/shell/scope";
import { V7_SETTINGS_WORDS as W } from "@/shared/ui/words-v7-admin";
import { addSourceAction, runSourceNowFormAction, setAllResearchFormAction, setSourceEnabledFormAction } from "../server/source-actions";
import { getSourceTree, type SourceFeedRow, type SourceLevelRow } from "../server/source-tree";
import { getScheduledJobs, RADAR_LANES, type ScheduledJobsView } from "../server/radar";
import { createClient } from "@/shared/supabase/server";

type SP = Record<string, string | string[] | undefined>;
const FEED_PAGE = 50;

const levelName = (l: { level: string; country: string | null }) => (l.level === "europe" || !l.country ? W.europe : countryName(l.country));
const scheduleWord = (f: SourceFeedRow) =>
  f.schedule === "inherit" ? W.every(f.cadenceDays) : (W.schedule[f.schedule as keyof typeof W.schedule] ?? f.schedule);
const statusWord = (st: string) => W.sourceStatus[st as keyof typeof W.sourceStatus] ?? st;
const num = (n: number) => <span style={{ fontVariantNumeric: "tabular-nums" }}>{n.toLocaleString("en-GB")}</span>;

/** `/settings/sources` (board V7_SetSources): levels (Europe, each country) and the sources under the opened one. */
export async function SourcesSettingsView({ searchParams }: { searchParams: SP }) {
  const lp = listParams("/settings/sources", searchParams, FEED_PAGE);
  const scope = await getScopeCountry();
  const open = lp.get("open") || scope || null;
  const [tree, jobs] = await Promise.all([getSourceTree({ open, scope, offset: lp.offset, pageSize: FEED_PAGE }), createClient().then(getScheduledJobs)]);
  const keyOf = (l: SourceLevelRow) => (l.level === "europe" ? "europe" : (l.country ?? "europe"));

  return (
    <Stack gap={5}>
      <SettingsKitHeader
        active="/settings/sources"
        description={W.sourcesIntro}
        actions={
          <>
            <LinkButton href="/settings/sources/new" variant="primary">
              {W.addSource}
            </LinkButton>
            <ActionForm action={setAllResearchFormAction}>
              <input type="hidden" name="enabled" value={String(!tree.researchOn)} />
              <Button type="submit" disabled={!tree.canManage}>
                {tree.researchOn ? W.pauseAll : W.resumeAll}
              </Button>
            </ActionForm>
          </>
        }
      />
      <ScheduledJobs jobs={jobs} />
      <div>
        {/* Decision 30: the kit table; levels are the rows, a level's sources its child rows (`?open=`). */}
        <DataTable<SourceLevelRow>
          caption={W.tabs.sources}
          minWidth={820}
          columns={[
            {
              key: "name",
              header: W.sourceCols.name,
              frozen: true,
              cell: (l) => {
                const key = keyOf(l);
                const isOpen = tree.open?.key === key;
                return (
                  <NameCell
                    expand={
                      <ExpandLink href={isOpen ? lp.href({ open: scope === key ? null : "-" }) : lp.href({ open: key })} open={isOpen}>
                        {W.sourcesCount(l.sources)}
                      </ExpandLink>
                    }
                  >
                    <span style={{ fontWeight: 600 }}>{levelName(l)}</span>
                  </NameCell>
                );
              },
            },
            { key: "lane", header: W.sourceCols.lane, cell: () => W.level },
            { key: "schedule", header: W.sourceCols.schedule, cell: () => "—" },
            { key: "lastRun", header: W.sourceCols.lastRun, cell: (l) => (l.lastRunAt ? formatDay(l.lastRunAt) : "—") },
            { key: "status", header: W.sourceCols.status, cell: (l) => (l.sources > 0 ? statusWord(l.status) : "—") },
            { key: "pagesRead", header: W.sourceCols.pagesRead, align: "right", cell: (l) => num(l.pagesRead) },
            { key: "pagesWithFacts", header: W.sourceCols.pagesWithFacts, align: "right", cell: (l) => num(l.pagesWithFacts) },
            {
              key: "actions",
              header: <span className={s.visuallyHidden}>{W.addSource}</span>,
              cell: (l) => (
                <LinkButton href={`/settings/sources/new?where=${keyOf(l)}`} variant="text">
                  {W.addSource}
                </LinkButton>
              ),
            },
          ]}
          rows={tree.levels}
          rowKey={(l) => `level-${keyOf(l)}`}
          subRows={(l) => {
            const open = tree.open;
            if (!open || open.key !== keyOf(l)) return null;
            return open.feeds.map((f, i) => ({
              key: f.feedId,
              cells: {
                name: (
                  <>
                    <span aria-hidden="true">{i === open.feeds.length - 1 ? "└ " : "├ "}</span>
                    <Link href={`/research/feeds/${f.feedId}`}>{f.name}</Link>
                    {f.level === "account" ? <Small> · {W.form.levelAccount}</Small> : null}
                  </>
                ),
                lane: W.lane[f.lane as keyof typeof W.lane] ?? f.lane,
                schedule: scheduleWord(f),
                lastRun: f.lastRunAt ? <span style={{ fontVariantNumeric: "tabular-nums" }}>{formatDay(f.lastRunAt)}</span> : "—",
                status: statusWord(f.status),
                pagesRead: num(f.pagesRead),
                pagesWithFacts: num(f.pagesWithFacts),
                actions: (
                  <div style={{ display: "flex", gap: "var(--s2)", flexWrap: "wrap" }}>
                    <ActionForm action={setSourceEnabledFormAction}>
                      <input type="hidden" name="feedId" value={f.feedId} />
                      <input type="hidden" name="enabled" value={String(!f.enabled)} />
                      <Button type="submit" variant="text" disabled={!tree.canManage}>
                        {f.enabled ? W.pause : W.resume}
                      </Button>
                    </ActionForm>
                    {f.enabled ? (
                      <ActionForm action={runSourceNowFormAction}>
                        <input type="hidden" name="feedId" value={f.feedId} />
                        <Button type="submit" variant="text" disabled={!tree.canManage}>
                          {W.runNow}
                        </Button>
                      </ActionForm>
                    ) : null}
                  </div>
                ),
              },
            }));
          }}
          foot={
            tree.open && tree.open.total > FEED_PAGE ? (
              <Pager page={lp.page} pageSize={FEED_PAGE} total={tree.open.total} hrefFor={(p) => lp.href({ open: tree.open?.key ?? null, page: p })} />
            ) : undefined
          }
          howToRead={W.sourcesHow}
        />
        <Small>{W.sharedRules}</Small>
      </div>
    </Stack>
  );
}

/** `/settings/sources/new` (board V7_SetAddSource): the Add source form → create_feed. */
export async function AddSourceView({ searchParams }: { searchParams: SP }) {
  const lp = listParams("/settings/sources/new", searchParams);
  const [scope, countries] = await Promise.all([getScopeCountry(), listScopeCountries()]);
  const where = lp.get("where") || scope || "europe";
  const whereName = where === "europe" ? W.europe : where === "account" ? W.form.levelAccount : countryName(where);
  const F = W.form;
  const whereOptions = [
    ...countries.map((c) => ({ value: c.code, label: c.name })),
    { value: "europe", label: F.levelEurope },
    { value: "account", label: F.levelAccount },
  ];

  return (
    <Stack gap={5}>
      <PageHeader
        title={W.addSource}
        description={W.addSourceIntro}
        actions={
          <>
            <button type="submit" form="add-source-form" className={s.primary}>
              {W.addSource}
            </button>
            <LinkButton href="/settings/sources" variant="text">
              Cancel
            </LinkButton>
          </>
        }
      />
      <RecordLayout
        main={
          <ActionForm action={addSourceAction} id="add-source-form">
            <div>
              <Stack gap={4}>
                <Field label={F.name}>
                  <Input name="name" placeholder={F.namePlaceholder} required minLength={2} maxLength={200} />
                </Field>
                <Field label={F.address}>
                  <Input name="address" type="url" placeholder={F.addressPlaceholder} />
                </Field>
                <div
                  style={{
                    display: "grid",
                    gap: "var(--s4)",
                    gridTemplateColumns: "repeat(auto-fit, minmax(min(240px, 100%), 1fr))",
                  }}
                >
                  <Field label={F.level}>
                    <Select name="where" defaultValue={where} options={whereOptions} />
                  </Field>
                  <Field label={F.type}>
                    <Select name="type" defaultValue="topic" options={Object.entries(F.types).map(([value, label]) => ({ value, label }))} />
                  </Field>
                </div>
                <Field label={F.watch}>
                  <Input name="watch" placeholder={F.watchPlaceholder} />
                </Field>
                <div
                  style={{
                    display: "grid",
                    gap: "var(--s4)",
                    gridTemplateColumns: "repeat(auto-fit, minmax(min(240px, 100%), 1fr))",
                  }}
                >
                  <Field label={F.appliesTo}>
                    <Select
                      name="appliesTo"
                      defaultValue={where === "account" ? "account" : "all"}
                      options={[
                        {
                          value: "all",
                          label: F.appliesAll(where === "account" ? W.europe : whereName),
                        },
                        { value: "agency_types", label: F.appliesTypes },
                        { value: "account", label: F.appliesAccount },
                      ]}
                    />
                  </Field>
                  <Field label={F.account} hint={F.accountPlaceholder}>
                    <Input name="account" maxLength={300} />
                  </Field>
                </div>
                <Field label={F.agencyTypes}>
                  <select name="agencyTypes" multiple size={5} className={s.control} style={{ height: "auto" }}>
                    {AGENCY_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {AGENCY_TYPE_LABELS[t]}
                      </option>
                    ))}
                  </select>
                </Field>
                <div
                  style={{
                    display: "grid",
                    gap: "var(--s4)",
                    gridTemplateColumns: "repeat(auto-fit, minmax(min(200px, 100%), 1fr))",
                  }}
                >
                  <Field label={F.schedule}>
                    <Select
                      name="schedule"
                      defaultValue="inherit"
                      options={[
                        {
                          value: "inherit",
                          label: F.inherit(where === "account" || where === "europe" ? W.europe : whereName),
                        },
                        { value: "daily", label: W.schedule.daily },
                        { value: "weekly", label: W.schedule.weekly },
                        { value: "monthly", label: W.schedule.monthly },
                        { value: "manual", label: W.schedule.manual },
                      ]}
                    />
                  </Field>
                  <Field label={F.trust}>
                    <Select name="trust" defaultValue="strong" options={Object.entries(F.trusts).map(([value, label]) => ({ value, label }))} />
                  </Field>
                  <Field label={F.notify}>
                    <Select name="notify" defaultValue="accepted" options={Object.entries(F.notifies).map(([value, label]) => ({ value, label }))} />
                  </Field>
                </div>
              </Stack>
            </div>
          </ActionForm>
        }
        rail={
          <Section title={F.beforeTitle}>
            <ul className={s.plainList}>
              {F.before.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
          </Section>
        }
      />
    </Stack>
  );
}

const AT = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "UTC",
  timeZoneName: "short",
});

/** Owner decision 20: is the radar running, what it did today, how far through the two-week round of accounts. */
function ScheduledJobs({ jobs }: { jobs: ScheduledJobsView }) {
  const J = W.scheduledJobs;
  const sum = (k: "runs" | "saved" | "failed") => RADAR_LANES.reduce((n, l) => n + jobs.today[l][k], 0);
  const perLane = (k: "runs" | "saved") => RADAR_LANES.map((l) => `${J.lanes[l]} ${jobs.today[l][k].toLocaleString("en-GB")}`).join(" · ");
  return (
    <Section title={J.title} description={J.about}>
      <KeyFields
        fields={[
          {
            label: J.status,
            value: jobs.running ? J.running : J.notRunning,
            note: jobs.lastBeatAt
              ? `${J.lastRun(AT.format(new Date(jobs.lastBeatAt)))}${jobs.running ? "" : `. ${J.startHint}`}`
              : `${J.neverRun}. ${J.startHint}`,
          },
          {
            label: J.runsToday,
            value: num(sum("runs")),
            note: `${perLane("runs")}${sum("failed") ? ` · ${J.failedToday(sum("failed"))}` : ""}`,
          },
          {
            label: J.savedToday,
            value: num(sum("saved")),
            note: perLane("saved"),
          },
          {
            label: J.accountsSearched,
            value: num(jobs.accountsSearched),
            note: `${J.ofTotal(jobs.accountsWatched)}${jobs.failing ? ` · ${J.failing}: ${jobs.failing.toLocaleString("en-GB")}` : ""}`,
          },
        ]}
      />
    </Section>
  );
}
