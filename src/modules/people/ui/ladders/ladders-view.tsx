"use client";

import { useCallback, useState, useTransition } from "react";
import {
  Alert,
  Badge,
  Box,
  Button,
  Card,
  CardBody,
  EmptyState,
  Heading,
  LayersIcon,
  Link,
  Text,
} from "@razorpay/blade/components";
import { ACTION_ICONS } from "@/shared/ui/action-icons";
import { EmptyStateIcon } from "@/shared/ui/empty-state-icon";
import { useRouter } from "next/navigation";
import { ConfirmWithReasonModal } from "@/shared/ui/confirm-with-reason-modal";
import { DoneCard, DoneOr, useDoneItems } from "@/shared/ui/done-card";
import { LEVEL_WORDS } from "@/shared/ui/words";
import type { LadderStatus } from "../../rules";
import { approveLadder, recheckCountryLevels, retireLadder } from "../../server/ladders/actions";
import type { LadderView } from "../../server/ladders/types";
import { LadderEditor, type EditorStart } from "./ladder-editor";

const STATUS_WORDS: Record<LadderStatus, { label: string; color: "positive" | "neutral" | "notice" }> = {
  approved: { label: "In use", color: "positive" },
  draft: { label: "Draft", color: "notice" },
  retired: { label: "Retired", color: "neutral" },
};

const ladderId = (l: LadderView) => l.id;

type AgencyTypeOption = { value: string; label: string };

/** Settings › Rank lists: ladders grouped by country, the editor, approve/retire, re-check levels. */
export function LaddersView({
  ladders,
  canApprove,
  agencyTypes,
}: {
  ladders: LadderView[];
  canApprove: boolean;
  agencyTypes: AgencyTypeOption[];
}) {
  const router = useRouter();
  const [editing, setEditing] = useState<EditorStart | null>(null);
  const [editorDone, setEditorDone] = useState<string | null>(null);
  const { rows, markDone, forget } = useDoneItems(ladders, ladderId);
  const typeLabel = useCallback(
    (t: string | null) => (t === null ? "All agency types" : (agencyTypes.find((a) => a.value === t)?.label ?? t)),
    [agencyTypes],
  );

  const countries = new Map<string, { name: string; rows: typeof rows }>();
  for (const r of rows) {
    const c = countries.get(r.item.countryCode) ?? { name: r.item.countryName, rows: [] };
    c.rows.push(r);
    countries.set(r.item.countryCode, c);
  }

  function startEdit(start: EditorStart) {
    setEditorDone(null);
    setEditing(start);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <Box display="flex" flexDirection="column" gap="spacing.6">
      <Box display="flex" justifyContent="space-between" alignItems="center" gap="spacing.4" flexWrap="wrap">
        <Text size="small" color="surface.text.gray.muted">
          Rank lists are typed in by hand for now. Once a list is approved, every job title at agencies in that country gets
          its level from it; titles that match no rank fall back to a guess from the job title.
        </Text>
        {!editing && (
          <Button variant="primary" icon={ACTION_ICONS.add} onClick={() => startEdit({ ladder: null })}>
            New rank list
          </Button>
        )}
      </Box>

      {editorDone && <DoneCard message={editorDone} onGone={() => setEditorDone(null)} />}
      {editing && (
        <LadderEditor
          key={editing.ladder?.id ?? "new"}
          start={editing}
          agencyTypes={agencyTypes}
          onCancel={() => setEditing(null)}
          onSaved={(message) => {
            setEditing(null);
            setEditorDone(message);
            router.refresh();
          }}
        />
      )}

      {countries.size === 0 && !editing ? (
        <EmptyState asset={<EmptyStateIcon icon={LayersIcon} />}
          size="small"
          title="No rank lists yet"
          description="Add the ranks for a country so job titles there get the right level."
        />
      ) : (
        [...countries.entries()].map(([code, c]) => (
          <CountryCard
            key={code}
            code={code}
            name={c.name}
            rows={c.rows}
            canApprove={canApprove}
            typeLabel={typeLabel}
            onEdit={(l) => startEdit({ ladder: l })}
            onDone={(l, message) => {
              markDone(l, message);
              router.refresh();
            }}
            onGone={forget}
          />
        ))
      )}
    </Box>
  );
}

function CountryCard({
  code,
  name,
  rows,
  canApprove,
  typeLabel,
  onEdit,
  onDone,
  onGone,
}: {
  code: string;
  name: string;
  rows: { id: string; item: LadderView; done: string | null }[];
  canApprove: boolean;
  typeLabel: (t: string | null) => string;
  onEdit: (l: LadderView) => void;
  onDone: (l: LadderView, message: string) => void;
  onGone: (id: string) => void;
}) {
  const [recheck, setRecheck] = useState<{ ok: boolean; message: string } | null>(null);
  const [isPending, startTransition] = useTransition();
  const hasApproved = rows.some((r) => r.item.status === "approved");

  function runRecheck() {
    setRecheck(null);
    startTransition(async () => {
      try {
        setRecheck(await recheckCountryLevels(code));
      } catch {
        setRecheck({ ok: false, message: "Levels could not be re-checked just now. Try again." });
      }
    });
  }

  return (
    <Card padding="spacing.5" elevation="none" width="100%">
      <CardBody>
        <Box display="flex" flexDirection="column" gap="spacing.4">
          <Box display="flex" justifyContent="space-between" alignItems="center" gap="spacing.4" flexWrap="wrap">
            <Heading as="h2" size="small">
              {name}
            </Heading>
            <Button variant="secondary" size="small" icon={ACTION_ICONS.refresh} isLoading={isPending} onClick={runRecheck}>
              Re-check all levels
            </Button>
          </Box>
          {!hasApproved && (
            <Text size="small" color="surface.text.gray.muted">
              No rank list in use here yet, so levels are guessed from job titles.
            </Text>
          )}
          {recheck &&
            (recheck.ok ? (
              <DoneCard message={recheck.message} onGone={() => setRecheck(null)} />
            ) : (
              <Alert color="negative" emphasis="subtle" isFullWidth description={recheck.message} />
            ))}
          {rows.map((row) => (
            <DoneOr key={row.id} row={row} onGone={onGone}>
              <LadderRow ladder={row.item} canApprove={canApprove} typeLabel={typeLabel} onEdit={onEdit} onDone={onDone} />
            </DoneOr>
          ))}
        </Box>
      </CardBody>
    </Card>
  );
}

function LadderRow({
  ladder,
  canApprove,
  typeLabel,
  onEdit,
  onDone,
}: {
  ladder: LadderView;
  canApprove: boolean;
  typeLabel: (t: string | null) => string;
  onEdit: (l: LadderView) => void;
  onDone: (l: LadderView, message: string) => void;
}) {
  const [error, setError] = useState<string | null>(null);
  const [retiring, setRetiring] = useState(false);
  const [showRanks, setShowRanks] = useState(false);
  const [isPending, startTransition] = useTransition();
  const status = STATUS_WORDS[ladder.status];

  function run(action: () => Promise<{ ok: boolean; message: string }>, fallback: string) {
    setError(null);
    startTransition(async () => {
      try {
        const result = await action();
        if (result.ok) {
          setRetiring(false);
          onDone(ladder, result.message);
        } else setError(result.message);
      } catch {
        setError(fallback);
      }
    });
  }

  return (
    <Box
      display="flex"
      flexDirection="column"
      gap="spacing.3"
      padding="spacing.4"
      borderRadius="medium"
      borderWidth="thin"
      borderColor="surface.border.gray.muted"
    >
      <Box display="flex" justifyContent="space-between" alignItems="flex-start" gap="spacing.4" flexWrap="wrap">
        <Box display="flex" flexDirection="column" gap="spacing.1">
          <Box display="flex" gap="spacing.3" alignItems="center" flexWrap="wrap">
            <Text weight="semibold">{ladder.name}</Text>
            <Badge size="small" color={status.color}>
              {status.label}
            </Badge>
          </Box>
          <Text size="small" color="surface.text.gray.muted">
            {[
              typeLabel(ladder.agencyType),
              ladder.steps.length === 1 ? "1 rank" : `${ladder.steps.length} ranks`,
              ladder.approvedOn && ladder.status === "approved" ? `approved ${ladder.approvedOn}` : `updated ${ladder.updatedOn}`,
            ].join(" · ")}
          </Text>
        </Box>
        <Box display="flex" gap="spacing.2" flexWrap="wrap">
          <Button icon={showRanks ? ACTION_ICONS.collapse : ACTION_ICONS.expand} variant="tertiary" size="small" onClick={() => setShowRanks((v) => !v)}>
            {showRanks ? "Hide ranks" : "Show ranks"}
          </Button>
          <Button icon={ACTION_ICONS.edit} variant="tertiary" size="small" isDisabled={isPending} onClick={() => onEdit(ladder)}>
            {ladder.status === "draft" ? "Edit" : "Edit as new draft"}
          </Button>
          {canApprove && ladder.status === "draft" && (
            <Button icon={ACTION_ICONS.accept}
              variant="secondary"
              size="small"
              isLoading={isPending}
              onClick={() => run(() => approveLadder(ladder.id), "The rank list could not be approved. Try again.")}
            >
              Approve
            </Button>
          )}
          {canApprove && ladder.status !== "retired" && (
            <Button icon={ACTION_ICONS.archive} variant="tertiary" size="small" isDisabled={isPending} onClick={() => setRetiring(true)}>
              Retire
            </Button>
          )}
        </Box>
      </Box>

      {showRanks && (
        <Box display="flex" flexDirection="column" gap="spacing.2" paddingLeft="spacing.3">
          {ladder.steps.map((s, i) => (
            <Box key={s.id} display="flex" gap="spacing.3" flexWrap="wrap" alignItems="baseline">
              <Text size="small" color="surface.text.gray.muted">{`${i + 1}.`}</Text>
              <Text size="small" weight="semibold">
                {s.rankTitle}
              </Text>
              {s.rankTitleEn && (
                <Text size="small" color="surface.text.gray.muted">
                  {s.rankTitleEn}
                </Text>
              )}
              <Badge size="xsmall" color="neutral">
                {LEVEL_WORDS[s.level].label}
              </Badge>
              {s.aliases.length > 0 && (
                <Text size="xsmall" color="surface.text.gray.muted">{`also: ${s.aliases.join(", ")}`}</Text>
              )}
            </Box>
          ))}
          {ladder.sources.length > 0 && (
            <Box display="flex" gap="spacing.3" flexWrap="wrap" marginTop="spacing.2">
              <Text size="xsmall" color="surface.text.gray.muted">
                Sources:
              </Text>
              {ladder.sources.map((u) => (
                <Link icon={ACTION_ICONS.external} iconPosition="right" key={u} href={u} target="_blank" rel="noopener noreferrer" size="xsmall">
                  {hostOf(u)}
                </Link>
              ))}
            </Box>
          )}
        </Box>
      )}

      {error && <Alert color="negative" emphasis="subtle" isFullWidth description={error} />}

      <ConfirmWithReasonModal
        isOpen={retiring}
        title={`Retire “${ladder.name}”?`}
        subtitle="Jobs in this country stop getting their level from it. Levels set by hand stay."
        reasonLabel="Why retire it?"
        confirmText="Retire rank list"
        isLoading={isPending}
        onConfirm={(reason) => run(() => retireLadder(ladder.id, reason), "The rank list could not be retired. Try again.")}
        onDismiss={() => setRetiring(false)}
      />
    </Box>
  );
}

function hostOf(url: string): string {
  try {
    return new URL(url).hostname;
  } catch {
    return url;
  }
}
