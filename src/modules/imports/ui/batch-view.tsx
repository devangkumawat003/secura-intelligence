"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  ActionList,
  ActionListItem,
  Alert,
  Badge,
  Box,
  Button,
  CheckCircleIcon,
  Dropdown,
  DropdownOverlay,
  EmptyState,
  Heading,
  SearchIcon,
  SelectInput,
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableHeaderCell,
  TableHeaderRow,
  TableRow,
  TableToolbar,
  Text,
  TextInput,
} from "@razorpay/blade/components";
import { AGENCY_TYPE_LABELS } from "@/modules/accounts";
import { EmptyStateIcon } from "@/shared/ui/empty-state-icon";
import { ACTION_ICONS } from "@/shared/ui/action-icons";
import { AppLink } from "@/shared/ui/app-link";
import { ConfirmWithReasonModal } from "@/shared/ui/confirm-with-reason-modal";
import { DoneCard } from "@/shared/ui/done-card";
import { KeyFigure } from "@/shared/ui/key-figure";
import {
  IMPORT_STATUS_WORDS,
  PREVIEW_FILTER_WORDS,
  PREVIEW_FILTERS,
  PREVIEW_STATE_WORDS,
  matchWords,
  type PreviewFilter,
} from "../rules/vocab";
import { approveImportRowsAction, checkImportRowsAction, decideImportRowAction, discardImportAction } from "../server/actions";
import type { ImportActionResult, ImportBatchSummary, ImportRowList, ImportRowParams, ImportRowView } from "../server/types";
import { formatDay } from "./format";

type Key = "show" | "q" | "page";

function hrefFor(batchId: string, params: ImportRowParams, overrides: Partial<Record<Key, string | null>>): string {
  const merged: Record<Key, string | null> = {
    show: params.filter === "open" ? null : params.filter,
    q: params.q || null,
    page: null, // any filter change starts again at page 1
    ...overrides,
  };
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(merged)) if (v) qs.set(k, v);
  const s = qs.toString();
  return `/imports/universe/${batchId}${s ? `?${s}` : ""}`;
}

const n = (x: number) => x.toLocaleString("en-GB");

/** Header + key figures of one import. */
export function ImportBatchHeader({ batch }: { batch: ImportBatchSummary }) {
  return (
    <Box marginBottom="spacing.6" display="flex" flexDirection="column" gap="spacing.4">
      <Box>
        <AppLink href="/imports/universe" size="small">
          All imports
        </AppLink>
        <Box display="flex" alignItems="baseline" gap="spacing.4" marginTop="spacing.2" flexWrap="wrap">
          <Heading as="h1" size="large">
            {batch.fileName}
          </Heading>
          <Badge size="small" color={batch.status === "approved" ? "positive" : batch.status === "discarded" ? "neutral" : "notice"}>
            {IMPORT_STATUS_WORDS[batch.status]}
          </Badge>
        </Box>
        <Text size="small" color="surface.text.gray.muted">
          {`Uploaded ${formatDay(batch.createdAt)} · ${n(batch.rowCount)} rows`}
        </Text>
      </Box>
      <Box display="flex" gap="spacing.4" flexWrap="wrap">
        <KeyFigure label="New" value={n(batch.openNew)} hint="Will be added" />
        <KeyFigure label="Matches" value={n(batch.openMatched)} hint="Agencies we have" />
        <KeyFigure label="Needs a decision" value={n(batch.openReview)} hint="Match, new or skip" />
        <KeyFigure label="Invalid" value={n(batch.invalid)} hint="Fix in the file" />
        <KeyFigure label="Done" value={n(batch.added + batch.linked + batch.skipped)} hint={`${n(batch.added)} added · ${n(batch.linked)} matched · ${n(batch.skipped)} skipped`} />
      </Box>
    </Box>
  );
}

function FilterSelect({ value, onChange }: { value: PreviewFilter; onChange: (v: PreviewFilter) => void }) {
  return (
    <Box width={{ base: "100%", s: "240px" }}>
      <Dropdown selectionType="single">
        <SelectInput
          label="Show"
          value={value}
          onChange={({ values }) => {
            const v = PREVIEW_FILTERS.find((f) => f === values[0]);
            if (v) onChange(v);
          }}
        />
        <DropdownOverlay>
          <ActionList>
            {PREVIEW_FILTERS.map((f) => (
              <ActionListItem key={f} title={PREVIEW_FILTER_WORDS[f]} value={f} />
            ))}
          </ActionList>
        </DropdownOverlay>
      </Dropdown>
    </Box>
  );
}

const Muted = ({ children }: { children: string }) => (
  <Text size="small" color="surface.text.gray.muted">
    {children}
  </Text>
);

function details(r: ImportRowView): string {
  const parts = [r.countryCode, r.agencyType ? AGENCY_TYPE_LABELS[r.agencyType] : null, r.region, r.domain].filter(
    (p): p is string => !!p,
  );
  return parts.join(" · ");
}

function rawLine(r: ImportRowView): string {
  return Object.entries(r.raw)
    .filter(([, v]) => v.trim() !== "")
    .map(([k, v]) => `${k}: ${v}`)
    .join(" · ");
}

const isOpen = (r: ImportRowView) => r.state === "new" || r.state === "matched" || r.state === "review";
const isApprovable = (r: ImportRowView) => r.state === "new" || r.state === "matched";

/** The preview: filters, the rows (100 a page), approve all / a selection, decide one row. */
export function ImportBatchView({
  batch,
  result,
  params,
  doneMessage,
}: {
  batch: ImportBatchSummary;
  result: ImportRowList;
  params: ImportRowParams;
  doneMessage: string | null;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [busy, setBusy] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(doneMessage);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<ReadonlySet<string>>(() => new Set());
  const [newFor, setNewFor] = useState<ImportRowView | null>(null);
  /** Bumped after each action so the table forgets its ticked rows. */
  const [tableKey, setTableKey] = useState(0);

  const go = (href: string) => startTransition(() => router.push(href));
  const set = (key: Key, value: string | null) => go(hrefFor(batch.id, params, { [key]: value }));
  const closed = batch.status === "discarded" || batch.status === "approved";

  const { rows, total, page, pageSize } = result;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const firstRow = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const lastRow = Math.min(total, page * pageSize);
  const range = `${n(firstRow)}–${n(lastRow)} of ${n(total)}`;
  const approvableOnPage = rows.filter(isApprovable);
  const openApprovable = batch.openNew + batch.openMatched;

  function run(id: string, action: () => Promise<ImportActionResult>, after?: () => void) {
    setBusy(id);
    setError(null);
    startTransition(async () => {
      const res = await action();
      setBusy(null);
      if (!res.ok) {
        setError(res.message);
        return;
      }
      setDone(res.message);
      setSelected(new Set());
      setTableKey((k) => k + 1);
      after?.();
      router.refresh();
    });
  }

  return (
    <Box display="flex" flexDirection="column" gap="spacing.5">
      {done && <DoneCard message={done} onGone={() => setDone(null)} />}
      {error && <Alert color="negative" emphasis="subtle" isFullWidth description={error} onDismiss={() => setError(null)} />}
      {batch.status === "discarded" && (
        <Alert color="neutral" emphasis="subtle" isFullWidth description="This import was thrown away. Agencies already added from it stay." />
      )}

      {!closed && (
        <Box display="flex" gap="spacing.3" flexWrap="wrap" alignItems="center">
          <Button
            icon={ACTION_ICONS.accept}
            variant="primary"
            isDisabled={openApprovable === 0 || busy !== null}
            isLoading={busy === "all"}
            onClick={() => run("all", () => approveImportRowsAction({ batchId: batch.id }))}
          >
            {`Approve all new and matches (${n(openApprovable)})`}
          </Button>
          <Button
            icon={ACTION_ICONS.accept}
            variant="secondary"
            isDisabled={selected.size === 0 || busy !== null}
            isLoading={busy === "selected"}
            onClick={() =>
              run("selected", () => approveImportRowsAction({ batchId: batch.id, rowIds: [...selected] }))
            }
          >
            {`Approve selected (${n(selected.size)})`}
          </Button>
          {batch.unchecked > 0 && (
            <Button
              icon={ACTION_ICONS.refresh}
              variant="secondary"
              isDisabled={busy !== null}
              isLoading={busy === "check"}
              onClick={() => run("check", () => checkImportRowsAction({ batchId: batch.id }))}
            >
              {`Check ${n(batch.unchecked)} rows`}
            </Button>
          )}
          <Button
            icon={ACTION_ICONS.remove}
            variant="tertiary"
            isDisabled={busy !== null}
            isLoading={busy === "discard"}
            onClick={() => run("discard", () => discardImportAction({ batchId: batch.id }))}
          >
            Throw away this import
          </Button>
        </Box>
      )}
      {!closed && (
        <Text size="small" color="surface.text.gray.muted">
          New rows become agencies, &ldquo;Not researched yet&rdquo;. Matches are linked to the agency we have and the
          name is kept as another spelling. Rows that need a decision are never approved in bulk, even when ticked.
        </Text>
      )}

      <Box display="flex" gap="spacing.4" flexWrap="wrap" alignItems="flex-end">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const v = new FormData(e.currentTarget).get("q");
            set("q", typeof v === "string" && v.trim() ? v.trim() : null);
          }}
        >
          <Box display="flex" gap="spacing.3" alignItems="flex-end">
            <Box width={{ base: "100%", s: "260px" }}>
              <TextInput label="Find" name="q" defaultValue={params.q} placeholder="Agency name" />
            </Box>
            <Button icon={ACTION_ICONS.search} type="submit" variant="secondary">
              Search
            </Button>
          </Box>
        </form>
        <FilterSelect value={params.filter} onChange={(v) => set("show", v === "open" ? null : v)} />
      </Box>

      {total === 0 ? (
        <EmptyState
          asset={<EmptyStateIcon icon={params.filter === "open" && !params.q ? CheckCircleIcon : SearchIcon} />}
          title={params.filter === "open" && !params.q ? "Nothing left to decide" : "No rows match"}
          description={
            params.filter === "open" && !params.q
              ? "Every row of this import is decided or invalid. Pick Done or Invalid under Show to see them."
              : "Change what to show or clear the search."
          }
        />
      ) : (
        <>
          <Table
            key={tableKey}
            data={{ nodes: rows }}
            rowDensity="normal"
            selectionType={closed ? "none" : "multiple"}
            onSelectionChange={({ selectedIds }) => {
              const ids = new Set(selectedIds.map(String));
              setSelected(new Set(approvableOnPage.filter((r) => ids.has(r.id)).map((r) => r.id)));
            }}
            isRefreshing={isPending}
            isHeaderSticky
            toolbar={<TableToolbar title={`${range} · in file order`} />}
          >
            {(nodes) => (
              <>
                <TableHeader>
                  <TableHeaderRow>
                    <TableHeaderCell>Line</TableHeaderCell>
                    <TableHeaderCell>Agency</TableHeaderCell>
                    <TableHeaderCell>State</TableHeaderCell>
                    <TableHeaderCell>What we found</TableHeaderCell>
                    <TableHeaderCell> </TableHeaderCell>
                  </TableHeaderRow>
                </TableHeader>
                <TableBody>
                  {nodes.map((r) => {
                    const word = PREVIEW_STATE_WORDS[r.state];
                    return (
                      <TableRow key={r.id} item={r}>
                        <TableCell>
                          <Text size="small">{String(r.rowNumber)}</Text>
                        </TableCell>
                        <TableCell>
                          <Box paddingY="spacing.2">
                            {r.state === "invalid" ? (
                              <Text size="small">{rawLine(r) || "Empty row"}</Text>
                            ) : (
                              <>
                                <Text size="small" weight="semibold">
                                  {r.name ?? "—"}
                                </Text>
                                {r.nativeName && (
                                  <Text size="xsmall" color="surface.text.gray.muted">
                                    {r.nativeName}
                                  </Text>
                                )}
                                <Text size="xsmall" color="surface.text.gray.muted">
                                  {details(r)}
                                </Text>
                                <ParentLine row={r} />
                              </>
                            )}
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Badge size="xsmall" color={word.color}>
                            {word.label}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <FoundCell row={r} />
                        </TableCell>
                        <TableCell>
                          {!closed && isOpen(r) && (
                            <Box display="flex" gap="spacing.2" flexWrap="wrap">
                              {r.state === "review" && r.matchAccountId && (
                                <Button
                                  icon={ACTION_ICONS.accept}
                                  variant="secondary"
                                  size="small"
                                  isLoading={busy === `${r.id}:match`}
                                  isDisabled={busy !== null}
                                  accessibilityLabel={`Match ${r.name ?? ""} to ${r.matchName ?? "the agency we have"}`}
                                  onClick={() =>
                                    run(`${r.id}:match`, () => decideImportRowAction({ rowId: r.id, decision: "match" }))
                                  }
                                >
                                  Match
                                </Button>
                              )}
                              {r.state !== "new" && (
                                <Button
                                  icon={ACTION_ICONS.add}
                                  variant="tertiary"
                                  size="small"
                                  isDisabled={busy !== null}
                                  accessibilityLabel={`Add ${r.name ?? ""} as a new agency`}
                                  onClick={() => setNewFor(r)}
                                >
                                  New
                                </Button>
                              )}
                              <Button
                                icon={ACTION_ICONS.reject}
                                variant="tertiary"
                                size="small"
                                isLoading={busy === `${r.id}:skip`}
                                isDisabled={busy !== null}
                                accessibilityLabel={`Skip ${r.name ?? ""}`}
                                onClick={() => run(`${r.id}:skip`, () => decideImportRowAction({ rowId: r.id, decision: "skip" }))}
                              >
                                Skip
                              </Button>
                            </Box>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </>
            )}
          </Table>
          {pageCount > 1 && (
            <Box display="flex" justifyContent="center" alignItems="center" gap="spacing.5">
              <Button
                variant="tertiary"
                size="small"
                icon={ACTION_ICONS.previous}
                isDisabled={page <= 1 || isPending}
                onClick={() => go(hrefFor(batch.id, params, { page: page - 1 > 1 ? String(page - 1) : null }))}
              >
                Previous
              </Button>
              <Text size="small" color="surface.text.gray.muted">{`Page ${page} of ${pageCount} · ${range}`}</Text>
              <Button
                variant="tertiary"
                size="small"
                icon={ACTION_ICONS.next}
                iconPosition="right"
                isDisabled={page >= pageCount || isPending}
                onClick={() => go(hrefFor(batch.id, params, { page: String(page + 1) }))}
              >
                Next
              </Button>
            </Box>
          )}
        </>
      )}

      <ConfirmWithReasonModal

        confirmIcon={ACTION_ICONS.add}
        isOpen={newFor !== null}
        title="Add as a new agency?"
        subtitle={newFor?.matchName ? `It looks like ${newFor.matchName}, which we already have.` : undefined}
        reasonLabel="Why is it a different agency?"
        reasonHelp="Kept in the history with your name."
        confirmText="Add as new"
        isLoading={newFor !== null && busy === `${newFor.id}:new`}
        onDismiss={() => setNewFor(null)}
        onConfirm={(reason) => {
          const row = newFor;
          if (!row) return;
          run(`${row.id}:new`, () => decideImportRowAction({ rowId: row.id, decision: "new", reason }), () => setNewFor(null));
        }}
      />
    </Box>
  );
}

/** "Matches <agency> (92% alike)" with a link; for done rows, what it became. */
function FoundCell({ row: r }: { row: ImportRowView }) {
  if (r.state === "invalid") {
    return (
      <Text size="small" color="feedback.text.negative.intense">
        {r.error ?? "This row has a problem."}
      </Text>
    );
  }
  if (r.state === "unchecked") return <Muted>Not checked yet</Muted>;
  if (r.state === "skipped") {
    return <Muted>{r.blockStrength === "never" ? "Skipped: this name is blocked (Never)" : r.decisionReason ? `Skipped: ${r.decisionReason}` : "Skipped"}</Muted>;
  }
  if ((r.state === "added" || r.state === "linked") && r.accountId) {
    return (
      <Box>
        <Text size="xsmall" color="surface.text.gray.muted">
          {r.state === "added" ? "Added as" : "Linked to"}
        </Text>
        <AppLink href={`/accounts/${r.accountId}`} size="small">
          {r.accountName ?? "the agency"}
        </AppLink>
        {r.decisionReason && (
          <Text size="xsmall" color="surface.text.gray.muted">
            {`Reason: ${r.decisionReason}`}
          </Text>
        )}
      </Box>
    );
  }
  const blocked = r.blockStrength === "block" ? (
    <Text size="xsmall" color="feedback.text.notice.intense">
      This name was blocked before. Decide if it should come in.
    </Text>
  ) : null;
  if (r.matchAccountId && r.matchName) {
    const words = matchWords(r.matchKind, r.matchScore);
    return (
      <Box>
        <Text size="xsmall" color="surface.text.gray.muted">
          {r.state === "review" ? "Looks a bit like" : "Matches"}
        </Text>
        <AppLink href={`/accounts/${r.matchAccountId}`} size="small">
          {r.matchName}
        </AppLink>
        {words && (
          <Text size="xsmall" color="surface.text.gray.muted">
            {`(${words})`}
          </Text>
        )}
        {blocked}
      </Box>
    );
  }
  return (
    <Box>
      <Muted>No agency like it yet</Muted>
      {blocked}
    </Box>
  );
}

/** "Parent account: X" (linked or found), or the named parent that is not found yet. */
function ParentLine({ row: r }: { row: ImportRowView }) {
  if (!r.parentName && !r.parentAccountId) return null;
  if (r.parentAccountId) {
    return (
      <Box display="flex" gap="spacing.2" alignItems="baseline" flexWrap="wrap">
        <Text size="xsmall" color="surface.text.gray.muted">
          Parent account:
        </Text>
        <AppLink href={`/accounts/${r.parentAccountId}`} size="xsmall">
          {r.parentAccountName ?? r.parentName ?? "the parent"}
        </AppLink>
      </Box>
    );
  }
  const done = r.state === "added" || r.state === "linked" || r.state === "skipped";
  return (
    <Text size="xsmall" color={done ? "surface.text.gray.muted" : "feedback.text.notice.intense"}>
      {done
        ? `Parent account "${r.parentName}" was not found; added without a parent.`
        : `Parent account "${r.parentName}" is not in Secura yet. Add it first, or this agency comes in without a parent.`}
    </Text>
  );
}
