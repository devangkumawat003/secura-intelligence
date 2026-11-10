"use client";

import { type ReactNode, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Alert,
  Badge,
  Box,
  Button,
  Collapsible,
  CollapsibleBody,
  CollapsibleLink,
  Heading,
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableHeaderCell,
  TableHeaderRow,
  TableRow,
  Text,
  TextArea,
  TextInput,
} from "@razorpay/blade/components";
import { ACTION_ICONS } from "@/shared/ui/action-icons";
import { KeyFigure } from "@/shared/ui/key-figure";
import { PageTitleLink } from "@/shared/ui/page-title-link";
import { AI_FEATURE_WORDS, SETTINGS_WORDS as S } from "@/shared/ui/words";
import { SelectField } from "@/shared/ui/select-field";
import { SetByLine } from "@/shared/ui/set-by-line";
import { createPromptVersionAction, markPromptReviewedAction, retirePromptVersionAction, runExtractNowAction, setAiSwitchAction, setPromptLiveAction } from "../server/actions";
import type { AiActionResult, AiRunsPage, AiSettingsView, PromptVersionView } from "../server/types";

const STEP_WORDS = Object.fromEntries(Object.entries(AI_FEATURE_WORDS).map(([k, v]) => [k, v.label])) as Record<PromptVersionView["step"], string>;
const RUN_COLOR = { running: "information", succeeded: "positive", failed: "negative", skipped: "neutral" } as const;
const PROMPT_STATUS_WORDS = { draft: "Draft", live: "Live", retired: "Retired" } as const;
const STATUS_COLOR = { draft: "neutral", live: "positive", retired: "neutral" } as const;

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
  return m ? <Alert color={m.ok ? "positive" : "negative"} emphasis="subtle" isFullWidth isDismissible={false} description={m.message} /> : null;
}

function DraftModal({ step, from, onClose }: { step: PromptVersionView["step"]; from: PromptVersionView | null; onClose: () => void }) {
  const { run, isPending, message } = useAiAction();
  const [body, setBody] = useState(from?.body ?? "");
  const [model, setModel] = useState(from?.model ?? "");
  const [note, setNote] = useState("");
  return (
    <Modal isOpen onDismiss={onClose} size="large" accessibilityLabel="New prompt draft">
      <ModalHeader title={`New draft: ${STEP_WORDS[step]}`} subtitle="A draft goes live only after the eval scores it at least as well as the live version." />
      <ModalBody>
        <Box display="flex" flexDirection="column" gap="spacing.4">
          <TextArea label="Prompt" value={body} onChange={({ value }) => setBody(value ?? "")} numberOfLines={5} maxCharacters={40_000} />
          <TextInput label="Model (optional, pinned for this version)" value={model} onChange={({ value }) => setModel(value ?? "")} placeholder="leave empty for the step's default" />
          <TextInput label="What changed" value={note} onChange={({ value }) => setNote(value ?? "")} maxCharacters={500} />
          <Message m={message} />
        </Box>
      </ModalBody>
      <ModalFooter>
        <Box display="flex" justifyContent="flex-end" gap="spacing.3">
          <Button variant="tertiary" onClick={onClose} isDisabled={isPending}>
            Cancel
          </Button>
          <Button icon={ACTION_ICONS.save} variant="primary" isLoading={isPending} onClick={() => run(() => createPromptVersionAction({ step, body, model: model || undefined, note: note || undefined }))}>
            Save draft
          </Button>
        </Box>
      </ModalFooter>
    </Modal>
  );
}

function PromptRow({ p, canGoLive }: { p: PromptVersionView; canGoLive: boolean }) {
  const { run, isPending, message } = useAiAction();
  const [open, setOpen] = useState(false);
  return (
    <Box display="flex" flexDirection="column" gap="spacing.2" paddingY="spacing.2">
      <Box display="flex" alignItems="center" gap="spacing.3" flexWrap="wrap">
        <Text size="small" weight="semibold">
          {p.label}
        </Text>
        <Badge size="small" color={STATUS_COLOR[p.status]}>
          {PROMPT_STATUS_WORDS[p.status]}
        </Badge>
        {p.model && (
          <Text size="xsmall" color="surface.text.gray.muted">
            {`model ${p.model}`}
          </Text>
        )}
        <Text size="xsmall" color="surface.text.gray.muted">
          {p.evalScore
            ? `eval: precision ${Math.round(p.evalScore.precision * 100)}%, recall ${Math.round(p.evalScore.recall * 100)}%, quotes found ${Math.round(p.evalScore.quotesFound * 100)}%, overstated ${p.evalScore.overstated} (${p.evalScore.cases} cases, ${p.evalOn})`
            : p.checks
              ? `automatic checks: ${p.checks.passed ? "passed" : `failed (${p.checks.why.join("; ")})`} on ${p.checks.trials} trial${p.checks.trials === 1 ? "" : "s"}, ${p.evalOn}`
              : "not evaluated yet"}
        </Text>
        <Button icon={open ? ACTION_ICONS.collapse : ACTION_ICONS.expand} size="xsmall" variant="tertiary" onClick={() => setOpen((v) => !v)}>
          {open ? "Hide prompt" : "Show prompt"}
        </Button>
        {canGoLive && p.status === "draft" && p.step === "kundli" && !p.reviewedOn && (
          <Button icon={ACTION_ICONS.accept} size="xsmall" variant="tertiary" isDisabled={isPending} onClick={() => run(() => markPromptReviewedAction({ id: p.id }))}>
            Mark trial reviewed
          </Button>
        )}
        {canGoLive && p.status === "draft" && (
          <Button icon={ACTION_ICONS.accept} size="xsmall" variant="secondary" isLoading={isPending} onClick={() => run(() => setPromptLiveAction({ id: p.id }))}>
            Make live
          </Button>
        )}
        {canGoLive && p.status !== "retired" && (
          <Button icon={ACTION_ICONS.archive} size="xsmall" variant="tertiary" isDisabled={isPending} onClick={() => run(() => retirePromptVersionAction({ id: p.id }))}>
            Retire
          </Button>
        )}
      </Box>
      {p.note && (
        <Text size="xsmall" color="surface.text.gray.muted">
          {p.note}
        </Text>
      )}
      <SetByLine who={p.approvedBy} when={p.approvedOn} size="xsmall" />
      {p.reviewedOn && (
        <Text size="xsmall" color="surface.text.gray.muted">
          {`Trial reviewed by ${p.reviewedBy ?? "a teammate"} on ${p.reviewedOn}`}
        </Text>
      )}
      {open && (
        <Box padding="spacing.3" backgroundColor="surface.background.gray.moderate" borderRadius="medium" overflowX="auto">
          <Text as="span" size="xsmall">
            <pre style={{ margin: 0, whiteSpace: "pre-wrap", overflowWrap: "anywhere", fontFamily: "inherit" }}>{p.body}</pre>
          </Text>
        </Box>
      )}
      <Message m={message} />
    </Box>
  );
}

function SettingsBlock({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Box display="flex" flexDirection="column" gap="spacing.4">
      <Heading as="h3" size="small">
        {title}
      </Heading>
      {children}
    </Box>
  );
}

/** Settings › AI features: provider, one switch per feature, usage and limits. */
export function AiFeaturesView({ view }: { view: AiSettingsView }) {
  const { run, isPending, message } = useAiAction();
  const pct = view.usage.acceptance30d === null ? S.notMeasured : `${Math.round(view.usage.acceptance30d * 100)}%`;
  return (
    <Box display="flex" flexDirection="column" gap="spacing.7">
      <SettingsBlock title={S.provider}>
        {view.provider.on ? (
          <Box display="flex" flexDirection="column" gap="spacing.2">
            <Box>
              <Badge size="medium" color="positive">
                {S.connected}
              </Badge>
            </Box>
            <Collapsible>
              <CollapsibleLink>{S.technicalDetails}</CollapsibleLink>
              <CollapsibleBody>
                <Box display="flex" flexDirection="column" gap="spacing.1">
                  <Text size="xsmall" color="surface.text.gray.muted">{`${S.baseUrl}: ${view.provider.baseUrl ?? ""}`}</Text>
                  <Text size="xsmall" color="surface.text.gray.muted">
                    {`${S.models}: ${Object.entries(view.provider.models)
                      .map(([k, v]) => `${STEP_WORDS[k as PromptVersionView["step"]] ?? k} ${v}`)
                      .join(" · ")}`}
                  </Text>
                </Box>
              </CollapsibleBody>
            </Collapsible>
          </Box>
        ) : (
          <Alert color="information" emphasis="subtle" isFullWidth isDismissible={false} title={S.notConfigured} description={view.provider.reason ?? undefined} />
        )}
      </SettingsBlock>

      <SettingsBlock title={S.features}>
        <Box display="flex" flexDirection="column" borderWidth="thin" borderColor="surface.border.gray.muted" borderRadius="medium">
          {view.switches.map((s, i) => (
            <Box
              key={`${s.scope}:${s.key}`}
              display="flex"
              alignItems="center"
              justifyContent="space-between"
              gap="spacing.5"
              padding="spacing.4"
              borderTopWidth={i === 0 ? undefined : "thin"}
              borderTopColor="surface.border.gray.muted"
            >
              <Box display="flex" flexDirection="column" gap="spacing.1" minWidth="0px">
                <Text size="medium" weight={s.scope === "all" ? "semibold" : "regular"}>
                  {s.label}
                </Text>
                {s.hint && (
                  <Text size="small" color="surface.text.gray.muted">
                    {s.hint}
                  </Text>
                )}
                {s.changedBy && (
                  <Text size="xsmall" color="surface.text.gray.muted">
                    {S.changedBy(s.changedBy, s.changedOn)}
                  </Text>
                )}
              </Box>
              <Switch
                accessibilityLabel={s.label}
                isChecked={s.enabled}
                isDisabled={isPending || !view.canSwitch}
                onChange={({ isChecked }) => run(() => setAiSwitchAction({ scope: s.scope, key: s.key, enabled: isChecked }))}
              />
            </Box>
          ))}
        </Box>
        <Message m={message} />
      </SettingsBlock>

      <SettingsBlock title={S.usage}>
        <Box display="flex" gap="spacing.4" flexWrap="wrap">
          <KeyFigure label={S.monthlySpend} value={`${view.usage.monthUsd.toFixed(2)} USD`} hint={`of ${view.budget.monthlyUsd} USD`} />
          <KeyFigure label={S.runsToday} value={view.usage.runsToday} />
          <KeyFigure label={S.pendingReview} value={view.usage.openProposals} hint={S.pendingLimit(view.budget.maxOpenProposals)} />
          <KeyFigure label={S.unread} value={view.queue} hint={S.unreadHint(view.budget.pagesPerJob)} />
          <KeyFigure label={S.approvalRate} value={pct} hint={S.approvalRateHint} />
        </Box>
        {view.canSwitch && view.provider.on && (
          <Box>
            <Button icon={ACTION_ICONS.run} size="small" variant="secondary" isLoading={isPending} onClick={() => run(runExtractNowAction)}>
              {S.processNow}
            </Button>
          </Box>
        )}
      </SettingsBlock>
    </Box>
  );
}

function pageHref(base: AiRunsPage, patch: Partial<{ page: number; step: string | null; status: string | null }>) {
  const q = new URLSearchParams();
  const step = "step" in patch ? patch.step : base.step;
  const status = "status" in patch ? patch.status : base.status;
  const page = patch.page ?? 1;
  if (step) q.set("step", step);
  if (status) q.set("status", status);
  if (page > 1) q.set("page", String(page));
  const s = q.toString();
  return `/settings/ai/logs${s ? `?${s}` : ""}`;
}

/** Settings › AI › Logs: one row per AI run, paged, filtered by feature and status. */
export function AiLogsView({ runs }: { runs: AiRunsPage }) {
  const router = useRouter();
  const from = runs.total === 0 ? 0 : (runs.page - 1) * runs.pageSize + 1;
  const to = Math.min(runs.page * runs.pageSize, runs.total);
  return (
    <Box display="flex" flexDirection="column" gap="spacing.4">
      <Box display="flex" gap="spacing.4" flexWrap="wrap">
        <Box width={{ base: "100%", s: "220px" }}>
          <SelectField
            label={S.feature}
            value={runs.step ?? "all"}
            items={[{ value: "all", title: S.allFeaturesFilter }, ...Object.entries(STEP_WORDS).map(([value, title]) => ({ value, title }))]}
            onChange={(v) => router.push(pageHref(runs, { step: v === "all" ? null : v }))}
          />
        </Box>
        <Box width={{ base: "100%", s: "200px" }}>
          <SelectField
            label={S.status}
            value={runs.status ?? "all"}
            items={[{ value: "all", title: S.allStatuses }, ...Object.entries(S.logStatus).map(([value, title]) => ({ value, title }))]}
            onChange={(v) => router.push(pageHref(runs, { status: v === "all" ? null : v }))}
          />
        </Box>
      </Box>
      {runs.rows.length === 0 ? (
        <Text size="small" color="surface.text.gray.muted">
          {S.noLogs}
        </Text>
      ) : (
        <Box overflowX="auto">
          <Table data={{ nodes: runs.rows }} rowDensity="compact" gridTemplateColumns="100px 110px minmax(200px, 1fr) 95px 125px 90px 120px">
            {(rows) => (
              <>
                <TableHeader>
                  <TableHeaderRow>
                    <TableHeaderCell>{S.status}</TableHeaderCell>
                    <TableHeaderCell>{S.feature}</TableHeaderCell>
                    <TableHeaderCell>{S.source}</TableHeaderCell>
                    <TableHeaderCell>{S.suggestions}</TableHeaderCell>
                    <TableHeaderCell>{S.failedValidation}</TableHeaderCell>
                    <TableHeaderCell>{S.cost}</TableHeaderCell>
                    <TableHeaderCell>{S.time}</TableHeaderCell>
                  </TableHeaderRow>
                </TableHeader>
                <TableBody>
                  {rows.map((r) => (
                    <TableRow key={r.id} item={r}>
                      <TableCell>
                        <Badge size="small" color={RUN_COLOR[r.status]}>
                          {S.logStatus[r.status]}
                        </Badge>
                      </TableCell>
                      <TableCell>{STEP_WORDS[r.step]}</TableCell>
                      <TableCell>
                        <Box display="flex" flexDirection="column" alignItems="flex-start" gap="spacing.1" minWidth="0px">
                          {r.page ? (
                            <PageTitleLink title={r.page.title} url={r.page.url} href={`/pages/${r.page.id}`} />
                          ) : (
                            <Text size="small" color="surface.text.gray.muted">
                              {r.accountName ?? "—"}
                            </Text>
                          )}
                          {r.error && (
                            <Text size="xsmall" color="feedback.text.negative.intense">
                              {r.error.slice(0, 160)}
                            </Text>
                          )}
                        </Box>
                      </TableCell>
                      <TableCell>{String(r.proposals)}</TableCell>
                      <TableCell>{String(r.dropped)}</TableCell>
                      <TableCell>{r.costUsd !== null ? `${r.costUsd.toFixed(3)} USD` : "—"}</TableCell>
                      <TableCell>{r.startedAt}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </>
            )}
          </Table>
        </Box>
      )}
      <Box display="flex" alignItems="center" justifyContent="space-between" gap="spacing.3" flexWrap="wrap">
        <Text size="small" color="surface.text.gray.muted">
          {S.pageOf(from, to, runs.total)}
        </Text>
        <Box display="flex" gap="spacing.2">
          <Button icon={ACTION_ICONS.previous} size="small" variant="tertiary" isDisabled={runs.page <= 1} onClick={() => router.push(pageHref(runs, { page: runs.page - 1 }))}>
            {S.previous}
          </Button>
          <Button icon={ACTION_ICONS.next} iconPosition="right" size="small" variant="tertiary" isDisabled={to >= runs.total} onClick={() => router.push(pageHref(runs, { page: runs.page + 1 }))}>
            {S.next}
          </Button>
        </Box>
      </Box>
    </Box>
  );
}

/** Settings › AI › Prompts: one row per feature with its live version; versions, drafts, make live, retire. */
export function AiPromptsView({ view }: { view: AiSettingsView }) {
  const [draft, setDraft] = useState<{ step: PromptVersionView["step"]; from: PromptVersionView | null } | null>(null);
  const steps = [...new Set(view.prompts.map((p) => p.step))].sort((a, b) => STEP_WORDS[a].localeCompare(STEP_WORDS[b]));
  if (steps.length === 0) {
    return (
      <Text size="small" color="surface.text.gray.muted">
        {S.noPrompts}
      </Text>
    );
  }
  return (
    <Box display="flex" flexDirection="column" borderWidth="thin" borderColor="surface.border.gray.muted" borderRadius="medium">
      {steps.map((step, i) => {
        const versions = view.prompts.filter((p) => p.step === step);
        const live = versions.find((p) => p.status === "live") ?? null;
        return (
          <Box key={step} padding="spacing.4" borderTopWidth={i === 0 ? undefined : "thin"} borderTopColor="surface.border.gray.muted">
            <Box display="flex" flexDirection="column" gap="spacing.1">
              <Text size="medium" weight="semibold">
                {STEP_WORDS[step]}
              </Text>
              <Text size="small" color="surface.text.gray.muted">
                {`${S.liveVersion}: ${live ? `v${live.version}` : "—"} · ${S.versions}: ${versions.length}${live?.approvedOn ? ` · ${live.approvedOn}` : ""}`}
              </Text>
            </Box>
            {/* Blade's Collapsible takes only CollapsibleLink / CollapsibleButton / CollapsibleBody / CollapsibleText children. */}
            <Collapsible direction="bottom">
              <CollapsibleLink>{S.versions}</CollapsibleLink>
              <CollapsibleBody>
                <Box display="flex" flexDirection="column" gap="spacing.2" marginTop="spacing.3">
                  {view.canSwitch && (
                    <Box>
                      <Button icon={ACTION_ICONS.add} size="xsmall" variant="tertiary" onClick={() => setDraft({ step, from: live })}>
                        New draft from the live version
                      </Button>
                    </Box>
                  )}
                  {versions.map((p) => (
                    <PromptRow key={p.id} p={p} canGoLive={view.canGoLive} />
                  ))}
                </Box>
              </CollapsibleBody>
            </Collapsible>
          </Box>
        );
      })}
      {draft && <DraftModal step={draft.step} from={draft.from} onClose={() => setDraft(null)} />}
    </Box>
  );
}
