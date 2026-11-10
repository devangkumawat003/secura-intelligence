"use client";

import { useRouter } from "next/navigation";
import { Badge, Box, Button, Divider, Text } from "@razorpay/blade/components";
import { ACTION_ICONS } from "@/shared/ui/action-icons";
import { AppLink } from "@/shared/ui/app-link";
import { PRIORITY_WORDS as W } from "@/shared/ui/words";
import type { PriorityAccountsView, SignalLine, StaleRecordRow } from "../server/queries";

const LEVEL_COLOR = { high: "negative", medium: "notice", low: "neutral" } as const;

function Signal({ s }: { s: SignalLine }) {
  const line = `${s.text}${s.when ? ` · ${s.when}` : ""}`;
  return (
    <Box display="flex" alignItems="center" gap="spacing.2" flexWrap="wrap" minWidth="0px">
      <Badge size="small" color={s.proof ? "positive" : s.origin === "ai_suggestion" ? "notice" : "neutral"}>
        {(W.origin as Record<string, string>)[s.origin] ?? s.label}
      </Badge>
      {s.href ? (
        <AppLink href={s.href} size="xsmall">
          {line}
        </AppLink>
      ) : (
        <Text size="xsmall" color="surface.text.gray.muted">
          {line}
        </Text>
      )}
    </Box>
  );
}

/** Inbox › Priority accounts (owner decision 14): one row per account, one suggested next step. */
export function PriorityAccountsList({ view }: { view: PriorityAccountsView }) {
  const router = useRouter();
  if (view.rows.length === 0) {
    return (
      <Text size="small" color="surface.text.gray.muted">
        {W.empty}
      </Text>
    );
  }
  return (
    <Box display="flex" flexDirection="column">
      {view.rows.map((r, i) => (
        <Box key={r.accountId}>
          {i > 0 && <Divider />}
          <Box display="flex" gap="spacing.4" flexWrap="wrap" paddingY="spacing.3" alignItems="flex-start">
            <Box flex="1" minWidth="min(260px, 100%)" display="flex" flexDirection="column" gap="spacing.2">
              <Box display="flex" alignItems="center" gap="spacing.3" flexWrap="wrap">
                <AppLink href={`/accounts/${r.accountId}`} size="medium">
                  {r.name}
                </AppLink>
                <Badge size="small" color={LEVEL_COLOR[r.priority]}>{`${W.columns.priority}: ${W.levels[r.priority]}`}</Badge>
                {r.tier && <Badge size="small" color="neutral">{`Tier ${r.tier}`}</Badge>}
                <Badge size="small" color={r.qualified ? "positive" : r.missing.length === 0 ? "positive" : "neutral"}>
                  {r.qualified ? W.qualified : `${W.columns.qualification}: ${W.qualification(r.missing.length)}`}
                </Badge>
              </Box>
              {r.signals.length === 0 ? (
                <Text size="xsmall" color="surface.text.gray.muted">
                  {W.noSignals}
                </Text>
              ) : (
                r.signals.map((s, j) => <Signal key={j} s={s} />)
              )}
            </Box>
            {r.next && (
              <Button variant="secondary" size="small" icon={ACTION_ICONS.review} onClick={() => r.next && router.push(r.next.href)} accessibilityLabel={`${r.next.label}: ${r.name}`}>
                {r.next.label}
              </Button>
            )}
          </Box>
        </Box>
      ))}
      {view.lowHidden > 0 && (
        <Box paddingTop="spacing.3">
          <Text size="xsmall" color="surface.text.gray.muted">
            {W.lowHidden(view.lowHidden)}
          </Text>
        </Box>
      )}
    </Box>
  );
}

/** Account page › Buying signals. */
export function BuyingSignalsList({ signals }: { signals: SignalLine[] }) {
  if (signals.length === 0) {
    return (
      <Text size="small" color="surface.text.gray.muted">
        {W.noSignals}
      </Text>
    );
  }
  return (
    <Box display="flex" flexDirection="column" gap="spacing.3">
      {signals.map((s, i) => (
        <Signal key={i} s={s} />
      ))}
    </Box>
  );
}

/** Inbox › Stale records. */
export function StaleRecordsList({ rows, total }: { rows: StaleRecordRow[]; total: number }) {
  if (rows.length === 0) {
    return (
      <Text size="small" color="surface.text.gray.muted">
        {W.staleNone}
      </Text>
    );
  }
  return (
    <Box display="flex" flexDirection="column">
      {rows.map((r, i) => (
        <Box key={`${r.href}-${i}`}>
          {i > 0 && <Divider />}
          <Box display="flex" alignItems="center" gap="spacing.3" flexWrap="wrap" paddingY="spacing.2">
            <Box flex="1" minWidth="min(240px, 100%)">
              <AppLink href={r.href} size="small">
                {r.label}
              </AppLink>
              <Text size="xsmall" color="surface.text.gray.muted">
                {r.accountName}
              </Text>
            </Box>
          </Box>
        </Box>
      ))}
      {total > rows.length && (
        <Box paddingTop="spacing.2">
          <Text size="xsmall" color="surface.text.gray.muted">{`${total - rows.length} more`}</Text>
        </Box>
      )}
    </Box>
  );
}
