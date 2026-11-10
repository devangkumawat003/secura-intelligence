"use client";

import { useRouter } from "next/navigation";
import {
  Alert,
  Badge,
  Box,
  Button,
  CheckCircleIcon,
  Divider,
  EmptyState,
  Heading,
  Text,
} from "@razorpay/blade/components";
import { ACTION_ICONS } from "@/shared/ui/action-icons";
import { EmptyStateIcon } from "@/shared/ui/empty-state-icon";
import { AppLink } from "@/shared/ui/app-link";
import { SectionCard } from "@/shared/ui/section-card";
import { INBOX_WORDS, SUGGESTION_WORDS } from "@/shared/ui/words";
import type { ProcessingError } from "../server/inbox";
import type { ReviewQueueRow } from "./steps";

/** Inbox (P10c): accounts with AI suggestions pending review, then the machine work only a person can do. */
export function InboxHeader({ accounts, names, errors, aiPaused }: { accounts: number; names: number; errors: number; aiPaused: string | null }) {
  const router = useRouter();
  return (
    <Box display="flex" flexDirection="column" gap="spacing.4">
      <Box display="flex" justifyContent="space-between" alignItems="flex-start" gap="spacing.4" flexWrap="wrap">
        <Box>
          <Text size="xsmall" weight="semibold" color="surface.text.gray.muted" textTransform="uppercase">
            Today
          </Text>
          <Heading as="h1" size="large">
            {INBOX_WORDS.title}
          </Heading>
          <Box marginTop="spacing.2">
            <Text color="surface.text.gray.muted">
              {`${accounts} account${accounts === 1 ? "" : "s"} with suggestions pending review · ${names} name${names === 1 ? "" : "s"} in match review · ${errors} processing error${errors === 1 ? "" : "s"}`}
            </Text>
          </Box>
        </Box>
        <Box display="flex" gap="spacing.3" flexWrap="wrap">
          <Button variant="primary" size="small" icon={ACTION_ICONS.ai} onClick={() => router.push("/researcher")}>
            Ask the researcher
          </Button>
          <Button variant="secondary" size="small" icon={ACTION_ICONS.add} onClick={() => router.push("/todo#add")}>
            Add source
          </Button>
        </Box>
      </Box>
      {aiPaused && <Alert color="notice" emphasis="subtle" isFullWidth isDismissible={false} title="The AI is paused" description={aiPaused} />}
    </Box>
  );
}

export function PendingAccountsTable({ rows }: { rows: readonly ReviewQueueRow[] }) {
  const router = useRouter();
  if (rows.length === 0) {
    return <EmptyState asset={<EmptyStateIcon icon={CheckCircleIcon} />} title="Nothing pending review" description="When the AI reads a page about an account you hold, its suggestions wait here." />;
  }
  return (
    <Box display="flex" flexDirection="column">
      {rows.map((r, i) => (
        <Box key={r.accountId}>
          {i > 0 && <Divider />}
          <Box display="flex" alignItems="center" gap="spacing.4" flexWrap="wrap" paddingY="spacing.3">
            <Box flex="1" minWidth="min(240px, 100%)">
              <AppLink href={`/accounts/${r.accountId}`} size="medium">
                {r.name}
              </AppLink>
              <Text size="xsmall" color="surface.text.gray.muted">{r.country ?? ""}</Text>
            </Box>
            <Badge size="small" color="information">{`${r.openAnswers} ${r.openAnswers === 1 ? SUGGESTION_WORDS.one : SUGGESTION_WORDS.many}`}</Badge>
            {r.leadAnswers > 0 && <Badge size="small" color="positive">{`Qualification: ${INBOX_WORDS.qualification.would}`}</Badge>}
            {r.flaggedAnswers > 0 && <Badge size="small" color="notice">{`${r.flaggedAnswers} ${SUGGESTION_WORDS.verdict.wrong.toLowerCase()}`}</Badge>}
            <Button variant="secondary" size="small" icon={ACTION_ICONS.review} onClick={() => router.push(`/accounts/${r.accountId}/review`)} accessibilityLabel={`Review ${r.name}`}>
              {`Review (${r.openAnswers})`}
            </Button>
          </Box>
        </Box>
      ))}
    </Box>
  );
}

export function ProcessingErrorsStrip({ rows, total }: { rows: readonly ProcessingError[]; total: number }) {
  return (
    <SectionCard title={`${INBOX_WORDS.processingErrors} · ${total}`} about="Pages the AI could not read: a cookie wall, a page that needs JavaScript, a PDF. Open the page to paste its text, or try the address again.">
      {rows.length === 0 ? (
        <Text size="small" color="surface.text.gray.muted">No processing error.</Text>
      ) : (
        rows.map((r, i) => (
          <Box key={r.itemId}>
            {i > 0 && <Divider />}
            <Box display="flex" alignItems="center" gap="spacing.3" flexWrap="wrap" paddingY="spacing.2">
              <Box flex="1" minWidth="min(240px, 100%)">
                <AppLink href={`/pages/${r.itemId}`} size="small">{r.title}</AppLink>
                <Text size="xsmall" color="surface.text.gray.muted">{`${r.reason} · ${r.addedOn}`}</Text>
              </Box>
              <AppLink href={`/todo#add`} size="xsmall">Paste the text instead</AppLink>
            </Box>
          </Box>
        ))
      )}
    </SectionCard>
  );
}
