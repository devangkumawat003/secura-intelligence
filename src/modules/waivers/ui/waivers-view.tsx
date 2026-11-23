"use client";

import { useState, useTransition, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Banner, Button, CellSub, DataTable, Muted, Small, Stack, Tag, kitStyles as k, type Column } from "@/shared/kit";
import { KeyFigure, KeyFigures } from "@/shared/ui/key-figure";
import { SelectField } from "@/shared/ui/select-field";
import { V7_ACCOUNT_WORDS as ACCOUNT_WORDS, WAIVER_WORDS as W } from "@/shared/ui/words";
import { addWaiverFactAction, type WaiverActionResult } from "../server/actions";
import type { WaiverFilter, WaiverRow, WaiversPage } from "../server/queries";

const fmt = (iso: string | null) => (iso ? new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(iso)) : "—");

/** Add as fact (the manual twin) with its result line, in the table's Actions column. */
function WaiverActions({ r }: { r: WaiverRow }) {
  const [isPending, start] = useTransition();
  const [msg, setMsg] = useState<WaiverActionResult | null>(null);
  const router = useRouter();
  return (
    <Stack gap={1}>
      <Button
        variant="text"
        disabled={!r.accountId || isPending}
        aria-busy={isPending}
        onClick={() =>
          start(async () => {
            const res = await addWaiverFactAction({ waiverId: r.id });
            setMsg(res);
            if (res.ok) router.refresh();
          })
        }
        aria-label={`${W.addFact}: ${r.operator}`}
      >
        {W.addFact}
      </Button>
      {!r.accountId && <Small>{W.needsAccount}</Small>}
      {msg && (
        <p className={msg.ok ? k.small : k.errorText} role={msg.ok ? "status" : "alert"}>
          {msg.message}
        </p>
      )}
    </Stack>
  );
}

/** Decision 30: one row per waiver, the kit table (Dock Radar 2.0's pattern). */
function columns(dockCells: Record<string, ReactNode>): Column<WaiverRow>[] {
  return [
    {
      key: "operator",
      header: W.columns.operator,
      frozen: true,
      width: "280px",
      cell: (r) => (
        <>
          {r.accountId ? (
            <Link href={`/accounts/${r.accountId}`} style={{ fontWeight: 500 }}>
              {r.accountName ?? r.operator}
            </Link>
          ) : (
            <b>{r.operator}</b>
          )}
          {r.accountId && r.accountName && r.accountName !== r.operator ? <CellSub>{r.operator}</CellSub> : null}
          {!r.accountId ? <CellSub>{W.unmatchedChip}</CellSub> : null}
        </>
      ),
    },
    {
      key: "waiver",
      header: W.columns.waiver,
      cell: (r) => (
        <>
          {r.reference ?? <Muted>—</Muted>}
          <CellSub>
            <Link href={`/pages/${r.sourceItemId}`}>{W.viewCertificate}</Link>
          </CellSub>
        </>
      ),
    },
    {
      key: "regulations",
      header: W.columns.regulations,
      cell: (r) =>
        r.tags.length === 0 && r.sections.length === 0 ? (
          <Muted>—</Muted>
        ) : (
          <>
            <span className={k.row} style={{ flexWrap: "wrap", gap: 4 }}>
              {r.tags.map((t) => (
                <Tag key={t}>{W.tags[t]}</Tag>
              ))}
            </span>
            {r.sections.length > 0 ? <CellSub>{r.sections.map((s) => `${s.title} (§ ${s.code})`).join("; ")}</CellSub> : null}
          </>
        ),
    },
    { key: "issued", header: W.columns.issued, cell: (r) => <span style={{ whiteSpace: "nowrap" }}>{fmt(r.issuedOn)}</span> },
    {
      key: "expires",
      header: W.columns.expires,
      cell: (r) => (
        <>
          <span style={{ whiteSpace: "nowrap" }}>{fmt(r.expiresOn)}</span>
          {r.expired ? <CellSub>{W.expired}</CellSub> : null}
        </>
      ),
    },
    {
      key: "technologies",
      header: W.columns.technologies,
      cell: (r) => (r.docks.length ? r.docks.map((d) => <div key={`${d.vendor}:${d.words}`} title={`“${d.words}”`}>{d.vendor}</div>) : <Muted>—</Muted>),
    },
    { key: "dock", header: ACCOUNT_WORDS.columns.dock, cell: (r) => (r.accountId ? (dockCells[r.accountId] ?? <Muted>—</Muted>) : <Muted>—</Muted>) },
    { key: "tier", header: ACCOUNT_WORDS.columns.tier, cell: (r) => (r.tier ? `Tier ${r.tier}` : <Muted>—</Muted>) },
    { key: "actions", header: W.columns.actions, cell: (r) => <WaiverActions r={r} /> },
  ];
}

/** `/waivers` (P9d). */
export function WaiversView({ page, dockCells }: { page: WaiversPage; dockCells: Record<string, ReactNode> }) {
  const router = useRouter();
  const go = (f: WaiverFilter) => router.push(f === "all" ? "/waivers" : `/waivers?filter=${f}`);
  const i = page.insights;
  return (
    <Stack gap={5}>
      <Banner>{W.coverage}</Banner>
      <KeyFigures>
        <KeyFigure label={W.insights.issued30} value={i.issued30} />
        <KeyFigure label={W.insights.expiring} value={i.expiring} />
        <KeyFigure label={W.insights.dji} value={i.dji} />
        <KeyFigure label={W.insights.competitor} value={i.competitor} />
        <KeyFigure label={W.insights.unmatched} value={i.unmatched} />
        <KeyFigure label={W.insights.nearCustomer} value={i.nearCustomer} />
      </KeyFigures>
      <div style={{ width: "100%", maxWidth: 300 }}>
        <SelectField label="Show" value={page.filter} items={(Object.keys(W.filters) as WaiverFilter[]).map((f) => ({ value: f, title: W.filters[f] }))} onChange={(v) => go(v as WaiverFilter)} />
      </div>
      {page.rows.length === 0 ? (
        <Muted>{page.filter === "all" ? W.empty : "No waiver matches this view."}</Muted>
      ) : (
        <DataTable caption={W.title} columns={columns(dockCells)} rows={page.rows} rowKey={(r) => r.id} minWidth={1200} />
      )}
    </Stack>
  );
}
