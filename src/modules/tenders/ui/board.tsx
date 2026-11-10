"use client";

import { useEffect, useState } from "react";
import styled from "styled-components";
import { Badge, Box, Button, ChevronLeftIcon, ChevronRightIcon, Heading, Text } from "@razorpay/blade/components";
import { ACTION_ICONS } from "@/shared/ui/action-icons";
import { useMediaQuery } from "@/shared/ui/assistant-panel";
import { SelectField } from "@/shared/ui/select-field";
import { TENDER_WORDS } from "@/shared/ui/words";
import { defaultMobileLane } from "../rules/format";
import { BOARD_COLUMNS, sortForColumn } from "../rules/lane";
import type { TenderLane } from "../rules/vocab";
import type { TenderFilters, TenderRow, TendersPage } from "../server/types";
import { TenderCard } from "./tender-card";

/**
 * The Notices board (owner, 2 Nov 2026: Kanban like Dock Radar; audit fixes):
 * Trello-width columns (272 px) in one row inside a frame that scrolls sideways
 * on its own (the page never does), empty columns collapsed to a strip, each
 * column scrolling on its own so the board fits the screen (Jira). Below 768 px
 * one column at a time, chosen with a status picker. No drag and drop: a
 * card's column is the register's status.
 */
const W = TENDER_WORDS;
const LANE_COLOR = { early: "information", closing_soon: "notice", open: "positive", closed: "neutral", awarded: "primary", cancelled: "neutral" } as const;
const COLUMN_WIDTH = 272; // Trello column width
const COLLAPSED_WIDTH = 56;
const PER_COLUMN = 20;

const Frame = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing[4]}px;
  align-items: flex-start;
  overflow-x: auto;
  overscroll-behavior-x: contain;
  scroll-snap-type: x proximity;
  padding-bottom: ${({ theme }) => theme.spacing[3]}px;
  max-width: 100%;
  & > * {
    scroll-snap-align: start;
    flex: 0 0 auto;
  }
`;

/** A column's cards scroll inside it, so the whole board fits one screen (header stays). */
const ColumnBody = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing[3]}px;
  max-height: calc(100dvh - 300px);
  min-height: 120px;
  overflow-y: auto;
  overscroll-behavior: contain;
  padding-right: 2px;
`;

const Vertical = styled.span`
  writing-mode: vertical-rl;
  text-orientation: mixed;
  white-space: nowrap;
`;

function ColumnHeader({ lane, count, onCollapse }: { lane: TenderLane; count: number; onCollapse?: () => void }) {
  return (
    <Box display="flex" flexDirection="column" gap="spacing.1">
      <Box display="flex" alignItems="center" justifyContent="space-between" gap="spacing.2">
        <Box display="flex" alignItems="center" gap="spacing.2" minWidth="0px">
          <Heading as="h3" size="small">
            {W.lanes[lane].label}
          </Heading>
          <Badge size="small" color={LANE_COLOR[lane]}>
            {String(count)}
          </Badge>
        </Box>
        {onCollapse && <Button size="xsmall" variant="tertiary" icon={ChevronLeftIcon} accessibilityLabel={W.collapse(W.lanes[lane].label)} onClick={onCollapse} />}
      </Box>
      <Text size="xsmall" color="surface.text.gray.muted" truncateAfterLines={1}>
        {W.lanes[lane].hint}
      </Text>
    </Box>
  );
}

function Column({ lane, rows, canBid, isTarget, width }: { lane: TenderLane; rows: TenderRow[]; canBid: boolean; isTarget: boolean; width: "100%" | `${number}px` }) {
  const [shown, setShown] = useState(PER_COLUMN);
  const [collapsed, setCollapsed] = useState(rows.length === 0);
  const sorted = sortForColumn(lane, rows);
  const frame = {
    id: `col-${lane}`,
    borderRadius: "medium",
    borderWidth: isTarget ? "thick" : "thin",
    borderColor: isTarget ? "surface.border.primary.normal" : "surface.border.gray.muted",
    backgroundColor: "surface.background.gray.intense",
  } as const;
  if (collapsed) {
    return (
      <Box {...frame} width={`${COLLAPSED_WIDTH}px`} display="flex" flexDirection="column" alignItems="center" gap="spacing.3" paddingY="spacing.4">
        <Button size="xsmall" variant="tertiary" icon={ChevronRightIcon} accessibilityLabel={W.expand(W.lanes[lane].label)} onClick={() => setCollapsed(false)} />
        <Badge size="small" color={LANE_COLOR[lane]}>
          {String(rows.length)}
        </Badge>
        <Text size="small" weight="semibold">
          <Vertical>{W.lanes[lane].label}</Vertical>
        </Text>
      </Box>
    );
  }
  return (
    <Box {...frame} width={width} display="flex" flexDirection="column" gap="spacing.3" padding="spacing.4" minWidth="0px">
      <ColumnHeader lane={lane} count={rows.length} onCollapse={width === "100%" ? undefined : () => setCollapsed(true)} />
      <ColumnBody>
        {sorted.length === 0 ? (
          <Text size="xsmall" color="surface.text.gray.muted">
            {W.columnEmpty}
          </Text>
        ) : (
          sorted.slice(0, shown).map((r) => <TenderCard key={r.id} r={r} canBid={canBid} />)
        )}
        {sorted.length > shown && (
          <Button icon={ACTION_ICONS.expand} size="small" variant="tertiary" isFullWidth onClick={() => setShown((n) => n + PER_COLUMN)}>
            {W.showMore(sorted.length - shown)}
          </Button>
        )}
      </ColumnBody>
    </Box>
  );
}

export function TenderBoard({ page, filters }: { page: TendersPage; filters: TenderFilters }) {
  const isPhone = !useMediaQuery("(min-width: 768px)");
  const byLane = new Map<TenderLane, TenderRow[]>(BOARD_COLUMNS.map((l) => [l, []]));
  for (const r of page.rows) byLane.get(r.lane)?.push(r);
  const counts = Object.fromEntries(BOARD_COLUMNS.map((l) => [l, byLane.get(l)?.length ?? 0])) as Record<TenderLane, number>;
  const [mobileLane, setMobileLane] = useState<TenderLane>(filters.lane !== "all" ? filters.lane : defaultMobileLane(counts));

  // An old ?lane= link scrolls to its column on desktop.
  useEffect(() => {
    if (!isPhone && filters.lane !== "all") document.getElementById(`col-${filters.lane}`)?.scrollIntoView({ block: "nearest", inline: "start" });
  }, [filters.lane, isPhone]);

  if (isPhone) {
    return (
      <Box display="flex" flexDirection="column" gap="spacing.4">
        <SelectField label={W.status} value={mobileLane} onChange={(v) => setMobileLane(v as TenderLane)} items={BOARD_COLUMNS.map((l) => ({ value: l, title: `${W.lanes[l].label} (${counts[l]})` }))} />
        <Column key={mobileLane} lane={mobileLane} rows={byLane.get(mobileLane) ?? []} canBid={page.canBid} isTarget={false} width="100%" />
      </Box>
    );
  }
  return (
    <Frame role="region" aria-label={W.board} tabIndex={0}>
      {BOARD_COLUMNS.map((lane) => (
        <Column key={lane} lane={lane} rows={byLane.get(lane) ?? []} canBid={page.canBid} isTarget={filters.lane === lane} width={`${COLUMN_WIDTH}px`} />
      ))}
    </Frame>
  );
}
