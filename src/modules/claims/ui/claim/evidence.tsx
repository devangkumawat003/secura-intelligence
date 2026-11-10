"use client";

import { useState } from "react";
import {
  Alert,
  Badge,
  Box,
  Button,
  Card,
  CardBody,
  EmptyState,
  FileTextIcon,
  Link,
  Text,
  Tooltip,
  TooltipInteractiveWrapper,
} from "@razorpay/blade/components";
import { EmptyStateIcon } from "@/shared/ui/empty-state-icon";
import { ACTION_ICONS } from "@/shared/ui/action-icons";
import { AppLink } from "@/shared/ui/app-link";
import { ConfirmWithReasonModal } from "@/shared/ui/confirm-with-reason-modal";
import { OriginMarker } from "@/shared/ui/origin-marker";
import { PageTitleLink } from "@/shared/ui/page-title-link";
import { internalSourceLabel, STANCE_WORDS, TIER_WORDS } from "@/shared/ui/words";
import { removeEvidenceAction } from "../../server/read/actions";
import type { EvidenceItem } from "../../server/read/types";
import { useClaimAction } from "./use-action";

export const TIER_COLOR = { primary: "positive", strong: "information", weak: "neutral" } as const;

const DERIVED_AS = { copy: "Copy", translation: "Translation", summary: "Summary" } as const;

/** Source tier in plain words, with what it means in a tooltip. */
export function TierBadge({ tier }: { tier: keyof typeof TIER_WORDS }) {
  return (
    <Tooltip content={TIER_WORDS[tier].hint}>
      <TooltipInteractiveWrapper>
        <Badge size="xsmall" color={TIER_COLOR[tier]}>
          {TIER_WORDS[tier].label}
        </Badge>
      </TooltipInteractiveWrapper>
    </Tooltip>
  );
}

/** One piece of proof: the quote, its page, how trusted the page is, who added it. */
export function ProofCard({ evidence, onRemove }: { evidence: EvidenceItem; onRemove: (e: EvidenceItem) => void }) {
  const e = evidence;
  const added = [e.capturedBy ? `Added by ${e.capturedBy}` : "Added", e.capturedDate ? `on ${e.capturedDate}` : null]
    .filter(Boolean)
    .join(" ");
  return (
    <Card padding="spacing.4" elevation="none" width="100%">
      <CardBody>
        <Box display="flex" flexDirection="column" gap="spacing.3">
          <Text size="small">
            {e.prefix && (
              <Text as="span" size="small" color="surface.text.gray.muted">
                {`…${e.prefix} `}
              </Text>
            )}
            <Text as="span" size="small" weight="semibold">
              {`“${e.quote}”`}
            </Text>
            {e.suffix && (
              <Text as="span" size="small" color="surface.text.gray.muted">
                {` ${e.suffix}…`}
              </Text>
            )}
          </Text>
          {e.translation && (
            <Text size="xsmall" color="surface.text.gray.muted">
              {`In English: ${e.translation}`}
            </Text>
          )}
          <Box display="flex" flexWrap="wrap" gap="spacing.3" alignItems="center">
            <TierBadge tier={e.page.tier} />
            <PageTitleLink title={e.page.title} url={e.page.url} href={`/pages/${e.page.id}?evidence=${e.id}`} size="xsmall" />
            {e.page.publishDate && (
              <Text size="xsmall" color="surface.text.gray.muted">
                {`published ${e.page.publishDate}`}
              </Text>
            )}
          </Box>
          {e.copyOf && (
            <Box display="flex" flexWrap="wrap" gap="spacing.2" alignItems="center">
              <Text size="xsmall" color="surface.text.gray.muted">
                {`${DERIVED_AS[e.derivation ?? "copy"]} of`}
              </Text>
              {e.copyOf.url ? (
                <PageTitleLink title={e.copyOf.title} url={e.copyOf.url} href={`/pages/${e.copyOf.id}`} size="xsmall" />
              ) : (
                <Text size="xsmall">{e.copyOf.title}</Text>
              )}
              <Text size="xsmall" color="surface.text.gray.muted">
                — counts once with it
              </Text>
            </Box>
          )}
          <Box display="flex" flexWrap="wrap" gap="spacing.3" alignItems="center" justifyContent="space-between">
            <Box display="flex" flexWrap="wrap" gap="spacing.3" alignItems="center">
              <OriginMarker origin={e.origin} />
              <Text size="xsmall" color="surface.text.gray.muted">
                {added}
              </Text>
              {e.page.url && internalSourceLabel(e.page.url) && (
                <Text size="xsmall" color="surface.text.gray.muted">
                  {internalSourceLabel(e.page.url)}
                </Text>
              )}
              {e.page.url && !internalSourceLabel(e.page.url) && (
                <Link icon={ACTION_ICONS.external} iconPosition="right" href={e.page.url} target="_blank" rel="noreferrer" size="xsmall">
                  Open the live page
                </Link>
              )}
            </Box>
            <Button
              variant="tertiary"
              size="xsmall"
              icon={ACTION_ICONS.remove}
              onClick={() => onRemove(e)}
              accessibilityLabel={`Remove the proof from ${e.page.title}`}
            >
              Remove
            </Button>
          </Box>
        </Box>
      </CardBody>
    </Card>
  );
}

function Column({ title, items, empty, onRemove }: { title: string; items: EvidenceItem[]; empty: string; onRemove: (e: EvidenceItem) => void }) {
  return (
    <Box display="flex" flexDirection="column" gap="spacing.3" minWidth="0px">
      <Text size="small" weight="semibold">
        {`${title} (${items.length})`}
      </Text>
      {items.length === 0 ? (
        <Text size="small" color="surface.text.gray.muted">
          {empty}
        </Text>
      ) : (
        items.map((e) => <ProofCard key={e.id} evidence={e} onRemove={onRemove} />)
      )}
    </Box>
  );
}

/** Proof in two columns: what agrees and what disagrees. */
export function ProofSection({ evidence }: { evidence: EvidenceItem[] }) {
  const [removing, setRemoving] = useState<EvidenceItem | null>(null);
  const { run, isPending, feedback } = useClaimAction();
  const agrees = evidence.filter((e) => e.stance === "supports");
  const disagrees = evidence.filter((e) => e.stance === "contradicts");

  if (evidence.length === 0) {
    return (
      <EmptyState
        asset={<EmptyStateIcon icon={FileTextIcon} />}
        size="small"
        title="No proof yet"
        description="Open a saved page, select the sentence that proves this, and choose “A fact”."
      >
        <AppLink href="/pages" size="small">
          Open saved pages
        </AppLink>
      </EmptyState>
    );
  }

  return (
    <Box display="flex" flexDirection="column" gap="spacing.4">
      {feedback && (
        <Alert color={feedback.tone} emphasis="subtle" isFullWidth isDismissible={false} description={feedback.text} />
      )}
      <Box display="grid" gridTemplateColumns={{ base: "minmax(0, 1fr)", l: "minmax(0, 1fr) minmax(0, 1fr)" }} gap="spacing.5">
        <Column title={STANCE_WORDS.supports.label} items={agrees} empty="Nothing agrees yet." onRemove={setRemoving} />
        <Column title={STANCE_WORDS.contradicts.label} items={disagrees} empty="No source disagrees." onRemove={setRemoving} />
      </Box>
      <Box>
        <AppLink href="/pages" size="small">
          Find more proof in saved pages
        </AppLink>
      </Box>
      <ConfirmWithReasonModal
        confirmIcon={ACTION_ICONS.remove}
        isOpen={removing !== null}
        title="Remove this proof — why?"
        subtitle={removing ? `From ${removing.page.title}. The status is worked out again without it.` : undefined}
        reasonLabel="Why is it wrong?"
        reasonHelp="For example: the quote is about another agency. Your reason is kept."
        confirmText="Remove proof"
        isLoading={isPending}
        onDismiss={() => setRemoving(null)}
        onConfirm={(reason) => {
          if (!removing) return;
          run(() => removeEvidenceAction({ evidenceId: removing.id, reason }), () => setRemoving(null));
        }}
      />
    </Box>
  );
}
