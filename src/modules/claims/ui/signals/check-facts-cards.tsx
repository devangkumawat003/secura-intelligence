"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button, EmptyState } from "@/shared/kit";
import k from "@/shared/kit/kit.module.css";
import { AppLink } from "@/shared/ui/app-link";
import { Card } from "@/shared/ui/card";
import { ConfidenceBadge } from "@/shared/ui/confidence-badge";
import { ConfirmWithReasonModal } from "@/shared/ui/confirm-with-reason-modal";
import { DoneCard, useDoneItems } from "@/shared/ui/done-card";
import { requestNavCountsRefresh } from "@/shared/ui/nav-refresh";
import { DONE_WORDS } from "@/shared/ui/words";
import type { Confidence } from "../../rules/vocab";
import { archiveFactAction, markFactCheckedAction } from "../../server/read/actions";
import type { ActionResult } from "../../server/read/types";
import c from "../claims.module.css";

export type CheckFactCard = {
  id: string;
  sentence: string;
  /** When it happened in plain words (factWhen): "since …" or "seen in an article from …". */
  when?: string;
  proofLine: string;
  confidence: Confidence;
  isManual: boolean;
  disputed: boolean;
};

type Feedback = { tone: "negative"; text: string } | null;

const cardId = (c: CheckFactCard) => c.id;

/**
 * ③ Check facts cards: the fact as one sentence, its status and what would
 * make it proven, and three buttons. When a fact is done, its card turns into
 * a short confirmation in place, then fades away.
 */
export function CheckFactsCards({ cards, total }: { cards: CheckFactCard[]; total: number }) {
  const router = useRouter();
  const { rows, markDone, forget } = useDoneItems(cards, cardId);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [setAside, setSetAside] = useState<CheckFactCard | null>(null);
  const [feedback, setFeedback] = useState<Feedback>(null);
  const [, startTransition] = useTransition();
  function act(card: CheckFactCard, action: () => Promise<ActionResult>, doneMessage: string, onOk?: () => void) {
    const id = card.id;
    setBusyId(id);
    setFeedback(null);
    startTransition(async () => {
      try {
        const result = await action();
        if (result.ok) {
          markDone(card, doneMessage);
          onOk?.();
          requestNavCountsRefresh();
          router.refresh();
        } else {
          setFeedback({ tone: "negative", text: result.message });
        }
      } catch {
        setFeedback({ tone: "negative", text: "Could not reach the server. Try again." });
      } finally {
        setBusyId(null);
      }
    });
  }

  return (
    <div className={c.panel}>
      {feedback && (
        <p className={c.feedbackBad} role="alert">
          {feedback.text}
        </p>
      )}
      {rows.length === 0 ? (
        <EmptyState title="Every fact is checked.">
          {total > cards.length ? "Loading the next ones…" : "New facts appear here when you take them from a saved page."}
        </EmptyState>
      ) : (
        rows.map(({ id, item: card, done }) =>
          done ? (
            <DoneCard key={id} message={done} onGone={() => forget(id)} />
          ) : (
            <Card key={card.id}>
              <AppLink href={`/claims/${card.id}`} size="medium">
                {card.sentence}
              </AppLink>
              {card.when && <span className={k.small}>{card.when}</span>}
              <div className={c.wrap}>
                <ConfidenceBadge confidence={card.confidence} isManual={card.isManual} disputed={card.disputed} size="small" />
                <span className={k.small}>{card.proofLine}</span>
              </div>
              <div className={c.wrap}>
                <Button
                  variant="primary"
                  disabled={busyId !== null}
                  aria-busy={busyId === card.id && setAside === null}
                  onClick={() => act(card, () => markFactCheckedAction({ claimId: card.id }), DONE_WORDS.factChecked)}
                >
                  Looks right
                </Button>
                <Button variant="secondary" disabled={busyId === card.id} onClick={() => router.push(`/claims/${card.id}`)}>
                  Find proof
                </Button>
                <Button variant="text" disabled={busyId === card.id} onClick={() => setSetAside(card)}>
                  Not relevant
                </Button>
              </div>
            </Card>
          ),
        )
      )}
      <ConfirmWithReasonModal
        isOpen={setAside !== null}
        title="Not relevant — why?"
        subtitle={setAside?.sentence}
        reasonLabel="Why isn't it relevant?"
        reasonHelp="One short line, e.g. “Not about drones”."
        confirmText="Set aside"
        isLoading={setAside !== null && busyId === setAside.id}
        onDismiss={() => setSetAside(null)}
        onConfirm={(reason) => {
          const card = setAside;
          if (!card) return;
          act(card, () => archiveFactAction({ claimId: card.id, reason }), DONE_WORDS.factSetAside, () => setSetAside(null));
        }}
      />
    </div>
  );
}
