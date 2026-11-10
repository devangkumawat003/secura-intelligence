"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  ActionList,
  ActionListItem,
  Alert,
  Badge,
  Box,
  Button,
  Checkbox,
  CheckCircleIcon,
  Dropdown,
  DropdownOverlay,
  EmptyState,
  Heading,
  SearchIcon,
  SelectInput,
  Skeleton,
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
} from "@razorpay/blade/components";
import { EmptyStateIcon } from "@/shared/ui/empty-state-icon";
import { ACTION_ICONS } from "@/shared/ui/action-icons";
import { AppLink } from "@/shared/ui/app-link";
import { ConfidenceBadge } from "@/shared/ui/confidence-badge";
import { LoadingBlock } from "@/shared/ui/loading";
import { OriginMarker } from "@/shared/ui/origin-marker";
import { StageChip } from "@/shared/ui/stage-chip";
import { CLAIM_TYPE_SPECS } from "../../rules/claim-types";
import { CLAIM_TYPES, CONFIDENCE_LABELS } from "../../rules/vocab";
import { markFactCheckedAction } from "../../server/read/actions";
import type { SignalListResult, SignalParams } from "../../server/read/types";
import { CONFIDENCE_TEXT } from "../claim/claim-actions";
import { useClaimAction } from "../claim/use-action";

const ALL = "all";
const tnum = { fontVariantNumeric: "tabular-nums" } as const;

function hrefFor(base: string, params: SignalParams, overrides: Partial<Record<"type" | "confidence" | "unassigned" | "disputed" | "page", string | null>>) {
  const merged: Record<string, string | null> = {
    type: params.type,
    confidence: params.confidence,
    unassigned: params.unassigned ? "1" : null,
    disputed: params.disputed ? "1" : null,
    page: null, // a filter change starts at page 1
    ...overrides,
  };
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(merged)) if (v) qs.set(k, v);
  const s = qs.toString();
  return s ? `${base}?${s}` : base;
}

function FilterSelect({
  label,
  value,
  allLabel,
  options,
  onChange,
}: {
  label: string;
  value: string | null;
  allLabel: string;
  options: { value: string; title: string }[];
  onChange: (v: string | null) => void;
}) {
  return (
    <Box width={{ base: "100%", s: "200px" }}>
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

function Masthead({ total }: { total: number | null }) {
  return (
    <Box>
      <Text size="xsmall" weight="semibold" color="surface.text.gray.muted" textTransform="uppercase">
        To do · Check facts
      </Text>
      <Box display="flex" alignItems="baseline" gap="spacing.4" marginTop="spacing.2">
        <Heading as="h1" size="large">
          Facts to check
        </Heading>
        {total !== null && (
          <Heading as="span" size="large" color="surface.text.gray.muted">
            {total.toLocaleString("en-GB")}
          </Heading>
        )}
      </Box>
      <Box marginTop="spacing.2" maxWidth="720px">
        <Text color="surface.text.gray.muted">
          Every fact nobody has checked yet, oldest first. If it looks right, mark it checked. If not, open it to
          find more proof.
        </Text>
      </Box>
    </Box>
  );
}

/** "Show all" for ③ Check facts: every fact to check, with filters and pages, in plain words. */
export function SignalsView({
  result,
  params,
  basePath = "/signals",
}: {
  result: SignalListResult;
  params: SignalParams;
  /** The route this list lives on (filters and pages link back to it). */
  basePath?: string;
}) {
  const router = useRouter();
  const [isNavigating, startTransition] = useTransition();
  const { run, isPending, feedback } = useClaimAction();
  const go = (href: string) => startTransition(() => router.push(href));

  const { rows, total, page, pageSize, viewerId } = result;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const firstRow = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const lastRow = Math.min(total, page * pageSize);

  const chips: { key: "type" | "confidence" | "unassigned" | "disputed"; label: string }[] = [];
  if (params.type) chips.push({ key: "type", label: `Kind: ${CLAIM_TYPE_SPECS[params.type].label}` });
  if (params.confidence) chips.push({ key: "confidence", label: `Status: ${CONFIDENCE_TEXT[params.confidence]}` });
  if (params.unassigned) chips.push({ key: "unassigned", label: "Nobody on it yet" });
  if (params.disputed) chips.push({ key: "disputed", label: "A weaker source disagrees" });

  return (
    <Box display="flex" flexDirection="column" gap="spacing.6">
      <Masthead total={total} />

      {chips.length > 0 && (
        <Box display="flex" alignItems="center" gap="spacing.3" flexWrap="wrap">
          {chips.map((c) => (
            <Tag key={c.key} size="medium" onDismiss={() => go(hrefFor(basePath, params, { [c.key]: null }))}>
              {c.label}
            </Tag>
          ))}
          <Button variant="tertiary" size="small" onClick={() => go(basePath)}>
            Clear all
          </Button>
        </Box>
      )}

      <Box display="flex" gap="spacing.5" flexWrap="wrap" alignItems="flex-end">
        <FilterSelect
          label="Kind of fact"
          allLabel="All kinds"
          value={params.type}
          options={CLAIM_TYPES.map((t) => ({ value: t, title: CLAIM_TYPE_SPECS[t].label }))}
          onChange={(v) => go(hrefFor(basePath, params, { type: v }))}
        />
        <FilterSelect
          label="Status"
          allLabel="Any status"
          value={params.confidence}
          options={CONFIDENCE_LABELS.map((c) => ({ value: c, title: CONFIDENCE_TEXT[c] }))}
          onChange={(v) => go(hrefFor(basePath, params, { confidence: v }))}
        />
        <Box paddingBottom="spacing.2">
          <Checkbox isChecked={params.unassigned} onChange={({ isChecked }) => go(hrefFor(basePath, params, { unassigned: isChecked ? "1" : null }))}>
            Nobody on it yet
          </Checkbox>
        </Box>
        <Box paddingBottom="spacing.2">
          <Checkbox isChecked={params.disputed} onChange={({ isChecked }) => go(hrefFor(basePath, params, { disputed: isChecked ? "1" : null }))}>
            A weaker source disagrees
          </Checkbox>
        </Box>
      </Box>

      {feedback && (
        <Alert color={feedback.tone} emphasis="subtle" isFullWidth isDismissible={false} description={feedback.text} />
      )}

      {total === 0 ? (
        result.isFiltered ? (
          <EmptyState asset={<EmptyStateIcon icon={SearchIcon} />} title="No facts match these filters" description="Clear a filter to see the rest.">
            <Button variant="secondary" onClick={() => go(basePath)}>
              Clear filters
            </Button>
          </EmptyState>
        ) : (
          <EmptyState
            asset={<EmptyStateIcon icon={CheckCircleIcon} />}
            title="Every fact is checked."
            description="New facts appear here when you take them from a saved page."
          />
        )
      ) : (
        <Box>
          <Table
            data={{ nodes: rows.map((r) => ({ ...r, id: r.claimId })) }}
            rowDensity="normal"
            isRefreshing={isNavigating || isPending}
            isHeaderSticky
            toolbar={
              <TableToolbar
                title={`${firstRow.toLocaleString("en-GB")}–${lastRow.toLocaleString("en-GB")} of ${total.toLocaleString("en-GB")} · oldest first`}
              />
            }
          >
            {(nodes) => (
              <>
                <TableHeader>
                  <TableHeaderRow>
                    <TableHeaderCell>Fact</TableHeaderCell>
                    <TableHeaderCell>Status</TableHeaderCell>
                    <TableHeaderCell>Proof</TableHeaderCell>
                    <TableHeaderCell>Waiting</TableHeaderCell>
                    <TableHeaderCell>Who follows up</TableHeaderCell>
                    <TableHeaderCell>Next</TableHeaderCell>
                  </TableHeaderRow>
                </TableHeader>
                <TableBody>
                  {nodes.map((r) => (
                    <TableRow key={r.id} item={r}>
                      <TableCell>
                        <Box paddingY="spacing.2" display="flex" flexDirection="column" gap="spacing.1" maxWidth="480px">
                          <AppLink href={`/claims/${r.claimId}`} size="small">
                            {r.sentence}
                          </AppLink>
                          <Text size="xsmall" color="surface.text.gray.muted">
                            {r.when}
                          </Text>
                          <Text size="xsmall" color="surface.text.gray.muted">
                            {r.proofLine}
                          </Text>
                          <Box display="flex" gap="spacing.2" alignItems="center" flexWrap="wrap">
                            {r.stage && <StageChip stage={r.stage} size="xsmall" />}
                            {r.status === "new" && (
                              <Badge size="xsmall" color="neutral">
                                Not checked yet
                              </Badge>
                            )}
                          </Box>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <ConfidenceBadge confidence={r.confidence} isManual={r.isManual} disputed={r.disputed} size="xsmall" />
                      </TableCell>
                      <TableCell>
                        <Box display="flex" flexDirection="column" gap="spacing.1">
                          <Text size="small">
                            <span style={tnum}>
                              {`${r.evidenceCount} quote${r.evidenceCount === 1 ? "" : "s"} · ${r.supportingOrigins} independent source${r.supportingOrigins === 1 ? "" : "s"}`}
                            </span>
                          </Text>
                          <Box display="flex" gap="spacing.2" alignItems="center">
                            {r.contradictingCount > 0 && (
                              <Text size="xsmall" color="feedback.text.negative.intense">
                                {`${r.contradictingCount} disagree${r.contradictingCount === 1 ? "s" : ""}`}
                              </Text>
                            )}
                            {r.hasAiEvidence && <OriginMarker origin="ai" />}
                          </Box>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Text size="small">
                          <span style={tnum}>{r.ageDays === 0 ? "today" : `${r.ageDays} day${r.ageDays === 1 ? "" : "s"}`}</span>
                        </Text>
                      </TableCell>
                      <TableCell>
                        {r.ownerName ? (
                          <Box>
                            <Text size="small">{r.ownerId === viewerId ? `${r.ownerName} (you)` : r.ownerName}</Text>
                            {r.dueDate && (
                              <Text size="xsmall" color="surface.text.gray.muted">
                                {`due ${r.dueDate}`}
                              </Text>
                            )}
                          </Box>
                        ) : (
                          <Badge size="xsmall" color="notice">
                            Nobody yet
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        <Box display="flex" gap="spacing.3" alignItems="center" flexWrap="wrap">
                          <Button
                            icon={ACTION_ICONS.accept}
                            variant="secondary"
                            size="xsmall"
                            isDisabled={isPending}
                            onClick={() => run(() => markFactCheckedAction({ claimId: r.claimId }))}
                            accessibilityLabel={`Looks right: ${r.sentence}`}
                          >
                            Looks right
                          </Button>
                          <AppLink href={`/claims/${r.claimId}`} size="xsmall">
                            Find proof
                          </AppLink>
                        </Box>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </>
            )}
          </Table>
          <Box display="flex" justifyContent="center" alignItems="center" gap="spacing.5" marginTop="spacing.5">
            <Button
              variant="tertiary"
              size="small"
              icon={ACTION_ICONS.previous}
              isDisabled={page <= 1 || isNavigating}
              onClick={() => go(hrefFor(basePath, params, { page: page - 1 > 1 ? String(page - 1) : null }))}
            >
              Previous
            </Button>
            <Text size="small" color="surface.text.gray.muted">{`Page ${page} of ${pageCount}`}</Text>
            <Button
              variant="tertiary"
              size="small"
              icon={ACTION_ICONS.next}
              iconPosition="right"
              isDisabled={page >= pageCount || isNavigating}
              onClick={() => go(hrefFor(basePath, params, { page: String(page + 1) }))}
            >
              Next
            </Button>
          </Box>
        </Box>
      )}
    </Box>
  );
}

/** Static shell for `/signals` while the queue streams in. */
export function SignalsSkeleton() {
  return (
    <Box display="flex" flexDirection="column" gap="spacing.6" aria-busy="true">
      <Masthead total={null} />
      <Box display="flex" gap="spacing.4" flexWrap="wrap">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} height="36px" width="180px" borderRadius="medium" />
        ))}
      </Box>
      <LoadingBlock rows={8} />
    </Box>
  );
}
