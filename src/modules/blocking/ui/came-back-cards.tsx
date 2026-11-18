"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button, EmptyState } from "@/shared/kit";
import k from "@/shared/kit/kit.module.css";
import { Card } from "@/shared/ui/card";
import { PageTitleLink } from "@/shared/ui/page-title-link";
import { DoneCard, useDoneItems } from "@/shared/ui/done-card";
import { requestNavCountsRefresh } from "@/shared/ui/nav-refresh";
import { BLOCK_STRENGTH_WORDS, BLOCK_TARGET_WORDS } from "@/shared/ui/words";
import { blockedByLine } from "../rules/vocab";
import { decideCameBackAction, unblockAction } from "../server/actions";
import type { BlockDoneResult, CameBackCard } from "../server/types";
import b from "./blocking.module.css";

const cardId = (c: CameBackCard) => c.hitId;

/**
 * To do › Came back: one card per blocked thing that turned up again.
 * Keep blocked · Let it through (this once) · Unblock. A finished card turns
 * into a short confirmation in place, then fades away.
 */
export function CameBackCards({ cards }: { cards: readonly CameBackCard[] }) {
  const router = useRouter();
  const { rows, markDone, forget } = useDoneItems(cards, cardId);

  function finish(card: CameBackCard, message: string) {
    markDone(card, message);
    requestNavCountsRefresh();
  }

  // Refresh once the confirmation has gone: the step hides itself when the
  // last card is done, and a let-through name appears in Match names.
  function gone(id: string) {
    forget(id);
    router.refresh();
  }

  return (
    <div className={b.stack} style={{ gap: "var(--s3)" }}>
      {rows.length === 0 ? (
        <EmptyState title="Nothing came back">Blocked things that turn up again wait here for you.</EmptyState>
      ) : (
        rows.map((r) =>
          r.done ? (
            <DoneCard key={r.id} message={r.done} onGone={() => gone(r.id)} />
          ) : (
            <CameBackItem key={r.id} card={r.item} onDone={(m) => finish(r.item, m)} />
          ),
        )
      )}
    </div>
  );
}

function CameBackItem({ card, onDone }: { card: CameBackCard; onDone: (message: string) => void }) {
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const isWebsite = card.targetKind === "website";
  const pageTitle = card.itemTitle ?? card.itemUrl ?? "a saved page";
  const why = blockedByLine({ blockedByName: card.blockedByName, blockedAt: card.blockedAt, reason: card.reason });

  const run = (fn: () => Promise<BlockDoneResult>) => {
    setError(null);
    startTransition(async () => {
      const r = await fn();
      if (r.ok) onDone(r.message);
      else setError(r.message);
    });
  };

  return (
    <Card>
      <div className={b.stack}>
        <div className={b.wrap}>
          <span className={k.tag}>{BLOCK_TARGET_WORDS[card.targetKind]}</span>
          <span className={card.strength === "never" ? b.danger : undefined} style={{ fontWeight: 500 }}>
            {BLOCK_STRENGTH_WORDS[card.strength].label}
          </span>
        </div>
        <p className={b.lead}>
          <b>{`“${isWebsite ? card.label : card.rawText}”`}</b>
          {isWebsite ? " came back: a page from it was saved." : " came back on this page:"}
        </p>
        {card.itemId ? (
          <PageTitleLink title={pageTitle} url={card.itemUrl ?? ""} href={`/pages/${card.itemId}`} size="medium" />
        ) : (
          <span>{pageTitle}</span>
        )}
        <span className={k.small}>{`(${why.charAt(0).toUpperCase()}${why.slice(1)}${card.note ? `, “${card.note}”` : ""})`}</span>
      </div>
      <div className={b.wrap}>
        <Button
          variant="primary"
          disabled={isPending}
          aria-busy={isPending}
          onClick={() => run(() => decideCameBackAction({ hitId: card.hitId, decision: "kept_blocked" }))}
        >
          Keep blocked
        </Button>
        <Button
          variant="secondary"
          disabled={isPending}
          onClick={() => run(() => decideCameBackAction({ hitId: card.hitId, decision: "let_through", isWebsite }))}
        >
          Let it through
        </Button>
        <Button variant="text" disabled={isPending} onClick={() => run(() => unblockAction({ blockId: card.blockId }))}>
          Unblock
        </Button>
      </div>
      <span className={k.small}>
        {isWebsite
          ? "Let it through keeps this page. Unblock lets every page from this website in again."
          : "Let it through sends this name to Match names, this once. Unblock stops blocking it everywhere."}
      </span>
      {error && (
        <p className={k.errorText} role="alert">
          {error}{" "}
          <button type="button" className={k.textBtn} onClick={() => setError(null)}>
            Dismiss
          </button>
        </p>
      )}
    </Card>
  );
}
