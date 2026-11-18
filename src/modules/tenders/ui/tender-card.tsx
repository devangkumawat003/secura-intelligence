"use client";

import { useState, useTransition, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button, Popover, Small, kitStyles as k } from "@/shared/kit";
import { createBidAction } from "@/modules/bids";
import { triagePageAction } from "@/modules/collectors";
import { PageTitleLink } from "@/shared/ui/page-title-link";
import { BID_WORDS, TENDER_WORDS } from "@/shared/ui/words";
import { compactMoney } from "../rules/format";
import type { TenderRow } from "../server/types";
import s from "./tenders.module.css";

/**
 * One tender on the board (P9c audit, 2 Nov 2026; Jira/Linear card anatomy):
 * status in words + "More actions" menu, a two-line left-aligned title (English
 * when translated, the original under it), the buyer on one line, a row of
 * badges, the awarded supplier on one line, and one primary action. Words come
 * from TENDER_WORDS; color never carries meaning alone.
 */
const W = TENDER_WORDS;

const formatDate = (iso: string | null) =>
  iso ? new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(iso)) : null;

function statusWords(r: TenderRow): string | null {
  if (r.daysLeft !== null) return W.closesIn(r.daysLeft);
  if (r.lane === "awarded") return W.awardedOn(formatDate(r.awardedOn));
  if (r.deadlineAt) return W.closingDate(formatDate(r.deadlineAt) ?? "");
  if (r.lane === "open") return W.closingNotStated;
  return null;
}

/** "More actions": Save for later, Dismiss, and View notice for every notice of the procedure. */
function CardMenu({ r }: { r: TenderRow }) {
  const router = useRouter();
  const [, start] = useTransition();
  const triage = (status: "watching" | "dismissed") =>
    start(async () => {
      const res = await triagePageAction({ itemId: r.sourceItemId, status });
      if (res.ok) router.refresh();
    });
  return (
    <Popover label={`${W.moreActions}: ${r.title}`} button={<span aria-hidden="true">…</span>}>
      <div className={k.stack} style={{ gap: 2 }}>
        <span className={k.small} style={{ padding: "0 var(--s3)" }}>
          {W.noticesOfProcedure}
        </span>
        {r.notices.map((n) => (
          <a key={n.id} className={s.menuItem} href={n.url} target="_blank" rel="noopener noreferrer">
            {`${W.viewNotice}${r.notices.length > 1 && n.publishedOn ? ` · ${formatDate(n.publishedOn)}` : ""}`}
          </a>
        ))}
        {r.hiddenWhy ? null : (
          <>
            <button type="button" className={s.menuItem} onClick={() => triage("watching")}>
              {W.saveForLater}
            </button>
            <button type="button" className={`${s.menuItem} ${s.menuDanger}`} onClick={() => triage("dismissed")}>
              {W.dismiss}
            </button>
          </>
        )}
      </div>
    </Popover>
  );
}

function BidButton({ tenderId }: { tenderId: string }) {
  const [isPending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  return (
    <div className={k.stack} style={{ gap: 2 }}>
      <Button
        disabled={isPending}
        aria-busy={isPending}
        onClick={() =>
          start(async () => {
            const res = await createBidAction({ tenderId });
            if (res.ok) router.push(`/tenders?tab=bids#bid-${res.id ?? ""}`);
            else setError(res.message);
          })
        }
      >
        {BID_WORDS.bidNoBid}
      </Button>
      {error && (
        <span className={k.errorText} role="alert">
          {error}
        </span>
      )}
    </div>
  );
}

/** One line that never wraps (CSS truncation: screen readers still read the full text). */
function OneLine({ children, muted }: { children: ReactNode; muted?: boolean }) {
  return (
    <span className={`${k.small} ${s.oneLine}`} style={muted ? { color: "var(--muted)" } : undefined} title={typeof children === "string" ? children : undefined}>
      {children}
    </span>
  );
}

export function TenderCard({ r, canBid }: { r: TenderRow; canBid: boolean }) {
  const status = statusWords(r);
  const money = compactMoney(r.amount, r.currency);
  const biddable = r.lane === "open" || r.lane === "closing_soon" || r.lane === "early";
  const suppliers = r.supplierNames.length ? `${W.awardedSupplier}: ${r.supplierNames[0]}${r.supplierNames.length > 1 ? ` ${W.moreSuppliers(r.supplierNames.length - 1)}` : ""}` : null;
  const meta = [money, ...r.dockWords.map((d) => `${W.technologies}: ${d.vendor}`)].filter(Boolean).join(", ");
  return (
    <article className={s.card}>
      <div className={s.cardTop}>
        <div className={k.row} style={{ gap: "var(--s2)", minWidth: 0 }}>
          {status && <span className={k.small} style={{ fontWeight: 600, color: "var(--ink)" }}>{status}</span>}
          {r.notices.length > 1 && <Small>{W.noticeCount(r.notices.length)}</Small>}
        </div>
        <CardMenu r={r} />
      </div>

      <div className={k.stack} style={{ gap: 2, minWidth: 0 }}>
        <PageTitleLink title={r.title} url={r.url} href={`/pages/${r.sourceItemId}`} size="small" />
        {r.titleOriginal && <OneLine muted>{`${W.originalTitle}: ${r.titleOriginal}`}</OneLine>}
      </div>

      <div className={k.row} style={{ gap: "var(--s2)", minWidth: 0, flexWrap: "nowrap" }}>
        <div style={{ minWidth: 0, flex: 1 }}>
          {r.accountId ? (
            <OneLine>
              <Link href={`/accounts/${r.accountId}`}>{r.accountName ?? r.buyerName}</Link>
            </OneLine>
          ) : (
            <OneLine muted>{`${r.buyerName} · ${W.unmatched}`}</OneLine>
          )}
        </div>
        {r.tier !== null && <Small>{`Tier ${r.tier}`}</Small>}
        {r.country && <Small>{r.country}</Small>}
      </div>

      {(meta || r.parsedBy === "ai_suggestion") && (
        <div className={k.row} style={{ gap: "var(--s2)" }}>
          {meta && <Small>{meta}</Small>}
          {r.parsedBy === "ai_suggestion" && (
            <span className={k.small} style={{ display: "inline-flex", gap: 4, alignItems: "center" }}>
              <span className={k.ai} aria-hidden="true">AI</span>
              {W.sourceAi}
            </span>
          )}
        </div>
      )}

      {suppliers && <OneLine>{suppliers}</OneLine>}
      {r.hiddenWhy && <OneLine muted>{r.hiddenWhy === "dismissed" ? W.dismissed : r.relevanceReason ? W.lowRelevanceWhy(r.relevanceReason) : W.lowRelevance}</OneLine>}

      {(r.bidStage || (canBid && biddable)) && (
        <div className={k.row}>
          {r.bidStage ? (
            <Link className={k.small} href={`/tenders?tab=bids#bid-${r.bidId ?? ""}`}>
              {`${BID_WORDS.title}: ${BID_WORDS.stages[r.bidStage as keyof typeof BID_WORDS.stages] ?? r.bidStage}`}
            </Link>
          ) : (
            <BidButton tenderId={r.id} />
          )}
        </div>
      )}
    </article>
  );
}
