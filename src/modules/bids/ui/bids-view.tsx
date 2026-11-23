"use client";

import { useState, useTransition, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button, CellSub, DataTable, EmptyState, Muted, Small, Stack, kitStyles as k, type Column } from "@/shared/kit";
import { KeyFigure, KeyFigures } from "@/shared/ui/key-figure";
import { SectionCard } from "@/shared/ui/section-card";
import { SelectField } from "@/shared/ui/select-field";
import { LoadingBlock } from "@/shared/ui/loading";
import { BID_WORDS, TENDER_WORDS, V7_ACCOUNT_WORDS } from "@/shared/ui/words";
import { BID_DOC_MAX_BYTES } from "../rules/doc-type";
import { BID_MOVES, BID_REASONS, isClosed, needsCloser, needsReason, type BidReason, type BidStage } from "../rules/stage";
import { advanceBidAction, bidDocumentLinkAction, listBidDocumentsAction, saveBidDetailsAction, uploadBidDocumentAction } from "../server/actions";
import type { BidActionResult, BidBoard, BidDocumentView, BidView } from "../server/types";
import { Dialog } from "./dialog";

const W = BID_WORDS;

const formatDate = (iso: string | null) =>
  iso ? new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(iso)) : null;
const formatMoney = (amount: number | null, currency: string | null) => {
  if (amount === null) return null;
  try {
    return new Intl.NumberFormat("en-GB", { style: currency ? "currency" : "decimal", currency: currency ?? undefined, maximumFractionDigits: 0 }).format(amount);
  } catch {
    return `${amount} ${currency ?? ""}`.trim();
  }
};

function useBidAction() {
  const [isPending, start] = useTransition();
  const [message, setMessage] = useState<BidActionResult | null>(null);
  const router = useRouter();
  const run = (call: () => Promise<BidActionResult>, after?: (r: BidActionResult) => void) => {
    setMessage(null);
    start(async () => {
      const r = await call();
      setMessage(r);
      if (r.ok) router.refresh();
      after?.(r);
    });
  };
  return { run, isPending, message };
}

const Message = ({ m }: { m: BidActionResult | null }) =>
  m ? (
    <p className={m.ok ? k.small : k.errorText} role={m.ok ? "status" : "alert"}>
      {m.message}
    </p>
  ) : null;

function ReasonModal({ bid, to, onClose }: { bid: BidView; to: BidStage; onClose: () => void }) {
  const { run, isPending, message } = useBidAction();
  const [reason, setReason] = useState<BidReason>("not_a_fit");
  const [note, setNote] = useState("");
  return (
    <Dialog
      title={`${W.stages[to]}: ${bid.title}`}
      onClose={onClose}
      footer={
        <>
          <Button variant="text" onClick={onClose} disabled={isPending}>
            {W.cancel}
          </Button>
          <Button variant="primary" disabled={isPending} aria-busy={isPending} onClick={() => run(() => advanceBidAction({ bidId: bid.id, stage: to, reason, note: note || undefined }), (r) => r.ok && onClose())}>
            {W.save}
          </Button>
        </>
      }
    >
      <SelectField label={W.reasonLabel[to as keyof typeof W.reasonLabel] ?? W.reasonLabel.no_bid} value={reason} onChange={(v) => setReason(v as BidReason)} items={BID_REASONS.map((r) => ({ value: r, title: W.reasons[r] }))} />
      <label className={k.field}>
        <span className={k.small}>{`${W.note}${reason === "other" ? " (required)" : " (optional)"}`}</span>
        <textarea className={k.control} rows={2} maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} required={reason === "other"} />
      </label>
      <Message m={message} />
    </Dialog>
  );
}

const dayOf = (iso: string | null) => (iso ? isoDay(new Date(iso)) : "");
const isoDay = (d: Date | null) => (d ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}` : "");

function DetailsModal({ bid, users, onClose }: { bid: BidView; users: BidBoard["users"]; onClose: () => void }) {
  const { run, isPending, message } = useBidAction();
  const [ownerId, setOwnerId] = useState(bid.ownerId ?? "");
  const [bidder, setBidder] = useState<"" | "secura" | "partner">(bid.bidder ?? "");
  const [partnerName, setPartnerName] = useState(bid.partnerName ?? "");
  const [qa, setQa] = useState<string>(dayOf(bid.qaDeadline));
  const [due, setDue] = useState<string>(dayOf(bid.submissionDeadline));
  const [amount, setAmount] = useState(bid.bidAmount !== null ? String(bid.bidAmount) : "");
  const [currency, setCurrency] = useState(bid.bidCurrency ?? "");
  const [note, setNote] = useState(bid.note ?? "");
  const amountNumber = amount.trim() === "" ? null : Number(amount.replace(/[\s,]/g, ""));
  const field = { flex: "1 1 200px", minWidth: 0 } as const;
  return (
    <Dialog
      title={W.editTitle(bid.title)}
      subtitle={W.editSubtitle}
      onClose={onClose}
      footer={
        <>
          <Button variant="text" onClick={onClose} disabled={isPending}>
            {W.cancel}
          </Button>
          <Button
            variant="primary"
            aria-busy={isPending}
            disabled={isPending || (amountNumber !== null && Number.isNaN(amountNumber))}
            onClick={() =>
              run(
                () =>
                  saveBidDetailsAction({
                    bidId: bid.id,
                    ownerId: ownerId || null,
                    bidder: bidder || null,
                    partnerName,
                    qaDeadline: qa,
                    submissionDeadline: due,
                    bidAmount: amountNumber,
                    bidCurrency: currency,
                    note,
                  }),
                (r) => r.ok && onClose(),
              )
            }
          >
            {W.save}
          </Button>
        </>
      }
    >
      <SelectField label={W.owner} value={ownerId || "none"} onChange={(v) => setOwnerId(v === "none" ? "" : v)} items={[{ value: "none", title: W.noOwner }, ...users.map((u) => ({ value: u.id, title: u.name }))]} />
      <fieldset className={k.stack} style={{ border: 0, padding: 0, margin: 0, gap: 4 }}>
        <legend className={k.small}>{W.bidder}</legend>
        {(["secura", "partner"] as const).map((v) => (
          <label key={v} className={k.row} style={{ minHeight: "var(--control)", gap: "var(--s2)" }}>
            <input type="radio" name="bidder" value={v} checked={bidder === v} onChange={() => setBidder(v)} />
            <span>{W.bidders[v]}</span>
          </label>
        ))}
      </fieldset>
      {bidder === "partner" && (
        <label className={k.field}>
          <span className={k.small}>{`${W.partner} (required)`}</span>
          <input className={k.control} value={partnerName} onChange={(e) => setPartnerName(e.target.value)} required />
        </label>
      )}
      <div className={k.row} style={{ gap: "var(--s4)", alignItems: "flex-start" }}>
        <label className={k.field} style={field}>
          <span className={k.small}>{W.clarificationDeadline}</span>
          <input className={k.control} type="date" value={qa} onChange={(e) => setQa(e.target.value)} />
        </label>
        <label className={k.field} style={field}>
          <span className={k.small}>{W.submissionDeadline}</span>
          <input className={k.control} type="date" value={due} onChange={(e) => setDue(e.target.value)} />
        </label>
      </div>
      <div className={k.row} style={{ gap: "var(--s4)", alignItems: "flex-start" }}>
        <label className={k.field} style={{ flex: "2 1 200px", minWidth: 0 }}>
          <span className={k.small}>{W.bidAmount}</span>
          <input className={k.control} type="number" value={amount} onChange={(e) => setAmount(e.target.value)} />
        </label>
        <label className={k.field} style={{ flex: "1 1 120px", minWidth: 0 }}>
          <span className={k.small}>{W.currency}</span>
          <input className={k.control} value={currency} onChange={(e) => setCurrency(e.target.value.toUpperCase())} placeholder="NOK" maxLength={3} />
        </label>
      </div>
      <label className={k.field}>
        <span className={k.small}>{W.note}</span>
        <textarea className={k.control} rows={3} maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} />
      </label>
      <Message m={message} />
    </Dialog>
  );
}

function Documents({ bid }: { bid: BidView }) {
  const [docs, setDocs] = useState<BidDocumentView[] | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [tooBig, setTooBig] = useState(false);
  const { run, isPending, message } = useBidAction();
  const load = () => {
    void listBidDocumentsAction({ bidId: bid.id }).then(setDocs);
  };
  return (
    <details className={k.disclose} onToggle={(e) => e.currentTarget.open && docs === null && load()}>
      <summary>{`${W.files} (${bid.documentCount})`}</summary>
      <div className={k.stack} style={{ gap: "var(--s3)", paddingTop: "var(--s3)" }}>
        {docs === null ? (
          <LoadingBlock rows={1} />
        ) : docs.length === 0 ? (
          <Small>{W.noFiles}</Small>
        ) : (
          docs.map((d) => (
            <div key={d.id} className={k.row}>
              <button
                type="button"
                className={k.textBtn}
                onClick={() => {
                  void bidDocumentLinkAction({ documentId: d.id }).then((r) => {
                    if (r.ok && r.url) window.open(r.url, "_blank", "noopener");
                  });
                }}
              >
                {d.fileName}
              </button>
              <Small>{`${Math.max(1, Math.round(d.sizeBytes / 1024))} KB, ${formatDate(d.uploadedAt) ?? ""}${d.uploadedBy ? `, ${d.uploadedBy}` : ""}`}</Small>
            </div>
          ))
        )}
        <label className={k.field}>
          <span className={k.small}>{W.addFile}</span>
          <input
            type="file"
            onChange={(e) => {
              const f = e.target.files?.[0] ?? null;
              const big = Boolean(f && f.size > BID_DOC_MAX_BYTES);
              setTooBig(big);
              setFile(big ? null : f);
            }}
          />
          <span className={k.small}>{W.filesHint}</span>
          {tooBig ? <span className={k.errorText}>{`File is larger than ${Math.round(BID_DOC_MAX_BYTES / 1024 / 1024)} MB.`}</span> : null}
        </label>
        <div>
          <Button
            disabled={!file || isPending}
            aria-busy={isPending}
            onClick={() => {
              if (!file) return;
              const form = new FormData();
              form.set("bidId", bid.id);
              form.set("file", file);
              run(
                () => uploadBidDocumentAction(form),
                (r) => {
                  if (r.ok) {
                    setFile(null);
                    load();
                  }
                },
              );
            }}
          >
            {W.upload}
          </Button>
        </div>
        <Message m={message} />
      </div>
    </details>
  );
}

/** The bid's buttons (named by target stage), Edit, Files and the result line: the table's Actions column. */
function BidActions({ bid, users, canClose }: { bid: BidView; users: BidBoard["users"]; canClose: boolean }) {
  const { run, isPending, message } = useBidAction();
  const [reasonFor, setReasonFor] = useState<BidStage | null>(null);
  const [editing, setEditing] = useState(false);
  const moves = BID_MOVES[bid.stage].filter((m) => canClose || !needsCloser(m));
  return (
    <div id={`bid-${bid.id}`} className={k.stack} style={{ gap: "var(--s2)", minWidth: 260 }}>
      <div className={k.row} style={{ flexWrap: "wrap" }}>
        {moves.map((m) => (
          <Button
            key={m}
            variant={m === "bid" || m === "submitted" || m === "won" ? "secondary" : "text"}
            disabled={isPending}
            aria-busy={isPending}
            aria-label={`${W.stages[m]}: ${bid.title}`}
            onClick={() => (needsReason(m) ? setReasonFor(m) : run(() => advanceBidAction({ bidId: bid.id, stage: m })))}
          >
            {W.stages[m]}
          </Button>
        ))}
        <Button variant="text" aria-label={`${W.edit}: ${bid.title}`} onClick={() => setEditing(true)}>
          {W.edit}
        </Button>
      </div>
      {!canClose && BID_MOVES[bid.stage].some(needsCloser) && <Small>{W.closerOnly}</Small>}
      <Documents bid={bid} />
      <Message m={message} />
      {reasonFor && <ReasonModal bid={bid} to={reasonFor} onClose={() => setReasonFor(null)} />}
      {editing && <DetailsModal bid={bid} users={users} onClose={() => setEditing(false)} />}
    </div>
  );
}

/** Decision 30: one row per bid, the kit table (Dock Radar 2.0's pattern). `dockCells` adds the account's Dock column. */
function bidColumns(board: BidBoard, dockCells?: Record<string, ReactNode>): Column<BidView>[] {
  const cols: Column<BidView>[] = [
    {
      key: "notice",
      header: W.columns.notice,
      frozen: true,
      width: "300px",
      cell: (b) => (
        <>
          <Link href={`/pages/${b.sourceItemId}`} style={{ fontWeight: 500 }}>
            {b.title}
          </Link>
          {b.note ? <CellSub>{b.note}</CellSub> : null}
        </>
      ),
    },
    {
      key: "account",
      header: W.columns.account,
      cell: (b) => (
        <>
          {b.accountId ? <Link href={`/accounts/${b.accountId}`}>{b.accountName ?? b.buyerName}</Link> : b.buyerName}
          {b.country ? <CellSub>{b.country}</CellSub> : null}
        </>
      ),
    },
  ];
  if (dockCells) {
    cols.push({ key: "dock", header: V7_ACCOUNT_WORDS.columns.dock, cell: (b) => (b.accountId ? (dockCells[b.accountId] ?? <Muted>—</Muted>) : <Muted>—</Muted>) });
  }
  cols.push(
    {
      key: "stage",
      header: W.columns.stage,
      cell: (b) => (
        <>
          <span style={{ fontWeight: 600 }}>{W.stages[b.stage]}</span>
          {!isClosed(b.stage) && b.daysLeft !== null ? (
            <CellSub>
              <span className={b.daysLeft < 0 ? k.errorText : undefined}>{W.dueBadge(b.daysLeft)}</span>
            </CellSub>
          ) : null}
          {b.reason ? <CellSub>{`${W.reasonLabel[b.stage as keyof typeof W.reasonLabel] ?? W.reasonLabel.no_bid}: ${W.reasons[b.reason]}`}</CellSub> : null}
        </>
      ),
    },
    {
      key: "owner",
      header: W.owner,
      cell: (b) => (
        <>
          {b.ownerName ?? <Muted>{W.noOwner}</Muted>}
          {b.bidder ? <CellSub>{b.bidder === "partner" ? `${W.bidders.partner}: ${b.partnerName ?? ""}` : W.bidders.secura}</CellSub> : null}
        </>
      ),
    },
    {
      key: "deadline",
      header: W.submissionDeadline,
      cell: (b) => (
        <>
          {formatDate(b.submissionDeadline) ?? <Muted>—</Muted>}
          {b.qaDeadline ? <CellSub>{`${W.clarificationDeadline} ${formatDate(b.qaDeadline)}`}</CellSub> : null}
        </>
      ),
    },
    { key: "value", header: W.bidAmount, align: "right", cell: (b) => formatMoney(b.bidAmount, b.bidCurrency) ?? <Muted>—</Muted> },
    { key: "supplier", header: TENDER_WORDS.awardedSupplier, cell: (b) => (b.supplierNames.length ? b.supplierNames.join("; ") : <Muted>—</Muted>) },
    { key: "actions", header: W.columns.actions, cell: (b) => <BidActions bid={b} users={board.users} canClose={board.canClose} /> },
  );
  return cols;
}

function BidTable({ bids, board, dockCells, caption }: { bids: BidView[]; board: BidBoard; dockCells?: Record<string, ReactNode>; caption: string }) {
  return <DataTable caption={caption} columns={bidColumns(board, dockCells)} rows={bids} rowKey={(b) => b.id} minWidth={1300} />;
}

/** `/tenders?tab=bids`: every bid, its deadlines, files and result (S-local-21). */
export function BidsView({ board, dockCells }: { board: BidBoard; dockCells?: Record<string, ReactNode> }) {
  const s = board.stats;
  const open = board.bids.filter((b) => !isClosed(b.stage));
  const closed = board.bids.filter((b) => isClosed(b.stage));
  return (
    <Stack gap={5}>
      <KeyFigures>
        <KeyFigure label={W.kpi.due} value={String(s.dueSoon)} hint={W.kpi.dueHint} />
        <KeyFigure label={W.kpi.winRate} value={s.winRate === null ? "—" : `${Math.round(s.winRate * 100)}%`} hint={W.wonLost(s.won, s.lost)} />
        <KeyFigure label={W.kpi.decided} value={String(s.decided)} />
      </KeyFigures>
      {board.bids.length === 0 && <EmptyState title={W.emptyTitle}>{W.empty}</EmptyState>}
      {open.length > 0 && (
        <SectionCard title={`${W.sections.open} · ${open.length}`} about={W.sectionHints.open}>
          <BidTable bids={open} board={board} dockCells={dockCells} caption={W.sections.open} />
        </SectionCard>
      )}
      {(s.byBidder.length > 0 || s.lossReasons.length > 0) && (
        <SectionCard title={W.sections.winLoss} about={W.sectionHints.winLoss}>
          <Stack gap={2}>
            {s.byBidder.map((b) => (
              <Small key={b.bidder}>{`${W.bidders[b.bidder]}: ${W.wonLost(b.won, b.lost)}`}</Small>
            ))}
            {s.byCountry.slice(0, 8).map((c) => (
              <Small key={c.country}>{`${c.country}: ${W.wonLost(c.won, c.lost)}`}</Small>
            ))}
            {s.lossReasons.length > 0 && <Muted>{`${W.lossReasons}: ${s.lossReasons.map((r) => `${W.reasons[r.reason]} ${r.count}`).join(", ")}`}</Muted>}
          </Stack>
        </SectionCard>
      )}
      {closed.length > 0 && (
        <SectionCard title={`${W.sections.closed} · ${closed.length}`} about={W.sectionHints.closed}>
          <BidTable bids={closed} board={board} dockCells={dockCells} caption={W.sections.closed} />
        </SectionCard>
      )}
    </Stack>
  );
}

/** Account page › Bids (no Dock column: the page is the account). */
export function AccountBidsCard({ board }: { board: BidBoard }) {
  if (board.bids.length === 0) return null;
  return (
    <SectionCard title={`${W.title} · ${board.bids.length}`} about={W.accountCard}>
      <BidTable bids={board.bids} board={board} caption={W.title} />
    </SectionCard>
  );
}
