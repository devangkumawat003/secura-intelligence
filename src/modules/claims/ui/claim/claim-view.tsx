"use client";

import type { ReactNode } from "react";
import {
  Accordion,
  AccordionItem,
  AccordionItemBody,
  AccordionItemHeader,
  Alert,
  ArrowLeftIcon,
  Box,
  EmptyState,
  FileTextIcon,
  Heading,
  Skeleton,
  Text,
} from "@razorpay/blade/components";
import { EmptyStateIcon } from "@/shared/ui/empty-state-icon";
import { AppLink } from "@/shared/ui/app-link";
import { ConfidenceBadge } from "@/shared/ui/confidence-badge";
import { LoadingBlock } from "@/shared/ui/loading";
import { PageTitleLink } from "@/shared/ui/page-title-link";
import { SectionCard } from "@/shared/ui/section-card";
import { SetByLine } from "@/shared/ui/set-by-line";
import { StageChip } from "@/shared/ui/stage-chip";
import { proofExplanation } from "../../rules/fact-words";
import type { ClaimPageData, TeamMember, Viewer } from "../../server/read/types";
import { EditFactButton } from "./edit-fact";
import { CombinePanel, FollowUpPanel, SetByHandPanel, STATUS_TEXT } from "./claim-actions";
import { ProofSection } from "./evidence";
import { TechnicalDetails } from "./why-panel";

function BackLink({ claim }: { claim: Pick<ClaimPageData, "account"> | null }) {
  return claim?.account ? (
    <AppLink href={`/accounts/${claim.account.id}`} size="small" icon={ArrowLeftIcon}>
      {claim.account.name}
    </AppLink>
  ) : (
    <AppLink href="/todo#check" size="small" icon={ArrowLeftIcon}>
      To do
    </AppLink>
  );
}

/** "What would make this proven", from the proof (not from a hand-set status). */
function proofLine(claim: ClaimPageData): string {
  return proofExplanation({
    label: claim.why.computed,
    disputed: claim.why.disputed,
    supportingOrigins: claim.why.supportingOrigins,
    strongOriginsToConfirm: claim.why.strongOriginsToConfirm,
  });
}

function Masthead({ claim }: { claim: ClaimPageData }) {
  return (
    <Box display="flex" flexDirection="column" gap="spacing.5" marginBottom="spacing.7">
      <Box>
        <BackLink claim={claim} />
      </Box>
      <Box>
        <Text size="xsmall" weight="semibold" color="surface.text.gray.muted" textTransform="uppercase">
          {`Fact · ${STATUS_TEXT[claim.status]}${claim.ownerName ? ` · followed up by ${claim.ownerName}` : ""}`}
        </Text>
        <Box marginTop="spacing.2" maxWidth="900px">
          <Heading as="h1" size="large">
            {claim.sentence}
          </Heading>
        </Box>
        <Box display="flex" flexWrap="wrap" alignItems="center" gap="spacing.3" marginTop="spacing.4">
          <ConfidenceBadge
            confidence={claim.confidence}
            computed={claim.computedConfidence}
            isManual={claim.override !== null}
            disputed={claim.disputed}
            size="medium"
          />
          {claim.stage && <StageChip stage={claim.stage} size="medium" />}
          {claim.person && claim.account && (
            <Text size="small" color="surface.text.gray.muted">{`About ${claim.person.name}`}</Text>
          )}
        </Box>
        {claim.overrideSetBy && (
          <Box marginTop="spacing.2">
            <SetByLine who={claim.overrideSetBy.who} when={claim.overrideSetBy.when} />
          </Box>
        )}
        <When claim={claim} />
        {claim.setByHand.fields && (
          <Box marginTop="spacing.2">
            <SetByLine who={claim.setByHand.fields.who} when={claim.setByHand.fields.when} reason={claim.setByHand.fields.reason} />
          </Box>
        )}
        {claim.status !== "archived" && !claim.mergedIntoId && (
          <Box display="flex" flexDirection="column" gap="spacing.3" alignItems="flex-start" marginTop="spacing.4">
            <EditFactButton key={`${claim.eventDateIso}-${claim.stage}-${JSON.stringify(claim.valueRaw)}`} claim={claim} />
          </Box>
        )}
      </Box>

      <Box display="flex" flexDirection="column" gap="spacing.1" maxWidth="720px">
        <Text size="small" weight="semibold">
          What would make this proven
        </Text>
        <Text size="small" color="surface.text.gray.muted">
          {proofLine(claim)}
        </Text>
      </Box>

      {claim.mergedIntoId && (
        <Alert
          color="notice"
          emphasis="subtle"
          isFullWidth
          isDismissible={false}
          title="This fact was combined with another"
          description="Its proof moved to the fact that was kept."
        />
      )}
      {claim.mergedIntoId && (
        <Box>
          <AppLink href={`/claims/${claim.mergedIntoId}`} size="small">
            Open the fact that was kept
          </AppLink>
        </Box>
      )}
      {claim.status === "archived" && !claim.mergedIntoId && (
        <Alert
          color="information"
          emphasis="subtle"
          isFullWidth
          isDismissible={false}
          description="This fact was set aside as not relevant. It no longer counts for the agency's stage or your to-do list."
        />
      )}
    </Box>
  );
}

/**
 * When it happened: "since …" only when a page says so (with its words and a
 * link to that page), otherwise when it was seen.
 */
function When({ claim }: { claim: ClaimPageData }) {
  return (
    <Box display="flex" flexDirection="column" gap="spacing.1" marginTop="spacing.3">
      <Text size="medium" weight="semibold">
        {claim.when.charAt(0).toUpperCase() + claim.when.slice(1)}
      </Text>
      {claim.dateWords && (
        <Box display="flex" flexWrap="wrap" gap="spacing.2" alignItems="center">
          <Text size="small" color="surface.text.gray.muted">{`The page says “${claim.dateWords.words}” ·`}</Text>
          <PageTitleLink
            title={claim.dateWords.page.title}
            url={claim.dateWords.page.url}
            href={`/pages/${claim.dateWords.page.id}`}
            size="small"
          />
        </Box>
      )}
      {claim.setByHand.date && (
        <SetByLine who={claim.setByHand.date.who} when={claim.setByHand.date.when} reason={claim.setByHand.date.reason} />
      )}
    </Box>
  );
}

function Columns({ main, side }: { main: ReactNode; side: ReactNode }) {
  return (
    <Box display="grid" gridTemplateColumns={{ base: "minmax(0, 1fr)", xl: "minmax(0, 2fr) minmax(0, 1fr)" }} gap="spacing.6">
      <Box display="flex" flexDirection="column" gap="spacing.6" minWidth="0px">
        {main}
      </Box>
      <Box display="flex" flexDirection="column" gap="spacing.6" minWidth="0px">
        {side}
      </Box>
    </Box>
  );
}

function More({ claim, viewer }: { claim: ClaimPageData; viewer: Viewer }) {
  const showCombine = claim.duplicates.length > 0 && claim.status !== "archived";
  return (
    <Accordion variant="transparent" size="medium">
      {[
        viewer.canOverride ? (
          <AccordionItem key="set-by-hand">
            <AccordionItemHeader title="Set by hand" subtitle="Approvers only. Override what the sources say." />
            <AccordionItemBody>
              <SetByHandPanel key={claim.override ?? "none"} claim={claim} viewer={viewer} />
            </AccordionItemBody>
          </AccordionItem>
        ) : null,
        showCombine ? (
          <AccordionItem key="combine">
            <AccordionItemHeader
              title="Same fact entered twice? Combine"
              subtitle={`${claim.duplicates.length} look${claim.duplicates.length === 1 ? "s" : ""} the same: same agency, same kind, same month.`}
            />
            <AccordionItemBody>
              <CombinePanel claim={claim} />
            </AccordionItemBody>
          </AccordionItem>
        ) : null,
        <AccordionItem key="technical">
          <AccordionItemHeader title="Technical details" subtitle="For admins: rule version, origins, keys." />
          <AccordionItemBody>
            <TechnicalDetails claim={claim} />
          </AccordionItemBody>
        </AccordionItem>,
      ].filter((x) => x !== null)}
    </Accordion>
  );
}

/** `/claims/[id]`, the fact page: sentence + status, proof, follow-up, and "More" (collapsed). */
export function ClaimView({ claim, team, viewer }: { claim: ClaimPageData; team: TeamMember[]; viewer: Viewer }) {
  return (
    <>
      <Masthead claim={claim} />
      <Columns
        main={
          <SectionCard title="Proof" about="Quotes from saved pages. Copies and translations count once with their original.">
            <ProofSection evidence={claim.evidence} />
          </SectionCard>
        }
        side={
          <SectionCard title="Follow-up" about="Who checks this, what's next, and by when.">
            <FollowUpPanel
              key={`${claim.ownerId}-${claim.status}-${claim.dueDateIso}-${claim.nextAction}`}
              claim={claim}
              team={team}
              viewer={viewer}
            />
          </SectionCard>
        }
      />
      <Box marginTop="spacing.6">
        <SectionCard title="More">
          <More claim={claim} viewer={viewer} />
        </SectionCard>
      </Box>
    </>
  );
}

export function ClaimPageSkeleton() {
  return (
    <Box display="flex" flexDirection="column" gap="spacing.6" aria-busy="true">
      <Skeleton height="16px" width="160px" borderRadius="medium" />
      <Skeleton height="40px" width="60%" borderRadius="medium" />
      <Skeleton height="24px" width="240px" borderRadius="medium" />
      <LoadingBlock rows={8} />
    </Box>
  );
}

export function ClaimNotFound() {
  return (
    <Box display="flex" flexDirection="column" gap="spacing.5">
      <Box>
        <BackLink claim={null} />
      </Box>
      <EmptyState asset={<EmptyStateIcon icon={FileTextIcon} />} title="Fact not found" description="This fact does not exist, or you do not have access to it." />
    </Box>
  );
}
