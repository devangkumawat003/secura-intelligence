"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  ActionList,
  ActionListItem,
  Alert,
  Badge,
  Box,
  Button,
  Collapsible,
  CollapsibleBody,
  CollapsibleLink,
  Divider,
  Dropdown,
  DropdownOverlay,
  Heading,
  SelectInput,
  Switch,
  Text,
} from "@razorpay/blade/components";
import { ACTION_ICONS } from "@/shared/ui/action-icons";
import { KeyFigure } from "@/shared/ui/key-figure";
import { SetByLine } from "@/shared/ui/set-by-line";
import { SETTINGS_WORDS as S } from "@/shared/ui/words";
import { SUPPRESS_POLICIES, SUPPRESS_POLICY_WORDS, suppressPolicySchema } from "../rules/suppression-policy";
import { recheckWarmPathsAction, setCrmPolicyAction, setCrmSyncSwitchAction, syncNowAction } from "../server/actions";
import type { CrmActionResult, CrmSyncStatus } from "../server/types";

const RUN_WORDS = { running: "Running", succeeded: "Succeeded", failed: "Failed", skipped: "Skipped" } as const;

function useSettingsAction() {
  const [isPending, start] = useTransition();
  const [message, setMessage] = useState<CrmActionResult | null>(null);
  const router = useRouter();
  const run = (call: () => Promise<CrmActionResult>) => {
    setMessage(null);
    start(async () => {
      const r = await call();
      setMessage(r);
      if (r.ok) router.refresh();
    });
  };
  return { run, isPending, message };
}

function SystemBlock({ status }: { status: CrmSyncStatus }) {
  const { run, isPending, message } = useSettingsAction();
  const c = status.counts;
  const policyWords = SUPPRESS_POLICY_WORDS[status.policy];
  const configured = status.mode !== "off";
  return (
    <Box
      display="flex"
      flexDirection="column"
      gap="spacing.5"
      padding="spacing.5"
      borderRadius="medium"
      borderWidth="thin"
      borderColor="surface.border.gray.muted"
      backgroundColor="surface.background.gray.intense"
    >
      <Box display="flex" alignItems="flex-start" justifyContent="space-between" gap="spacing.4" flexWrap="wrap">
        <Box display="flex" flexDirection="column" gap="spacing.2">
          <Box display="flex" alignItems="center" gap="spacing.3" flexWrap="wrap">
            <Heading as="h3" size="small">
              {status.label}
            </Heading>
            {configured ? (
              <Badge size="small" color="neutral">
                {S.readOnly}
              </Badge>
            ) : (
              <Badge size="small" color="notice">
                {S.syncOff}
              </Badge>
            )}
          </Box>
          <Text size="small" color="surface.text.gray.muted">
            {`${S.lastSynced}: ${status.lastRun ? `${status.lastRun.finishedAt ?? status.lastRun.startedAt} · ${RUN_WORDS[status.lastRun.status]}` : S.never}`}
          </Text>
          {status.lastRun?.error && (
            <Text size="small" color="feedback.text.negative.intense">
              {status.lastRun.error}
            </Text>
          )}
        </Box>
        {configured && (
          <Box display="flex" alignItems="center" gap="spacing.4" flexWrap="wrap">
            <Box display="flex" alignItems="center" gap="spacing.2">
              <Switch
                accessibilityLabel={`${status.label}: ${S.syncEnabled}`}
                isChecked={status.enabled}
                isDisabled={isPending || !status.canManage}
                onChange={({ isChecked }) => run(() => setCrmSyncSwitchAction({ system: status.system, enabled: isChecked }))}
              />
              <Text size="small">{S.syncEnabled}</Text>
            </Box>
            {status.canManage && (
              <Button icon={ACTION_ICONS.refresh} size="small" variant="secondary" isLoading={isPending} isDisabled={!status.enabled} onClick={() => run(() => syncNowAction({ system: status.system }))}>
                {S.syncNow}
              </Button>
            )}
          </Box>
        )}
      </Box>
      {status.switchChangedBy && (
        <Text size="xsmall" color="surface.text.gray.muted">
          {S.changedBy(status.switchChangedBy, status.switchChangedOn)}
        </Text>
      )}

      <Box display="flex" flexDirection="column" gap="spacing.3">
        <Text size="small" weight="semibold">
          {S.syncedRecords}
        </Text>
        <Box display="flex" gap="spacing.3" flexWrap="wrap">
          <KeyFigure label={S.customers} value={c.customers} />
          <KeyFigure label={S.partners} value={c.partners} />
          <KeyFigure label={S.prospects} value={c.prospects} />
          <KeyFigure label={S.contacts} value={c.contacts} />
        </Box>
        <Text size="small" weight="semibold">
          {S.matching}
        </Text>
        <Box display="flex" gap="spacing.3" flexWrap="wrap">
          <KeyFigure label={S.matched} value={c.matched} />
          <KeyFigure label={S.needsReview} value={c.candidates} />
          <KeyFigure label={S.unmatched} value={c.unmatched} />
        </Box>
      </Box>

      <Divider />
      <Box display="flex" flexDirection="column" gap="spacing.3">
        <Text size="small" weight="semibold">
          {S.excludeFromLeads}
        </Text>
        {status.canManage ? (
          <Box width={{ base: "100%", s: "380px" }}>
            <Dropdown selectionType="single">
              <SelectInput
                label={S.excludeLabel}
                value={status.policy}
                isDisabled={isPending}
                helpText={policyWords.hint}
                onChange={({ values }) => {
                  const p = suppressPolicySchema.safeParse(values[0]);
                  if (p.success && p.data !== status.policy) {
                    run(() => setCrmPolicyAction({ system: status.system, policy: p.data, hideByDefault: status.hideByDefault }));
                  }
                }}
              />
              <DropdownOverlay>
                <ActionList>
                  {SUPPRESS_POLICIES.map((p) => (
                    <ActionListItem key={p} title={SUPPRESS_POLICY_WORDS[p].label} value={p} description={SUPPRESS_POLICY_WORDS[p].hint} />
                  ))}
                </ActionList>
              </DropdownOverlay>
            </Dropdown>
          </Box>
        ) : (
          <Box display="flex" flexDirection="column" gap="spacing.1">
            <Text size="small">{policyWords.label}</Text>
            <Text size="xsmall" color="surface.text.gray.muted">
              {policyWords.hint}
            </Text>
          </Box>
        )}
        <Box display="flex" alignItems="flex-start" gap="spacing.3">
          <Switch
            accessibilityLabel={`${status.label}: ${S.hideFromLists}`}
            isChecked={status.hideByDefault}
            isDisabled={isPending || !status.canManage}
            onChange={({ isChecked }) => run(() => setCrmPolicyAction({ system: status.system, policy: status.policy, hideByDefault: isChecked }))}
          />
          <Box display="flex" flexDirection="column" gap="spacing.1">
            <Text size="small">{S.hideFromLists}</Text>
            <Text size="xsmall" color="surface.text.gray.muted">
              {S.hideFromListsHint(status.label)}
            </Text>
          </Box>
        </Box>
        <SetByLine who={status.policyChangedBy} when={status.policyChangedOn} size="xsmall" />
      </Box>
      {message && <Alert color={message.ok ? "positive" : "negative"} emphasis="subtle" isFullWidth isDismissible={false} description={message.message} />}
    </Box>
  );
}

/** Settings › Integrations › CRM: one card per CRM, then Recalculate warm introductions. */
export function CrmSyncSettingsView({ statuses }: { statuses: CrmSyncStatus[] }) {
  const { run, isPending, message } = useSettingsAction();
  return (
    <Box display="flex" flexDirection="column" gap="spacing.5">
      <Collapsible>
        <CollapsibleLink>{S.howItWorks}</CollapsibleLink>
        <CollapsibleBody>
          <Text size="small" color="surface.text.gray.muted">
            {S.howItWorksBody}
          </Text>
        </CollapsibleBody>
      </Collapsible>
      {statuses.map((s) => (
        <SystemBlock key={s.system} status={s} />
      ))}
      <Box display="flex" gap="spacing.3" flexWrap="wrap" alignItems="center">
        <Button icon={ACTION_ICONS.refresh} size="small" variant="tertiary" isLoading={isPending} onClick={() => run(recheckWarmPathsAction)}>
          {S.recalcWarmIntros}
        </Button>
        <Text size="xsmall" color="surface.text.gray.muted">
          {S.recalcWarmIntrosHint}
        </Text>
      </Box>
      {message && <Alert color={message.ok ? "positive" : "negative"} emphasis="subtle" isFullWidth isDismissible={false} description={message.message} />}
    </Box>
  );
}
