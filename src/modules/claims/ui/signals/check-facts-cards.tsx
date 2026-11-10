"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Alert, Box, Button, Card, CardBody, CheckCircleIcon, EmptyState, Text } from "@razorpay/blade/components";
import { EmptyStateIcon } from "@/shared/ui/empty-state-icon";
import { ACTION_ICONS } from "@/shared/ui/action-icons";
import { AppLink } from "@/shared/ui/app-link";
import { ConfidenceBadge } from "@/shared/ui/confidence-badge";
import { ConfirmWithReasonModal } from "@/shared/ui/confirm-with-reason-modal";
import { DoneCard, useDoneItems } from "@/shared/ui/done-card";
import { requestNavCountsRefresh } from "@/shared/ui/nav-refresh";
import { DONE_WORDS } from "@/shared/ui/words";
import type { Confidence } from "../../rules/vocab";
import { archiveFactAction, markFactCheckedAction } from "../../server/read/actions";
import type { ActionResult } from "../../server/read/types";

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
    <Box display="flex" flexDirection="column" gap="spacing.4">
      {feedback && <Alert color={feedback.tone} emphasis="subtle" isFullWidth isDismissible={false} description={feedback.text} />}
      {rows.length === 0 ? (
        <EmptyState
          asset={<EmptyStateIcon icon={CheckCircleIcon} />}
          size="small"
          title="Every fact is checked."
          description={total > cards.length ? "Loading the next ones…" : "New facts appear here when you take them from a saved page."}
        />
      ) : (
        rows.map(({ id, item: c, done }) =>
          done ? (
            <DoneCard key={id} message={done} onGone={() => forget(id)} />
          ) : (
          <Card key={c.id} padding="spacing.5" elevation="none" width="100%">
            <CardBody>
              <Box display="flex" flexDirection="column" gap="spacing.3">
                <AppLink href={`/claims/${c.id}`} size="medium">
                  {c.sentence}
                </AppLink>
                {c.when && (
                  <Text size="small" color="surface.text.gray.muted">
                    {c.when}
                  </Text>
                )}
                <Box display="flex" gap="spacing.3" alignItems="center" flexWrap="wrap">
                  <ConfidenceBadge confidence={c.confidence} isManual={c.isManual} disputed={c.disputed} size="small" />
                  <Text size="small" color="surface.text.gray.muted">
                    {c.proofLine}
                  </Text>
                </Box>
                <Box display="flex" gap="spacing.3" flexWrap="wrap" marginTop="spacing.2">
                  <Button
                    icon={ACTION_ICONS.accept}
                    variant="primary"
                    size="medium"
                    isLoading={busyId === c.id && setAside === null}
                    isDisabled={busyId !== null && busyId !== c.id}
                    onClick={() => act(c, () => markFactCheckedAction({ claimId: c.id }), DONE_WORDS.factChecked)}
                  >
                    Looks right
                  </Button>
                  <Button
                    icon={ACTION_ICONS.search}
                    variant="secondary"
                    size="medium"
                    isDisabled={busyId === c.id}
                    onClick={() => router.push(`/claims/${c.id}`)}
                  >
                    Find proof
                  </Button>
                  <Button icon={ACTION_ICONS.reject} variant="tertiary" size="medium" isDisabled={busyId === c.id} onClick={() => setSetAside(c)}>
                    Not relevant
                  </Button>
                </Box>
              </Box>
            </CardBody>
          </Card>
          ),
        )
      )}
      <ConfirmWithReasonModal
        confirmIcon={ACTION_ICONS.setAside}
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
    </Box>
  );
}
