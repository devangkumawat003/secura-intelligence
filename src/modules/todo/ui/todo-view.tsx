"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import {
  Badge,
  Box,
  Button,
  CheckCircleIcon,
  Counter,
  EmptyState,
  Heading,
  Text,
} from "@razorpay/blade/components";
import { ACTION_ICONS } from "@/shared/ui/action-icons";
import { EmptyStateIcon } from "@/shared/ui/empty-state-icon";
import { HiddenCrmLine, type CrmSystem } from "@/modules/crm";
import { AppLink } from "@/shared/ui/app-link";
import { ALL_ITEMS, TODO_INTRO, TODO_PREVIEW_LIMIT, TODO_STEPS, type ReviewQueueRow, type TodoStep, type TodoStepMode } from "./steps";

/** Dock Radar page header: small eyebrow, H1 with a muted total, one-line intro. */
export function TodoHeader({ total }: { total: ReactNode }) {
  return (
    <Box marginBottom="spacing.6">
      <Text size="xsmall" weight="semibold" color="surface.text.gray.muted" textTransform="uppercase">
        Today
      </Text>
      <Box marginTop="spacing.2" display="flex" alignItems="baseline" gap="spacing.3" flexWrap="wrap">
        <Heading as="h1" size="large">
          To do
        </Heading>
        {total}
      </Box>
      <Box marginTop="spacing.2" maxWidth="720px">
        <Text color="surface.text.gray.muted">{TODO_INTRO}</Text>
      </Box>
    </Box>
  );
}

/** The muted "n waiting" next to the H1. */
export function TodoTotal({ total }: { total: number }) {
  return (
    <Text size="large" color="surface.text.gray.muted">
      {total === 0 ? "nothing waiting" : `${total} waiting`}
    </Text>
  );
}

function StepNumber({ value }: { value: number }) {
  return (
    <Box
      width="28px"
      height="28px"
      flexShrink={0}
      borderRadius="round"
      backgroundColor="surface.background.gray.intense"
      display="flex"
      alignItems="center"
      justifyContent="center"
      aria-hidden
    >
      <Text size="small" weight="semibold">
        {String(value)}
      </Text>
    </Box>
  );
}

/** Steps inside All items go back to All items; top sections back to the page. */
function hrefs(step: TodoStep) {
  const inAllItems = step.number !== undefined;
  return {
    all: `/todo?show=${step.id}#${step.id}`,
    fewer: inAllItems ? `/todo?show=all#${step.id}` : `/todo#${step.id}`,
  };
}

/**
 * One section or numbered step: heading with its count and the Show all /
 * Show fewer link, then the cards (`children`, streamed by the owning
 * module). `count` is null while the counts load.
 */
export function TodoStepFrame({
  step,
  count,
  mode,
  children,
}: {
  step: TodoStep;
  count: number | null;
  mode: TodoStepMode;
  children?: ReactNode;
}) {
  const links = hrefs(step);
  let link: ReactNode = null;
  if (count !== null && count > 0) {
    if (mode === "all") {
      link = <AppLink href={links.fewer} size="small">Show fewer</AppLink>;
    } else if (mode === "collapsed") {
      link = <AppLink href={links.all} size="small">Show</AppLink>;
    } else if (count > TODO_PREVIEW_LIMIT) {
      link = <AppLink href={links.all} size="small">{`Show all (${count})`}</AppLink>;
    }
  }

  return (
    <Box display="flex" flexDirection="column" gap="spacing.4" minWidth="0px">
      <Box display="flex" alignItems="flex-start" justifyContent="space-between" gap="spacing.4" flexWrap="wrap">
        <Box display="flex" alignItems="flex-start" gap="spacing.3" minWidth="0px" flex="1">
          {step.number !== undefined && <StepNumber value={step.number} />}
          <Box minWidth="0px">
            <Box display="flex" alignItems="center" gap="spacing.3" flexWrap="wrap">
              <Heading as={step.number !== undefined ? "h3" : "h2"} size="medium">
                {step.title}
              </Heading>
              {count === null ? null : count > 0 ? (
                <Counter value={count} max={999} size="medium" color="neutral" />
              ) : (
                <Badge size="small" color="positive">
                  All done
                </Badge>
              )}
            </Box>
            <Box marginTop="spacing.1">
              <Text size="small" color="surface.text.gray.muted">
                {step.about}
              </Text>
            </Box>
          </Box>
        </Box>
        {link}
      </Box>
      {mode === "collapsed" || children === undefined ? null : (
        <Box paddingLeft={{ base: "spacing.0", m: step.number !== undefined ? "spacing.9" : "spacing.0" }} minWidth="0px">
          {children}
        </Box>
      )}
    </Box>
  );
}

const STEP_ANCHORS = new Set<string>(TODO_STEPS.map((s) => s.id));

/**
 * "All items" (collapsed by default): the old ① Read new pages ② Match names
 * ③ Check facts. Links from elsewhere still point at `/todo#read|match|check`:
 * when such an anchor arrives while All items is closed, open it on that step.
 */
export function AllItemsFrame({ open, total, children }: { open: boolean; total: number | null; children?: ReactNode }) {
  const router = useRouter();
  useEffect(() => {
    if (open) return;
    const hash = window.location.hash.slice(1);
    if (STEP_ANCHORS.has(hash)) router.replace(`/todo?show=${hash}#${hash}`);
  }, [open, router]);

  return (
    <Box display="flex" flexDirection="column" gap="spacing.4" minWidth="0px">
      <Box display="flex" alignItems="flex-start" justifyContent="space-between" gap="spacing.4" flexWrap="wrap">
        <Box minWidth="0px" flex="1">
          <Box display="flex" alignItems="center" gap="spacing.3" flexWrap="wrap">
            <Heading as="h2" size="medium">
              {ALL_ITEMS.title}
            </Heading>
            {total !== null && total > 0 && <Counter value={total} max={999} size="medium" color="neutral" />}
          </Box>
          <Box marginTop="spacing.1">
            <Text size="small" color="surface.text.gray.muted">
              {ALL_ITEMS.about}
            </Text>
          </Box>
        </Box>
        <AppLink href={open ? "/todo#all" : "/todo?show=all#all"} size="small">
          {open ? "Hide" : "Show"}
        </AppLink>
      </Box>
      {open && children !== undefined ? (
        <Box display="flex" flexDirection="column" gap="spacing.8" minWidth="0px">
          {children}
        </Box>
      ) : null}
    </Box>
  );
}

const REGION = new Intl.DisplayNames(["en"], { type: "region" });

function countryName(code: string | null): string | null {
  if (!code) return null;
  try {
    return REGION.of(code) ?? code;
  } catch {
    return code;
  }
}

/** Agencies with changes: one row per agency, opens its review page. */
export function AgenciesWithChanges({
  rows,
  hiddenCount = 0,
  hiddenSystems = [],
  showCrm = false,
}: {
  rows: readonly ReviewQueueRow[];
  hiddenCount?: number;
  hiddenSystems?: readonly CrmSystem[];
  showCrm?: boolean;
}) {
  const router = useRouter();
  const hiddenLine = (
    <HiddenCrmLine
      count={hiddenCount}
      systems={hiddenSystems}
      showing={showCrm}
      showHref="/todo?showCrm=1#agencies"
      hideHref="/todo#agencies"
    />
  );
  if (rows.length === 0) {
    return (
      <Box display="flex" flexDirection="column" gap="spacing.3">
        <EmptyState
          asset={<EmptyStateIcon icon={CheckCircleIcon} />}
          title="No agency has changes waiting"
          description="When new answers about an agency come in, the agency shows up here."
        />
        {hiddenLine}
      </Box>
    );
  }
  return (
    <Box display="flex" flexDirection="column" gap="spacing.3">
      {hiddenLine}
      {rows.map((r) => {
        const href = `/accounts/${r.accountId}/review`;
        const country = countryName(r.country);
        return (
          <Box
            key={r.accountId}
            padding="spacing.5"
            borderRadius="medium"
            borderWidth="thin"
            borderColor="surface.border.gray.muted"
            display="flex"
            gap="spacing.4"
            alignItems="center"
            justifyContent="space-between"
            flexWrap="wrap"
          >
            <Box display="flex" flexDirection="column" gap="spacing.2" flex="1" minWidth="min(240px, 100%)">
              <AppLink href={href} size="medium">
                {r.name}
              </AppLink>
              <Box display="flex" gap="spacing.2" alignItems="center" flexWrap="wrap">
                {country && (
                  <Text size="small" color="surface.text.gray.muted">
                    {country}
                  </Text>
                )}
                <Badge size="small" color="information">
                  {`${r.openAnswers} new`}
                </Badge>
                {r.leadAnswers > 0 && (
                  <Badge size="small" color="notice">
                    Could change the lead
                  </Badge>
                )}
                {r.flaggedAnswers > 0 && (
                  <Badge size="small" color="negative">
                    {`${r.flaggedAnswers} doubted on a second look`}
                  </Badge>
                )}
              </Box>
            </Box>
            <Button variant="secondary" icon={ACTION_ICONS.refresh} onClick={() => router.push(href)} accessibilityLabel={`Check the changes for ${r.name}`}>
              Check changes
            </Button>
          </Box>
        );
      })}
    </Box>
  );
}
