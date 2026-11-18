"use client";

import { useEffect, useState } from "react";
import { Button, Small, kitStyles as k } from "@/shared/kit";
import { useMediaQuery } from "@/shared/ui/assistant-panel";
import { SelectField } from "@/shared/ui/select-field";
import { TENDER_WORDS } from "@/shared/ui/words";
import { defaultMobileLane } from "../rules/format";
import { BOARD_COLUMNS, sortForColumn } from "../rules/lane";
import type { TenderLane } from "../rules/vocab";
import type { TenderFilters, TenderRow, TendersPage } from "../server/types";
import { TenderCard } from "./tender-card";
import s from "./tenders.module.css";

/**
 * The Notices board (owner, 2 Nov 2026: Kanban like Dock Radar; audit fixes):
 * Trello-width columns (272 px) in one row inside a frame that scrolls sideways
 * on its own (the page never does), empty columns collapsed to a strip, each
 * column scrolling on its own so the board fits the screen (Jira). Below 768 px
 * one column at a time, chosen with a status picker. No drag and drop: a
 * card's column is the register's status.
 */
const W = TENDER_WORDS;
const COLUMN_WIDTH = 272; // Trello column width
const PER_COLUMN = 20;

function ColumnHeader({ lane, count, onCollapse }: { lane: TenderLane; count: number; onCollapse?: () => void }) {
  return (
    <div className={k.stack} style={{ gap: 2 }}>
      <div className={s.colHead}>
        <div className={k.row} style={{ gap: "var(--s2)", minWidth: 0 }}>
          <h3 className={k.h3}>{W.lanes[lane].label}</h3>
          <span className={`${k.small} ${k.num}`}>{String(count)}</span>
        </div>
        {onCollapse && (
          <button type="button" className={k.textBtn} aria-label={W.collapse(W.lanes[lane].label)} onClick={onCollapse}>
            <span aria-hidden="true">‹</span>
          </button>
        )}
      </div>
      <span className={`${k.small} ${s.oneLine}`}>{W.lanes[lane].hint}</span>
    </div>
  );
}

function Column({ lane, rows, canBid, isTarget, width }: { lane: TenderLane; rows: TenderRow[]; canBid: boolean; isTarget: boolean; width: "100%" | `${number}px` }) {
  const [shown, setShown] = useState(PER_COLUMN);
  const [collapsed, setCollapsed] = useState(rows.length === 0);
  const sorted = sortForColumn(lane, rows);
  if (collapsed) {
    return (
      <section id={`col-${lane}`} className={`${s.column} ${s.collapsed}`} data-target={isTarget} aria-label={W.lanes[lane].label}>
        <button type="button" className={k.textBtn} aria-label={W.expand(W.lanes[lane].label)} onClick={() => setCollapsed(false)}>
          <span aria-hidden="true">›</span>
        </button>
        <span className={`${k.small} ${k.num}`}>{String(rows.length)}</span>
        <span className={s.vertical}>{W.lanes[lane].label}</span>
      </section>
    );
  }
  return (
    <section id={`col-${lane}`} className={s.column} data-target={isTarget} style={{ width }} aria-label={W.lanes[lane].label}>
      <ColumnHeader lane={lane} count={rows.length} onCollapse={width === "100%" ? undefined : () => setCollapsed(true)} />
      <div className={s.columnBody}>
        {sorted.length === 0 ? <Small>{W.columnEmpty}</Small> : sorted.slice(0, shown).map((r) => <TenderCard key={r.id} r={r} canBid={canBid} />)}
        {sorted.length > shown && (
          <Button variant="text" onClick={() => setShown((n) => n + PER_COLUMN)}>
            {W.showMore(sorted.length - shown)}
          </Button>
        )}
      </div>
    </section>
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
      <div className={k.stack} style={{ gap: "var(--s4)" }}>
        <SelectField label={W.status} value={mobileLane} onChange={(v) => setMobileLane(v as TenderLane)} items={BOARD_COLUMNS.map((l) => ({ value: l, title: `${W.lanes[l].label} (${counts[l]})` }))} />
        <Column key={mobileLane} lane={mobileLane} rows={byLane.get(mobileLane) ?? []} canBid={page.canBid} isTarget={false} width="100%" />
      </div>
    );
  }
  return (
    <div className={s.frame} role="region" aria-label={W.board} tabIndex={0}>
      {BOARD_COLUMNS.map((lane) => (
        <Column key={lane} lane={lane} rows={byLane.get(lane) ?? []} canBid={page.canBid} isTarget={filters.lane === lane} width={`${COLUMN_WIDTH}px`} />
      ))}
    </div>
  );
}
