"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Alert,
  Badge,
  Box,
  Button,
  CheckCircleIcon,
  EmptyState,
  Text,
} from "@razorpay/blade/components";
import { ACTION_ICONS } from "@/shared/ui/action-icons";
import { EmptyStateIcon } from "@/shared/ui/empty-state-icon";
import { PageTitleLink } from "@/shared/ui/page-title-link";
import { DoneCard, useDoneItems } from "@/shared/ui/done-card";
import { requestNavCountsRefresh } from "@/shared/ui/nav-refresh";
import { BLOCK_STRENGTH_WORDS, BLOCK_TARGET_WORDS } from "@/shared/ui/words";
import { blockedByLine } from "../rules/vocab";
import { decideCameBackAction, unblockAction } from "../server/actions";
import type { BlockDoneResult, CameBackCard } from "../server/types";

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
    <Box display="flex" flexDirection="column" gap="spacing.3">
      {rows.length === 0 ? (
        <EmptyState asset={<EmptyStateIcon icon={CheckCircleIcon} />} title="Nothing came back" description="Blocked things that turn up again wait here for you." />
      ) : (
        rows.map((r) =>
          r.done ? (
            <DoneCard key={r.id} message={r.done} onGone={() => gone(r.id)} />
          ) : (
            <CameBackItem key={r.id} card={r.item} onDone={(m) => finish(r.item, m)} />
          ),
        )
      )}
    </Box>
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
    <Box
      display="flex"
      flexDirection="column"
      gap="spacing.4"
      padding="spacing.5"
      borderWidth="thin"
      borderColor="surface.border.gray.muted"
      borderRadius="medium"
    >
      <Box display="flex" flexDirection="column" gap="spacing.2">
        <Box display="flex" gap="spacing.2" alignItems="center" flexWrap="wrap">
          <Badge size="small" color="neutral">
            {BLOCK_TARGET_WORDS[card.targetKind]}
          </Badge>
          <Badge size="small" color={card.strength === "never" ? "negative" : "notice"}>
            {BLOCK_STRENGTH_WORDS[card.strength].label}
          </Badge>
        </Box>
        <Text size="large">
          <Text as="span" size="large" weight="semibold">{`“${isWebsite ? card.label : card.rawText}”`}</Text>
          {isWebsite ? " came back: a page from it was saved." : " came back on this page:"}
        </Text>
        {card.itemId ? (
          <PageTitleLink title={pageTitle} url={card.itemUrl ?? ""} href={`/pages/${card.itemId}`} size="medium" />
        ) : (
          <Text>{pageTitle}</Text>
        )}
        <Text size="small" color="surface.text.gray.muted">
          {`(${why.charAt(0).toUpperCase()}${why.slice(1)}${card.note ? ` · “${card.note}”` : ""})`}
        </Text>
      </Box>
      <Box display="flex" gap="spacing.3" alignItems="center" flexWrap="wrap">
        <Button variant="primary" icon={ACTION_ICONS.block} isLoading={isPending} onClick={() => run(() => decideCameBackAction({ hitId: card.hitId, decision: "kept_blocked" }))}>
          Keep blocked
        </Button>
        <Button
          variant="secondary"
          icon={ACTION_ICONS.accept}
          isDisabled={isPending}
          onClick={() => run(() => decideCameBackAction({ hitId: card.hitId, decision: "let_through", isWebsite }))}
        >
          Let it through
        </Button>
        <Button variant="tertiary" icon={ACTION_ICONS.unblock} isDisabled={isPending} onClick={() => run(() => unblockAction({ blockId: card.blockId }))}>
          Unblock
        </Button>
      </Box>
      <Text size="xsmall" color="surface.text.gray.muted">
        {isWebsite
          ? "Let it through keeps this page. Unblock lets every page from this website in again."
          : "Let it through sends this name to Match names, this once. Unblock stops blocking it everywhere."}
      </Text>
      {error && <Alert color="negative" emphasis="subtle" isFullWidth description={error} onDismiss={() => setError(null)} />}
    </Box>
  );
}
