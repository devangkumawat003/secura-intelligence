"use client";

import type { UIMessage } from "ai";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ActionList, ActionListItem, Box, Button, Dropdown, DropdownOverlay, Heading, PlusIcon, SelectInput, Text } from "@razorpay/blade/components";
import type { ThreadRow } from "../server/threads";
import { ResearcherChat } from "./chat";

/**
 * `/researcher`: the conversations beside the open one (wide screens), or a
 * conversation picker above it (narrow screens), so the chat always gets the
 * height and the composer stays on screen (audit R1, R2, C8).
 */
const short = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);
/** Header bar (56) + page padding (2 × 28) + this page's heading row (~88): the chat takes the rest. */
const CHAT_HEIGHT = { base: "calc(100dvh - 290px)", l: "calc(100dvh - 200px)" } as const;
/** In the viewer's own time zone, like the times in the chat. */
const when = (iso: string) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(new Date(iso));

export function ResearcherPageView({ threads, threadId, initialMessages }: { threads: ThreadRow[]; threadId: string; initialMessages: UIMessage[] }) {
  const router = useRouter();
  const meta = (t: ThreadRow) => [when(t.lastMessageAt), `${t.toolCalls} step${t.toolCalls === 1 ? "" : "s"}`, t.costUsd > 0 ? `${t.costUsd.toFixed(2)} USD` : null].filter(Boolean).join(" · ");
  return (
    <Box display="flex" flexDirection="column" gap="spacing.5">
      <Box display="flex" justifyContent="space-between" alignItems="flex-end" gap="spacing.4" flexWrap="wrap">
        <Box flex="1" minWidth="160px">
          <Text size="small" weight="semibold" color="surface.text.gray.muted" textTransform="uppercase">
            Today
          </Text>
          <Heading as="h1" size="large">
            Researcher
          </Heading>
        </Box>
        <Box display="flex" gap="spacing.3" alignItems="flex-end" flexWrap="wrap">
          {threads.length > 0 && (
            <Box display={{ base: "block", l: "none" }} width={{ base: "100%", m: "260px" }}>
              <Dropdown selectionType="single">
                <SelectInput
                  label="Conversation"
                  placeholder="Earlier conversations"
                  value={threads.some((t) => t.id === threadId) ? threadId : undefined}
                  onChange={({ values }) => {
                    const id = values[0];
                    if (id && id !== threadId) router.push(`/researcher?c=${id}`);
                  }}
                />
                <DropdownOverlay>
                  <ActionList>
                    {threads.map((t) => (
                      <ActionListItem key={t.id} value={t.id} title={short(t.title, 60)} description={meta(t)} />
                    ))}
                  </ActionList>
                </DropdownOverlay>
              </Dropdown>
            </Box>
          )}
          <Button size="medium" variant="secondary" icon={PlusIcon} onClick={() => router.push("/researcher")}>
            New conversation
          </Button>
        </Box>
      </Box>
      <Box display="flex" gap="spacing.6" alignItems="stretch" minWidth="0px">
        <Box as="nav" display={{ base: "none", l: "flex" }} width="280px" flexShrink={0} flexDirection="column" gap="spacing.1" height={CHAT_HEIGHT} overflowY="auto">
          <Box paddingX="spacing.3" paddingBottom="spacing.2">
            <Text size="small" weight="semibold" color="surface.text.gray.subtle">
              Conversations
            </Text>
          </Box>
          {threads.length === 0 && (
            <Box paddingX="spacing.3">
              <Text size="small" color="surface.text.gray.muted">
                Your conversations will be listed here.
              </Text>
            </Box>
          )}
          {threads.map((t) => {
            const current = t.id === threadId;
            return (
              <Box
                key={t.id}
                display="flex"
                flexDirection="column"
                gap="spacing.1"
                paddingX="spacing.3"
                paddingY="spacing.3"
                borderRadius="medium"
                backgroundColor={current ? "surface.background.gray.moderate" : "transparent"}
                minWidth="0px"
              >
                {current ? (
                  <Text size="small" weight="semibold">
                    {short(t.title, 80)}
                  </Text>
                ) : (
                  // A plain left-aligned row link (Blade's Link centres wrapped text).
                  <Link href={`/researcher?c=${t.id}`} style={{ textDecoration: "none" }} aria-label={`Open the conversation: ${t.title}`}>
                    <Text size="small" weight="medium" color="interactive.text.primary.normal">
                      {short(t.title, 80)}
                    </Text>
                  </Link>
                )}
                <Text size="small" color="surface.text.gray.muted">
                  {current ? `Open · ${meta(t)}` : meta(t)}
                </Text>
              </Box>
            );
          })}
        </Box>
        <Box flex="1" minWidth="0px">
          <ResearcherChat
            key={threadId}
            threadId={threadId}
            initialMessages={initialMessages}
            height={CHAT_HEIGHT}
            wide
            autoFocus
            // Keep the conversation in the address after a turn, so the list refreshes without losing it.
            onTurnEnd={() => router.replace(`/researcher?c=${threadId}`, { scroll: false })}
          />
        </Box>
      </Box>
    </Box>
  );
}
