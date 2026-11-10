"use client";

import { useCallback, useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Alert,
  ArrowLeftIcon,
  Badge,
  Box,
  Button,
  Divider,
  Heading,
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  Text,
} from "@razorpay/blade/components";
import { ACTION_ICONS } from "@/shared/ui/action-icons";
import { AppLink } from "@/shared/ui/app-link";
import { ConfidenceBadge } from "@/shared/ui/confidence-badge";
import { DoneCard, DoneOr, useDoneItems } from "@/shared/ui/done-card";
import { requestNavCountsRefresh } from "@/shared/ui/nav-refresh";
import { OriginFilter } from "@/shared/ui/origin-filter";
import { parseOriginFilter } from "@/shared/ui/origin-filter-values";
import { SectionCard } from "@/shared/ui/section-card";
import { SCUBA_TIER_WORDS } from "@/shared/ui/words";
import { isPseudoFactId, type FieldValue, type RejectReason } from "../../rules/answers";
import {
  acceptAllAgreedAction,
  acceptAnswerGroupAction,
  acceptWithPersonAction,
  rejectAnswerGroupAction,
  setResearchStatusAction,
  type ReviewActionResult,
} from "../../server/review-actions";
import type { AgencyReviewView, ReviewGroupView, ReviewQuestionView, ScoreSnapshot } from "../../server/review-types";
import { ResearchStatusChip } from "../research-status-chip";
import { GroupCard, type GroupHandlers } from "./group-card";
import { GAP_LABELS, QUESTION_LABELS, REVIEW_LABELS } from "./labels";

const groupId = (g: ReviewGroupView) => g.key;

function tierText(s: ScoreSnapshot): string {
  if (s.tier === null) return "Not scored";
  return SCUBA_TIER_WORDS[s.tier].label;
}

// ---------------------------------------------------------------------------
// Side panels
// ---------------------------------------------------------------------------

function ImpactPanel({ impact }: { impact: AgencyReviewView["impact"] }) {
  if (!impact) {
    return (
      <Text size="small" color="surface.text.gray.muted">
        {REVIEW_LABELS.impactNoProfile}
      </Text>
    );
  }
  const { before, after } = impact;
  const line =
    before.tier !== after.tier
      ? REVIEW_LABELS.impactChange(
          `${tierText(before)}${before.total === null ? "" : ` (${before.total}/15)`}`,
          `${tierText(after)}${after.total === null ? "" : ` (${after.total}/15)`}`,
        )
      : before.total !== null && after.total !== null
        ? REVIEW_LABELS.impactSame(tierText(before), before.total, after.total)
        : tierText(before);
  return (
    <Text size="medium" weight={before.tier !== after.tier ? "semibold" : "regular"}>
      {line}
    </Text>
  );
}

function ContradictionsPanel({ items }: { items: AgencyReviewView["contradictions"] }) {
  if (items.length === 0) {
    return (
      <Text size="small" color="surface.text.gray.muted">
        {REVIEW_LABELS.noContradictions}
      </Text>
    );
  }
  return (
    <Box display="flex" flexDirection="column" gap="spacing.4">
      {items.map((d, i) => (
        <Box key={`${d.factId}-${i}`} display="flex" flexDirection="column" gap="spacing.2" minWidth="0px">
          {i > 0 && <Divider />}
          <Text size="small" weight="semibold">
            {d.what}
          </Text>
          {d.sides.map((side, j) => (
            <Box key={j} display="flex" flexWrap="wrap" gap="spacing.2" alignItems="baseline" paddingLeft="spacing.3" minWidth="0px">
              {isPseudoFactId(side.factId) && (
                <Badge size="xsmall" color="information">
                  {REVIEW_LABELS.newFact}
                </Badge>
              )}
              <Box minWidth="0px" flex="1 1 200px">
                <Text size="small">
                  {side.text}
                  <Text as="span" size="small" color="surface.text.gray.muted">
                    {` — from ${side.from}${side.when ? ` · ${side.when}` : ""}`}
                  </Text>
                </Text>
              </Box>
              {!isPseudoFactId(side.factId) && (
                <AppLink href={`/claims/${side.factId}`} size="xsmall">
                  Open the fact
                </AppLink>
              )}
            </Box>
          ))}
        </Box>
      ))}
    </Box>
  );
}

function GapsPanel({ gaps }: { gaps: AgencyReviewView["gaps"] }) {
  if (gaps.length === 0) {
    return (
      <Text size="small" color="surface.text.gray.muted">
        {REVIEW_LABELS.noGaps}
      </Text>
    );
  }
  return (
    <Box display="flex" flexDirection="column" gap="spacing.2">
      {gaps.map((g) => (
        <Box key={g.kind} display="flex" flexWrap="wrap" gap="spacing.2" alignItems="baseline">
          <Text size="small" weight="semibold">
            {GAP_LABELS[g.kind]}
          </Text>
          {g.mayFill > 0 && (
            <Text size="small" color="surface.text.gray.muted">
              {GAP_LABELS.mayFill(g.mayFill)}
            </Text>
          )}
        </Box>
      ))}
    </Box>
  );
}

// ---------------------------------------------------------------------------
// One question
// ---------------------------------------------------------------------------

function QuestionRow({
  view,
  rows,
  handlers,
  onGone,
}: {
  view: ReviewQuestionView;
  rows: ReturnType<typeof useDoneItems<ReviewGroupView>>["rows"];
  handlers: GroupHandlers;
  onGone: (id: string) => void;
}) {
  const words = QUESTION_LABELS[view.question];
  const mine = rows.filter((r) => r.item.question === view.question);
  return (
    <SectionCard title={words.label} about={words.hint}>
      <Box display="grid" gridTemplateColumns={{ base: "minmax(0, 1fr)", l: "minmax(0, 2fr) minmax(0, 3fr)" }} gap="spacing.5">
        <Box display="flex" flexDirection="column" gap="spacing.3" minWidth="0px">
          <Text size="xsmall" weight="semibold" color="surface.text.gray.muted" textTransform="uppercase">
            {REVIEW_LABELS.knownNow}
          </Text>
          {view.known.length === 0 ? (
            <Text size="small" color="surface.text.gray.muted">
              {REVIEW_LABELS.nothingKnown}
            </Text>
          ) : (
            view.known.map((f) => (
              <Box key={f.id} display="flex" flexDirection="column" gap="spacing.1" minWidth="0px">
                <AppLink href={`/claims/${f.id}`} size="small">
                  {f.sentence}
                </AppLink>
                <Box display="flex" flexWrap="wrap" gap="spacing.2" alignItems="center">
                  <ConfidenceBadge confidence={f.confidence} computed={f.confidence} isManual={false} disputed={f.disputed} size="xsmall" />
                  <Text size="xsmall" color="surface.text.gray.muted">
                    {f.when ?? "No date on any page"}
                  </Text>
                </Box>
              </Box>
            ))
          )}
        </Box>
        <Box display="flex" flexDirection="column" gap="spacing.3" minWidth="0px">
          <Text size="xsmall" weight="semibold" color="surface.text.gray.muted" textTransform="uppercase">
            {`${REVIEW_LABELS.newAnswers} (${mine.filter((r) => !r.done).length})`}
          </Text>
          {mine.length === 0 ? (
            <Text size="small" color="surface.text.gray.muted">
              {REVIEW_LABELS.nothingNew}
            </Text>
          ) : (
            mine.map((row) => (
              <DoneOr key={row.id} row={row} onGone={onGone}>
                <GroupCard group={row.item} handlers={handlers} />
              </DoneOr>
            ))
          )}
        </Box>
      </Box>
    </SectionCard>
  );
}

// ---------------------------------------------------------------------------
// Accept all agreed
// ---------------------------------------------------------------------------

function AcceptAllModal({
  groups,
  isPending,
  error,
  onClose,
  onConfirm,
}: {
  groups: ReviewGroupView[];
  isPending: boolean;
  error: string | null;
  onClose: () => void;
  onConfirm: () => void;
}) {
  return (
    <Modal isOpen onDismiss={onClose} size="medium" accessibilityLabel={REVIEW_LABELS.acceptAllTitle}>
      <ModalHeader title={REVIEW_LABELS.acceptAllTitle} subtitle={REVIEW_LABELS.acceptAllIntro} />
      <ModalBody>
        <Box display="flex" flexDirection="column" gap="spacing.3">
          {groups.map((g) => (
            <Box key={g.key} display="flex" flexWrap="wrap" gap="spacing.2" alignItems="baseline" minWidth="0px">
              <Badge size="xsmall" color="neutral">
                {QUESTION_LABELS[g.question].label}
              </Badge>
              <Box minWidth="0px" flex="1 1 200px">
                <Text size="small">{g.summary}</Text>
              </Box>
            </Box>
          ))}
          {error && <Alert color="negative" emphasis="subtle" isFullWidth isDismissible={false} description={error} />}
        </Box>
      </ModalBody>
      <ModalFooter>
        <Box display="flex" justifyContent="flex-end" gap="spacing.3">
          <Button variant="tertiary" onClick={onClose} isDisabled={isPending}>
            {REVIEW_LABELS.cancel}
          </Button>
          <Button variant="primary" icon={ACTION_ICONS.accept} isLoading={isPending} onClick={onConfirm}>
            {REVIEW_LABELS.acceptAllConfirm(groups.length)}
          </Button>
        </Box>
      </ModalFooter>
    </Modal>
  );
}

// ---------------------------------------------------------------------------
// The screen
// ---------------------------------------------------------------------------

/** `/accounts/[id]/review`: five questions, contradictions, gaps, effect on the score. */
export function AgencyReviewScreen({ review: full }: { review: AgencyReviewView }) {
  const router = useRouter();
  // FR-AIC-6: filter by origin (?origin=ai|import|manual). Accept all agreed acts only on what is shown.
  const origin = parseOriginFilter(useSearchParams().get("origin"));
  const review: AgencyReviewView = origin === "all" ? full : { ...full, questions: full.questions.map((q) => ({ ...q, groups: q.groups.filter((g) => g.origin === origin) })) };
  const all = review.questions.flatMap((q) => q.groups);
  const { rows, markDone, forget } = useDoneItems(all, groupId);
  const [allOpen, setAllOpen] = useState(false);
  const [allError, setAllError] = useState<string | null>(null);
  const [statusDone, setStatusDone] = useState<string | null>(null);
  const [statusError, setStatusError] = useState<string | null>(null);
  const [isPending, start] = useTransition();
  const agreed = all.filter((g) => g.agreed);
  const accountId = review.account.id;

  const after = useCallback(
    (r: ReviewActionResult, onOk: () => void) => {
      if (!r.ok) return;
      onOk();
      requestNavCountsRefresh();
      router.refresh();
    },
    [router],
  );

  const handlers: GroupHandlers = {
    accept: async (group, edits: Record<string, FieldValue>) => {
      const r = await acceptAnswerGroupAction({ accountId, answerIds: group.answerIds, edits });
      // A warning (e.g. the date could not be added) is kept in the confirmation.
      const extra = r.ok && r.message.startsWith("Accepted. ") ? ` ${r.message.slice("Accepted. ".length)}` : "";
      after(r, () => markDone(group, `${REVIEW_LABELS.doneAccepted(group.summary)}${extra}`));
      return r;
    },
    acceptWithPerson: async (group, person) => {
      const r = await acceptWithPersonAction({ accountId, answerIds: group.answerIds, person });
      after(r, () => markDone(group, REVIEW_LABELS.doneAccepted(group.summary)));
      return r;
    },
    reject: async (group, reason: RejectReason, note: string) => {
      const r = await rejectAnswerGroupAction({ accountId, answerIds: group.answerIds, reason, note: note || undefined });
      after(r, () => markDone(group, REVIEW_LABELS.doneRejected(group.summary)));
      return r;
    },
  };

  const acceptAll = () => {
    setAllError(null);
    start(async () => {
      const r = await acceptAllAgreedAction({ accountId, groupKeys: agreed.map((g) => g.key) });
      if (!r.ok) {
        setAllError(r.message);
        return;
      }
      setAllOpen(false);
      after(r, () => {
        for (const g of agreed) markDone(g, REVIEW_LABELS.doneAccepted(g.summary));
      });
    });
  };

  const setStatus = (status: "researching" | "researched") => {
    setStatusError(null);
    start(async () => {
      const r = await setResearchStatusAction({ accountId, status });
      if (!r.ok) setStatusError(r.message);
      after(r, () => setStatusDone(status === "researched" ? REVIEW_LABELS.doneResearched : REVIEW_LABELS.doneResearching));
    });
  };

  return (
    <Box display="flex" flexDirection="column" gap="spacing.6">
      <Box display="flex" flexDirection="column" gap="spacing.3">
        <Box>
          <AppLink href={`/accounts/${accountId}`} size="small" icon={ArrowLeftIcon}>
            {REVIEW_LABELS.backToAgency}
          </AppLink>
        </Box>
        <Text size="xsmall" weight="semibold" color="surface.text.gray.muted" textTransform="uppercase">
          {[review.account.name, review.account.countryName].filter(Boolean).join(" · ")}
        </Text>
        <Box display="flex" flexWrap="wrap" alignItems="center" justifyContent="space-between" gap="spacing.4">
          <Box display="flex" flexWrap="wrap" alignItems="center" gap="spacing.3" minWidth="0px">
            <Heading as="h1" size="xlarge">
              {REVIEW_LABELS.title}
            </Heading>
            <ResearchStatusChip status={review.account.researchStatus} researchedOn={review.account.researchedOn} />
          </Box>
          <Box display="flex" flexWrap="wrap" gap="spacing.3">
            {review.account.researchStatus === "not_researched" && (
              <Button variant="tertiary" size="small" icon={ACTION_ICONS.review} isDisabled={isPending} onClick={() => setStatus("researching")}>
                {REVIEW_LABELS.markResearching}
              </Button>
            )}
            {review.account.researchStatus !== "researched" && (
              <Button variant="secondary" size="small" icon={ACTION_ICONS.accept} isDisabled={isPending} onClick={() => setStatus("researched")}>
                {REVIEW_LABELS.markResearched}
              </Button>
            )}
            <Button
              variant="primary"
              size="small"
              icon={ACTION_ICONS.accept}
              isDisabled={agreed.length === 0 || isPending}
              onClick={() => {
                setAllError(null);
                setAllOpen(true);
              }}
            >
              {`${REVIEW_LABELS.acceptAll}${agreed.length > 0 ? ` (${agreed.length})` : ""}`}
            </Button>
          </Box>
        </Box>
        <Text size="small" color="surface.text.gray.muted">
          {REVIEW_LABELS.about}
        </Text>
        <OriginFilter />
        <Text size="small" color="surface.text.gray.muted">
          Words like “will”, “plans to” or “aims to” never mean the drones are in use.
        </Text>
        {statusError && <Alert color="negative" emphasis="subtle" isFullWidth isDismissible={false} description={statusError} />}
        {statusDone && <DoneCard message={statusDone} onGone={() => setStatusDone(null)} />}
        {all.length > 0 && agreed.length === 0 && (
          <Text size="small" color="surface.text.gray.muted">
            {REVIEW_LABELS.acceptAllNone}
          </Text>
        )}
      </Box>

      <Box display="grid" gridTemplateColumns={{ base: "minmax(0, 1fr)", xl: "minmax(0, 2fr) minmax(0, 1fr)" }} gap="spacing.6">
        <Box display="flex" flexDirection="column" gap="spacing.6" minWidth="0px">
          {review.questions.map((q) => (
            <QuestionRow key={q.question} view={q} rows={rows} handlers={handlers} onGone={forget} />
          ))}
        </Box>
        <Box display="flex" flexDirection="column" gap="spacing.6" minWidth="0px">
          <SectionCard title={REVIEW_LABELS.impact} about={REVIEW_LABELS.impactAbout}>
            <ImpactPanel impact={review.impact} />
          </SectionCard>
          <SectionCard title={REVIEW_LABELS.contradictions} about={REVIEW_LABELS.contradictionsAbout}>
            <ContradictionsPanel items={review.contradictions} />
          </SectionCard>
          <SectionCard title={REVIEW_LABELS.gaps} about={REVIEW_LABELS.gapsAbout}>
            <GapsPanel gaps={review.gaps} />
          </SectionCard>
        </Box>
      </Box>

      {allOpen && (
        <AcceptAllModal
          groups={agreed}
          isPending={isPending}
          error={allError}
          onClose={() => setAllOpen(false)}
          onConfirm={acceptAll}
        />
      )}
    </Box>
  );
}
