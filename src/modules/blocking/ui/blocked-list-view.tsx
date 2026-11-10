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
  Checkbox,
  ChevronLeftIcon,
  ChevronRightIcon,
  Dropdown,
  DropdownOverlay,
  EmptyState,
  Heading,
  SearchIcon,
  SelectInput,
  SlashIcon,
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableHeaderCell,
  TableHeaderRow,
  TableRow,
  TableToolbar,
  Tag,
  Text,
  TextInput,
} from "@razorpay/blade/components";
import { ACTION_ICONS } from "@/shared/ui/action-icons";
import { EmptyStateIcon } from "@/shared/ui/empty-state-icon";
import { AppLink } from "@/shared/ui/app-link";
import { DoneCard } from "@/shared/ui/done-card";
import { requestNavCountsRefresh } from "@/shared/ui/nav-refresh";
import { BLOCK_STRENGTH_WORDS, BLOCK_TARGET_WORDS, NAME_KIND_WORDS } from "@/shared/ui/words";
import { BLOCK_STRENGTHS, BLOCK_TARGET_KINDS, blockTargetHref, formatDay, reasonWord } from "../rules/vocab";
import { unblockAction } from "../server/actions";
import type { BlockListParams, BlockListResult, BlockRow } from "../server/types";

const ALL = "all";
type Key = "kind" | "strength" | "undone" | "q" | "page";

function hrefFor(params: BlockListParams, overrides: Partial<Record<Key, string | null>>): string {
  const merged: Record<Key, string | null> = {
    kind: params.kind,
    strength: params.strength,
    undone: params.showUndone ? "1" : null,
    q: params.q || null,
    page: null, // any filter change starts again at page 1
    ...overrides,
  };
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(merged)) if (v) qs.set(k, v);
  const s = qs.toString();
  return s ? `/blocked?${s}` : "/blocked";
}

/** `/blocked` header: eyebrow, H1 + muted count, Block vs Never in one line each. */
export function BlockedHeader({ total }: { total?: number }) {
  return (
    <Box marginBottom="spacing.6">
      <Text size="xsmall" weight="semibold" color="surface.text.gray.muted" textTransform="uppercase">
        Library
      </Text>
      <Box display="flex" alignItems="baseline" gap="spacing.4" marginTop="spacing.2">
        <Heading as="h1" size="large">
          Blocked
        </Heading>
        {total !== undefined && (
          <Heading as="span" size="large" color="surface.text.gray.muted">
            {total.toLocaleString("en-GB")}
          </Heading>
        )}
      </Box>
      <Box marginTop="spacing.2" maxWidth="760px" display="flex" flexDirection="column" gap="spacing.1">
        <Text color="surface.text.gray.muted">
          <Text as="span" weight="semibold">{`${BLOCK_STRENGTH_WORDS.block.action}: `}</Text>
          {BLOCK_STRENGTH_WORDS.block.hint}
        </Text>
        <Text color="surface.text.gray.muted">
          <Text as="span" weight="semibold">{`${BLOCK_STRENGTH_WORDS.never.action}: `}</Text>
          {BLOCK_STRENGTH_WORDS.never.hint}
        </Text>
        <Text size="small" color="surface.text.gray.muted">
          Anyone can unblock. Every change is kept in the history.
        </Text>
      </Box>
    </Box>
  );
}

function FilterSelect({
  label,
  value,
  options,
  allLabel,
  onChange,
}: {
  label: string;
  value: string | null;
  options: { value: string; title: string }[];
  allLabel: string;
  onChange: (value: string | null) => void;
}) {
  return (
    <Box width={{ base: "100%", s: "190px" }}>
      <Dropdown selectionType="single">
        <SelectInput
          label={label}
          value={value ?? ALL}
          onChange={({ values }) => {
            const v = values[0];
            onChange(!v || v === ALL ? null : v);
          }}
        />
        <DropdownOverlay>
          <ActionList>
            {[{ value: ALL, title: allLabel }, ...options].map((o) => (
              <ActionListItem key={o.value} title={o.title} value={o.value} />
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

const Num = ({ children }: { children: string }) => (
  <Text size="small">
    <span style={{ fontVariantNumeric: "tabular-nums" }}>{children}</span>
  </Text>
);

function kindText(r: BlockRow): string {
  if (r.targetKind === "name_spelling" && r.entityKind) return `${BLOCK_TARGET_WORDS.name_spelling} · ${NAME_KIND_WORDS[r.entityKind]}`;
  return BLOCK_TARGET_WORDS[r.targetKind];
}

/** `/blocked`: everything blocked, filtered and paged (Dock Radar operating table). */
export function BlockedListView({ result, params }: { result: BlockListResult; params: BlockListParams }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const go = (href: string) => startTransition(() => router.push(href));
  const set = (key: Key, value: string | null) => go(hrefFor(params, { [key]: value }));

  const { rows, total, page, pageSize } = result;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const firstRow = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const lastRow = Math.min(total, page * pageSize);
  const range = `${firstRow.toLocaleString("en-GB")}–${lastRow.toLocaleString("en-GB")} of ${total.toLocaleString("en-GB")}`;
  const clearAll = () => go(hrefFor(params, { kind: null, strength: null, q: null }));

  function unblock(r: BlockRow) {
    setBusyId(r.id);
    setError(null);
    startTransition(async () => {
      const res = await unblockAction({ blockId: r.id });
      setBusyId(null);
      if (!res.ok) {
        setError(res.message);
        return;
      }
      setDone(res.message);
      requestNavCountsRefresh();
      router.refresh();
    });
  }

  const chips: { key: Key; label: string }[] = [];
  if (params.kind) chips.push({ key: "kind", label: `What: ${BLOCK_TARGET_WORDS[params.kind]}` });
  if (params.strength) chips.push({ key: "strength", label: `Strength: ${BLOCK_STRENGTH_WORDS[params.strength].label}` });
  if (params.q) chips.push({ key: "q", label: `Search: ${params.q}` });

  return (
    <Box display="flex" flexDirection="column" gap="spacing.5">
      {chips.length > 0 && (
        <Box display="flex" alignItems="center" gap="spacing.3" flexWrap="wrap">
          {chips.map((c) => (
            <Tag key={c.key} size="medium" onDismiss={() => set(c.key, null)}>
              {c.label}
            </Tag>
          ))}
          <Button variant="tertiary" size="small" onClick={clearAll}>
            Clear all
          </Button>
        </Box>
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
              <TextInput label="Find" name="q" defaultValue={params.q} placeholder="Name, website or note" />
            </Box>
            <Button type="submit" variant="secondary" icon={ACTION_ICONS.search}>
              Search
            </Button>
          </Box>
        </form>
        <FilterSelect
          label="What"
          allLabel="Everything"
          value={params.kind}
          options={BLOCK_TARGET_KINDS.map((k) => ({ value: k, title: BLOCK_TARGET_WORDS[k] }))}
          onChange={(v) => set("kind", v)}
        />
        <FilterSelect
          label="Strength"
          allLabel="Block and Never"
          value={params.strength}
          options={BLOCK_STRENGTHS.map((s) => ({ value: s, title: BLOCK_STRENGTH_WORDS[s].label }))}
          onChange={(v) => set("strength", v)}
        />
        <Box paddingBottom="spacing.3">
          <Checkbox isChecked={params.showUndone} onChange={({ isChecked }) => set("undone", isChecked ? "1" : null)}>
            Show unblocked history
          </Checkbox>
        </Box>
      </Box>

      {done && <DoneCard message={done} onGone={() => setDone(null)} />}
      {error && <Alert color="negative" emphasis="subtle" isFullWidth description={error} onDismiss={() => setError(null)} />}

      {total === 0 ? (
        result.isFiltered ? (
          <EmptyState asset={<EmptyStateIcon icon={SearchIcon} />} title="Nothing blocked matches these filters" description="Clear the filters to see everything blocked.">
            <Button variant="secondary" onClick={clearAll}>
              Clear filters
            </Button>
          </EmptyState>
        ) : (
          <EmptyState asset={<EmptyStateIcon icon={SlashIcon} />} title="Nothing is blocked" description="Nothing is blocked. Use Block or Never on a person, organisation, name or website." />
        )
      ) : (
        <>
          <Table data={{ nodes: rows }} rowDensity="normal" isRefreshing={isPending} isHeaderSticky toolbar={<TableToolbar title={`${range} · newest first`} />}>
            {(nodes) => (
              <>
                <TableHeader>
                  <TableHeaderRow>
                    <TableHeaderCell>What</TableHeaderCell>
                    <TableHeaderCell>Strength</TableHeaderCell>
                    <TableHeaderCell>Why</TableHeaderCell>
                    <TableHeaderCell>Note</TableHeaderCell>
                    <TableHeaderCell>Blocked by</TableHeaderCell>
                    <TableHeaderCell>When</TableHeaderCell>
                    <TableHeaderCell>Came back</TableHeaderCell>
                    <TableHeaderCell> </TableHeaderCell>
                  </TableHeaderRow>
                </TableHeader>
                <TableBody>
                  {nodes.map((r) => {
                    const href = blockTargetHref(r);
                    const undone = r.undoneAt !== null;
                    return (
                      <TableRow key={r.id} item={r}>
                        <TableCell>
                          <Box paddingY="spacing.2">
                            {href ? (
                              <AppLink href={href} size="small">
                                {r.label}
                              </AppLink>
                            ) : (
                              <Text size="small" weight="semibold">
                                {r.label}
                              </Text>
                            )}
                            <Text size="xsmall" color="surface.text.gray.muted">
                              {kindText(r)}
                            </Text>
                          </Box>
                        </TableCell>
                        <TableCell>
                          {undone ? (
                            <Badge size="xsmall" color="neutral">
                              Unblocked
                            </Badge>
                          ) : (
                            <Badge size="xsmall" color={r.strength === "never" ? "negative" : "notice"}>
                              {BLOCK_STRENGTH_WORDS[r.strength].label}
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell>
                          <Text size="small">{reasonWord(r.reason)}</Text>
                        </TableCell>
                        <TableCell>{r.note ? <Text size="small">{r.note}</Text> : <Muted>—</Muted>}</TableCell>
                        <TableCell>{r.blockedByName ? <Text size="small">{r.blockedByName}</Text> : <Muted>Someone</Muted>}</TableCell>
                        <TableCell>
                          <Box>
                            <Num>{formatDay(r.blockedAt) ?? "—"}</Num>
                            {undone && (
                              <Text size="xsmall" color="surface.text.gray.muted">
                                {`Unblocked${r.undoneByName ? ` by ${r.undoneByName}` : ""} on ${formatDay(r.undoneAt) ?? "—"}`}
                              </Text>
                            )}
                          </Box>
                        </TableCell>
                        <TableCell>
                          {r.hitCount === 0 ? (
                            <Muted>Not yet</Muted>
                          ) : (
                            <Box>
                              <Num>{`${r.hitCount} ${r.hitCount === 1 ? "time" : "times"}`}</Num>
                              <Text size="xsmall" color="surface.text.gray.muted">
                                {`last ${formatDay(r.lastHitAt) ?? "—"}`}
                              </Text>
                            </Box>
                          )}
                        </TableCell>
                        <TableCell>
                          {undone ? null : (
                            <Button
                              variant="tertiary"
                              size="small"
                              icon={ACTION_ICONS.unblock}
                              isLoading={busyId === r.id}
                              isDisabled={busyId !== null && busyId !== r.id}
                              accessibilityLabel={`Unblock ${r.label}`}
                              onClick={() => unblock(r)}
                            >
                              Unblock
                            </Button>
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
                icon={ChevronLeftIcon}
                isDisabled={page <= 1 || isPending}
                onClick={() => go(hrefFor(params, { page: page - 1 > 1 ? String(page - 1) : null }))}
              >
                Previous
              </Button>
              <Text size="small" color="surface.text.gray.muted">{`Page ${page} of ${pageCount} · ${range}`}</Text>
              <Button
                variant="tertiary"
                size="small"
                icon={ChevronRightIcon}
                iconPosition="right"
                isDisabled={page >= pageCount || isPending}
                onClick={() => go(hrefFor(params, { page: String(page + 1) }))}
              >
                Next
              </Button>
            </Box>
          )}
        </>
      )}
    </Box>
  );
}
