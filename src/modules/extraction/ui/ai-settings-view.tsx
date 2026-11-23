"use client";

import { type ReactNode, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Banner, Button, ControlledModal, DataTable, Disclosure, Field, FilterBar, H3, Input, KeyFields, Pager, PlainList, Stack, TextArea, kitStyles as k } from "@/shared/kit";
import { PageTitleLink } from "@/shared/ui/page-title-link";
import { AI_FEATURE_WORDS, AI_MONITORING_WORDS as M, SETTINGS_WORDS as S } from "@/shared/ui/words";
import { SetByLine } from "@/shared/ui/set-by-line";
import { createPromptVersionAction, markPromptReviewedAction, retirePromptVersionAction, runExtractNowAction, setAiSwitchAction, setPromptLiveAction } from "../server/actions";
import type { AiActionResult, AiRunsPage, AiSettingsView, PromptVersionView } from "../server/types";

const STEP_WORDS = Object.fromEntries(Object.entries(AI_FEATURE_WORDS).map(([k, v]) => [k, v.label])) as Record<PromptVersionView["step"], string>;
const PROMPT_STATUS_WORDS = { draft: "Draft", live: "Live", retired: "Retired" } as const;

function useAiAction() {
  const [isPending, start] = useTransition();
  const [message, setMessage] = useState<AiActionResult | null>(null);
  const router = useRouter();
  const run = (call: () => Promise<AiActionResult>) => {
    setMessage(null);
    start(async () => {
      const r = await call();
      setMessage(r);
      if (r.ok) router.refresh();
    });
  };
  return { run, isPending, message };
}

function Message({ m }: { m: AiActionResult | null }) {
  if (!m) return null;
  return (
    <p role={m.ok ? "status" : "alert"} className={m.ok ? k.small : k.errorText}>
      {m.message}
    </p>
  );
}

function DraftModal({ step, from, onClose }: { step: PromptVersionView["step"]; from: PromptVersionView | null; onClose: () => void }) {
  const { run, isPending, message } = useAiAction();
  const [body, setBody] = useState(from?.body ?? "");
  const [model, setModel] = useState(from?.model ?? "");
  const [note, setNote] = useState("");
  return (
    <ControlledModal
      isOpen
      wide
      onDismiss={onClose}
      title={`New draft: ${STEP_WORDS[step]}`}
      description="A draft goes live only after the eval scores it at least as well as the live version."
      footer={
        <>
          <Button variant="text" onClick={onClose} disabled={isPending}>
            Cancel
          </Button>
          <Button variant="primary" disabled={isPending} onClick={() => run(() => createPromptVersionAction({ step, body, model: model || undefined, note: note || undefined }))}>
            {isPending ? "Saving…" : "Save draft"}
          </Button>
        </>
      }
    >
      <Stack gap={4}>
        <Field label="Prompt">
          <TextArea value={body} onChange={(e) => setBody(e.target.value)} rows={10} maxLength={40_000} />
        </Field>
        <Field label="Model (optional, pinned for this version)">
          <Input value={model} onChange={(e) => setModel(e.target.value)} placeholder="leave empty for the step's default" />
        </Field>
        <Field label="What changed">
          <Input value={note} onChange={(e) => setNote(e.target.value)} maxLength={500} />
        </Field>
        <Message m={message} />
      </Stack>
    </ControlledModal>
  );
}

function PromptRow({ p, canGoLive }: { p: PromptVersionView; canGoLive: boolean }) {
  const { run, isPending, message } = useAiAction();
  const [open, setOpen] = useState(false);
  return (
    <li>
      <Stack gap={2}>
        <div className={k.row} style={{ gap: "var(--s3)", flexWrap: "wrap" }}>
          <b>{p.label}</b>
          <span className={k.small}>{PROMPT_STATUS_WORDS[p.status]}</span>
          {p.model ? <span className={k.small}>{`model ${p.model}`}</span> : null}
          <span className={k.small}>
            {p.evalScore
              ? // AI_MONITORING_WORDS (ML evaluation metrics, PRD 10.7): the same words as Settings › Monitoring.
              `${M.testSet}: ${M.precision} ${Math.round(p.evalScore.precision * 100)}%, ${M.recall} ${Math.round(p.evalScore.recall * 100)}%, ${M.quotesFound} ${Math.round(p.evalScore.quotesFound * 100)}%, ${M.overstated} ${p.evalScore.overstated} (${p.evalScore.cases} cases, ${p.evalOn})`
              : p.checks
                ? `${M.checks}: ${p.checks.passed ? M.checksPassed : `${M.checksFailed} (${p.checks.why.join("; ")})`} on ${p.checks.trials} trial${p.checks.trials === 1 ? "" : "s"}, ${p.evalOn}`
                : M.noScore}
          </span>
        </div>
        <div className={k.row} style={{ gap: "var(--s2)", flexWrap: "wrap" }}>
          <Button variant="text" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
            {open ? "Hide prompt" : "Show prompt"}
          </Button>
          {canGoLive && p.status === "draft" && p.step === "kundli" && !p.reviewedOn ? (
            <Button variant="text" disabled={isPending} onClick={() => run(() => markPromptReviewedAction({ id: p.id }))}>
              Mark trial reviewed
            </Button>
          ) : null}
          {canGoLive && p.status === "draft" ? (
            <Button disabled={isPending} onClick={() => run(() => setPromptLiveAction({ id: p.id }))}>
              Make live
            </Button>
          ) : null}
          {canGoLive && p.status !== "retired" ? (
            <Button variant="text" disabled={isPending} onClick={() => run(() => retirePromptVersionAction({ id: p.id }))}>
              Retire
            </Button>
          ) : null}
        </div>
        {p.note ? <span className={k.small}>{p.note}</span> : null}
        <SetByLine who={p.approvedBy} when={p.approvedOn} />
        {p.reviewedOn ? <span className={k.small}>{`Trial reviewed by ${p.reviewedBy ?? "a teammate"} on ${p.reviewedOn}`}</span> : null}
        {open ? (
          <pre className={k.small} style={{ margin: 0, padding: "var(--s3)", background: "var(--fill)", borderRadius: "var(--radius)", whiteSpace: "pre-wrap", overflowWrap: "anywhere", color: "var(--ink)" }}>
            {p.body}
          </pre>
        ) : null}
        <Message m={message} />
      </Stack>
    </li>
  );
}

function SettingsBlock({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Stack gap={3}>
      <H3>{title}</H3>
      {children}
    </Stack>
  );
}

/** Settings › AI features: provider, one switch per feature, usage and limits. */
export function AiFeaturesView({ view }: { view: AiSettingsView }) {
  const { run, isPending, message } = useAiAction();
  const pct = view.usage.acceptance30d === null ? S.notMeasured : `${Math.round(view.usage.acceptance30d * 100)}%`;
  return (
    <Stack gap={5}>
      <SettingsBlock title={S.provider}>
        {view.provider.on ? (
          <Stack gap={1}>
            <span>{S.connected}</span>
            <Disclosure summary={S.technicalDetails}>
              <Stack gap={1}>
                <span className={k.small}>{`${S.baseUrl}: ${view.provider.baseUrl ?? ""}`}</span>
                <span className={k.small}>
                  {`${S.models}: ${Object.entries(view.provider.models)
                    .map(([key, v]) => `${STEP_WORDS[key as PromptVersionView["step"]] ?? key} ${v}`)
                    .join(" · ")}`}
                </span>
              </Stack>
            </Disclosure>
          </Stack>
        ) : (
          <Banner title={S.notConfigured}>{view.provider.reason ?? null}</Banner>
        )}
      </SettingsBlock>

      <SettingsBlock title={S.features}>
        <PlainList>
          {view.switches.map((s) => (
            <li key={`${s.scope}:${s.key}`}>
              <div className={k.row} style={{ justifyContent: "space-between", gap: "var(--s5)", alignItems: "center" }}>
                <div className={k.stack} style={{ gap: "var(--s1)", minWidth: 0 }}>
                  <span style={{ fontWeight: s.scope === "all" ? 600 : 400 }}>{s.label}</span>
                  {s.hint ? <span className={k.small}>{s.hint}</span> : null}
                  {s.changedBy ? <span className={k.small}>{S.changedBy(s.changedBy, s.changedOn)}</span> : null}
                </div>
                <label className={k.row} style={{ minHeight: "var(--control)", gap: "var(--s2)", flexShrink: 0 }}>
                  <input
                    type="checkbox"
                    role="switch"
                    aria-label={s.label}
                    checked={s.enabled}
                    disabled={isPending || !view.canSwitch}
                    style={{ width: 18, height: 18, accentColor: "var(--ink)" }}
                    onChange={(e) => {
                      const enabled = e.target.checked;
                      run(() => setAiSwitchAction({ scope: s.scope, key: s.key, enabled }));
                    }}
                  />
                  <span className={k.small}>{s.enabled ? "On" : "Off"}</span>
                </label>
              </div>
            </li>
          ))}
        </PlainList>
        <Message m={message} />
      </SettingsBlock>

      <SettingsBlock title={S.usage}>
        <KeyFields
          fields={[
            { label: S.monthlySpend, value: <span className={k.num}>{`${view.usage.monthUsd.toFixed(2)} USD`}</span>, note: `of ${view.budget.monthlyUsd} USD` },
            { label: S.runsToday, value: <span className={k.num}>{view.usage.runsToday}</span> },
            { label: S.pendingReview, value: <span className={k.num}>{view.usage.openProposals}</span> },
            { label: S.unread, value: <span className={k.num}>{view.queue}</span>, note: S.unreadHint(view.budget.pagesPerJob) },
            { label: S.approvalRate, value: <span className={k.num}>{pct}</span>, note: S.approvalRateHint },
          ]}
        />
        {view.canSwitch && view.provider.on ? (
          <div>
            <Button disabled={isPending} onClick={() => run(runExtractNowAction)}>
              {S.processNow}
            </Button>
          </div>
        ) : null}
      </SettingsBlock>
    </Stack>
  );
}

function pageHref(base: AiRunsPage, page: number) {
  const q = new URLSearchParams();
  if (base.step) q.set("step", base.step);
  if (base.status) q.set("status", base.status);
  if (page > 1) q.set("page", String(page));
  const s = q.toString();
  return `/settings/ai/logs${s ? `?${s}` : ""}`;
}

/** Settings › AI › Logs: one row per AI run, paged, filtered by feature and status. */
export function AiLogsView({ runs }: { runs: AiRunsPage }) {
  type Row = AiRunsPage["rows"][number];
  return (
    <Stack gap={4}>
      <FilterBar
        selects={[
          { name: "step", label: S.feature, allLabel: S.allFeaturesFilter, options: Object.entries(STEP_WORDS).map(([value, label]) => ({ value, label })) },
          { name: "status", label: S.status, allLabel: S.allStatuses, options: Object.entries(S.logStatus).map(([value, label]) => ({ value, label })) },
        ]}
      />
      <DataTable<Row>
        caption="AI runs"
        rows={runs.rows}
        rowKey={(r) => String(r.id)}
        empty={<span className={k.small}>{S.noLogs}</span>}
        columns={[
          { key: "status", header: S.status, frozen: true, cell: (r) => <span className={r.status === "failed" ? k.errorText : undefined}>{S.logStatus[r.status]}</span> },
          { key: "feature", header: S.feature, cell: (r) => STEP_WORDS[r.step] },
          {
            key: "source",
            header: S.source,
            cell: (r) => (
              <div className={k.stack} style={{ gap: "var(--s1)", minWidth: 0, maxWidth: 420 }}>
                {r.page ? <PageTitleLink title={r.page.title} url={r.page.url} href={`/pages/${r.page.id}`} /> : <span className={k.muted}>{r.accountName ?? "—"}</span>}
                {r.error ? <span className={k.errorText}>{r.error.slice(0, 160)}</span> : null}
              </div>
            ),
          },
          { key: "proposals", header: S.suggestions, align: "right", cell: (r) => <span className={k.num}>{r.proposals}</span> },
          { key: "dropped", header: S.failedValidation, align: "right", cell: (r) => <span className={k.num}>{r.dropped}</span> },
          { key: "cost", header: S.cost, align: "right", cell: (r) => <span className={k.num}>{r.costUsd !== null ? `${r.costUsd.toFixed(3)} USD` : "—"}</span> },
          { key: "time", header: S.time, cell: (r) => <span className={k.small}>{r.startedAt}</span> },
        ]}
        foot={<Pager page={runs.page} pageSize={runs.pageSize} total={runs.total} hrefFor={(n) => pageHref(runs, n)} />}
        howToRead={[
          { term: S.status, text: "Running, Succeeded, Failed or Skipped. Failed runs show in red." },
          { term: S.feature, text: "The AI feature that ran." },
          { term: S.source, text: "The saved page the run read, or the account it worked on when there is no page. A failed run shows its error under it." },
          { term: S.suggestions, text: "How many AI suggestions the run made." },
          { term: S.failedValidation, text: "How many of the AI's answers were refused by the checks, for example a quote not found on the page." },
          { term: S.cost, text: "What the model call cost in US dollars; a dash means no cost was recorded." },
          { term: S.time, text: "When the run started. The newest run is at the top, 25 to a page." },
        ]}
      />
    </Stack>
  );
}

/** Settings › AI › Prompts: one row per feature with its live version; versions, drafts, make live, retire. */
export function AiPromptsView({ view }: { view: AiSettingsView }) {
  const [draft, setDraft] = useState<{ step: PromptVersionView["step"]; from: PromptVersionView | null } | null>(null);
  const steps = [...new Set(view.prompts.map((p) => p.step))].sort((a, b) => STEP_WORDS[a].localeCompare(STEP_WORDS[b]));
  if (steps.length === 0) {
    return <p className={k.muted}>{S.noPrompts}</p>;
  }
  return (
    <>
      <PlainList>
        {steps.map((step) => {
          const versions = view.prompts.filter((p) => p.step === step);
          const live = versions.find((p) => p.status === "live") ?? null;
          return (
            <li key={step}>
              <Stack gap={1}>
                <b>{STEP_WORDS[step]}</b>
                <span className={k.small}>{`${S.liveVersion}: ${live ? `v${live.version}` : "—"} · ${S.versions}: ${versions.length}${live?.approvedOn ? ` · ${live.approvedOn}` : ""}`}</span>
                <Disclosure summary={S.versions}>
                  <Stack gap={2}>
                    {view.canSwitch ? (
                      <div>
                        <Button variant="text" onClick={() => setDraft({ step, from: live })}>
                          New draft from the live version
                        </Button>
                      </div>
                    ) : null}
                    <PlainList>
                      {versions.map((p) => (
                        <PromptRow key={p.id} p={p} canGoLive={view.canGoLive} />
                      ))}
                    </PlainList>
                  </Stack>
                </Disclosure>
              </Stack>
            </li>
          );
        })}
      </PlainList>
      {draft ? <DraftModal step={draft.step} from={draft.from} onClose={() => setDraft(null)} /> : null}
    </>
  );
}
