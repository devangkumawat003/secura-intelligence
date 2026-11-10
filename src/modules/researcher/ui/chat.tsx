"use client";

import { useEffect, useMemo, useRef, useState, type ComponentRef, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, lastAssistantMessageIsCompleteWithToolCalls, type UIMessage } from "ai";
import {
  Alert,
  ArrowDownIcon,
  Box,
  Button,
  CopyIcon,
  EyeIcon,
  RefreshIcon,
  SendIcon,
  SparklesIcon,
  StopCircleIcon,
  Text,
  TextArea,
  VisuallyHidden,
  type BoxProps,
} from "@razorpay/blade/components";
import { requestNavCountsRefresh } from "@/shared/ui/nav-refresh";
import { pageContext } from "../rules/page-context";
import { isWriteTool, WRITE_TOOL_TITLES, type WriteToolName, type WriteToolOutput } from "../rules/write-tools";
import { approveToolCallAction } from "../server/approve";
import { contextLabelAction } from "../server/ui-actions";
import { ApprovalCard } from "./approval-card";
import { Markdown } from "./markdown";
import { RunCard } from "./run-card";
import { StepsStrip, type ToolStep } from "./steps-strip";

/**
 * The Researcher chat (P10d, audit 1 Nov 2026), on the AI SDK's useChat:
 * streamed answers, one steps strip per stretch of tool calls, an approval
 * card for every change it proposes (and a run card for background runs), a
 * status line screen readers hear, a reader-friendly scroll, a labelled
 * multi-line composer, and the page the person is on shown as context.
 */
type AnyPart = UIMessage["parts"][number];
type ToolUIPart = { type: string; toolCallId: string; state: string; input?: unknown; output?: unknown; errorText?: string };
type Meta = { createdAt?: number; costUsd?: number } | undefined;

const isToolPart = (p: AnyPart): p is AnyPart & ToolUIPart => p.type.startsWith("tool-") && "toolCallId" in p;
const toolName = (p: ToolUIPart) => p.type.slice("tool-".length);
const textOf = (m: UIMessage) =>
  m.parts
    .map((p) => (p.type === "text" ? p.text : ""))
    .join("\n\n")
    .trim();
const timeOf = (ms: number | undefined) => (ms ? new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit" }).format(new Date(ms)) : null);

function suggestions(pathname: string, compact: boolean): string[] {
  const ctx = pageContext(pathname);
  // The side panel is narrow: short questions that fit one line (audit S9).
  if (compact) {
    if (ctx.accountId) return ["What do we know here?", "Review its suggestions", "What's missing for a lead?", "Find dock evidence"];
    if (ctx.itemId) return ["Summarise in English", "Which agencies are here?", "Read it with AI again"];
    return ["What's in my Inbox?", "Find agencies in Norway", "Who is closest to a lead?", "Plan the Nordics"];
  }
  if (ctx.accountId) return ["What do we know about this account?", "Go through its pending AI suggestions with me", "What is missing for it to be a lead?", "Research this account for dock evidence"];
  if (ctx.itemId) return ["What does this page say, in English?", "Which agencies and facts are on this page?", "Read this page with AI again"];
  return ["What is waiting in my Inbox?", "Find public-safety agencies with drone programmes in Norway", "Which accounts are closest to being a lead?", "Plan a discovery for the Nordics"];
}

/** The newest proposal still waiting for a decision (its card carries the primary button). */
function newestWaiting(messages: UIMessage[]): string | null {
  for (let i = messages.length - 1; i >= 0; i--) {
    const parts = messages[i]?.parts ?? [];
    for (let j = parts.length - 1; j >= 0; j--) {
      const p = parts[j];
      if (p && isToolPart(p) && isWriteTool(toolName(p)) && p.state === "input-available") return p.toolCallId;
    }
  }
  return null;
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <Button
      size="small"
      variant="tertiary"
      icon={CopyIcon}
      onClick={() => {
        void navigator.clipboard?.writeText(text).then(() => {
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        });
      }}
    >
      {copied ? "Copied" : "Copy"}
    </Button>
  );
}

export function ResearcherChat({
  threadId,
  initialMessages,
  height,
  onTurnEnd,
  autoFocus = false,
  wide = false,
  compact = false,
  onStateChange,
  composerRef,
}: {
  threadId: string;
  initialMessages: UIMessage[];
  height: BoxProps["height"];
  onTurnEnd?: () => void;
  autoFocus?: boolean;
  /** Full page: keep lines readable (760 px column). */
  wide?: boolean;
  /** Side panel: short suggestions. */
  compact?: boolean;
  /** Tells the side panel whether a turn runs or a change waits (its button shows it while closed). */
  onStateChange?: (s: { busy: boolean; waiting: boolean; title: string | null }) => void;
  /** Lets the panel put the first focus in the message box. */
  composerRef?: { current: ComponentRef<typeof TextArea> | null };
}) {
  const pathname = usePathname() ?? "/";
  const router = useRouter();
  const [draft, setDraft] = useState("");
  const [atBottom, setAtBottom] = useState(true);
  const [announce, setAnnounce] = useState("");
  const [contextLabel, setContextLabel] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const atBottomRef = useRef(true);
  const ownInputRef = useRef<ComponentRef<typeof TextArea> | null>(null);
  const inputRef = composerRef ?? ownInputRef;

  const transport = useMemo(
    () =>
      new DefaultChatTransport<UIMessage>({
        api: "/api/researcher",
        // The page the person is on when they send (read at send time, so the panel follows navigation).
        body: () => ({ route: window.location.pathname }),
      }),
    [],
  );
  const { messages, sendMessage, status, stop, addToolOutput, error, clearError, regenerate } = useChat({
    id: threadId,
    messages: initialMessages,
    transport,
    sendAutomaticallyWhen: lastAssistantMessageIsCompleteWithToolCalls,
    onFinish: ({ message }) => {
      const waiting = message.parts.find((p) => isToolPart(p) && isWriteTool(toolName(p)) && p.state === "input-available");
      setAnnounce(waiting && isToolPart(waiting) ? `Waiting for your approval: ${WRITE_TOOL_TITLES[toolName(waiting) as WriteToolName]}.` : `Answer ready. ${textOf(message).slice(0, 200)}`);
      onTurnEnd?.();
    },
  });
  const busy = status === "submitted" || status === "streaming";
  const waitingId = newestWaiting(messages);
  const firstQuestion = messages.find((m) => m.role === "user");
  const title = firstQuestion ? textOf(firstQuestion).slice(0, 120) : null;

  useEffect(() => {
    onStateChange?.({ busy, waiting: waitingId !== null, title });
  }, [busy, waitingId, title, onStateChange]);

  // What the person is looking at, by name (the account or page), for the context line.
  useEffect(() => {
    let live = true;
    void contextLabelAction(pathname)
      .then((label) => {
        if (live) setContextLabel(label);
      })
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, [pathname]);

  // Follow the answer only while the reader is at the bottom (audit U1).
  useEffect(() => {
    const el = scrollRef.current;
    if (el && atBottomRef.current) el.scrollTop = el.scrollHeight;
  }, [messages, status]);

  useEffect(() => {
    if (autoFocus) inputRef.current?.focus();
  }, [autoFocus, inputRef]);

  const send = (text: string) => {
    const t = text.trim();
    if (!t || busy) return;
    clearError();
    atBottomRef.current = true;
    setAtBottom(true);
    void sendMessage({ text: t });
    setDraft("");
  };

  const decide = async (tool: WriteToolName, part: ToolUIPart, approve: boolean) => {
    const output: WriteToolOutput = approve ? await approveToolCallAction({ tool, input: part.input }) : { approved: false, message: "The person declined this change." };
    await addToolOutput({ tool, toolCallId: part.toolCallId, output } as Parameters<typeof addToolOutput>[0]);
    if (output.approved && output.ok) {
      requestNavCountsRefresh();
      router.refresh();
    }
    inputRef.current?.focus();
  };

  const cost = messages.reduce((sum, m) => sum + ((m.metadata as Meta)?.costUsd ?? 0), 0);
  const lastAssistantId = [...messages].reverse().find((m) => m.role === "assistant")?.id;
  const statusLine = status === "submitted" ? "Thinking…" : status === "streaming" ? "Working…" : waitingId ? "Waiting for your approval" : "";

  /** One assistant message: text, steps strips (consecutive tool calls), approval and run cards. */
  const renderAssistant = (m: UIMessage) => {
    const out: ReactNode[] = [];
    let steps: ToolStep[] = [];
    const flush = () => {
      if (steps.length) out.push(<StepsStrip key={`s-${steps[0]?.id}`} steps={steps} />);
      steps = [];
    };
    m.parts.forEach((p, i) => {
      if (p.type === "text") {
        if (!p.text.trim()) return;
        flush();
        out.push(<Markdown key={`t-${i}`} text={p.text} />);
        return;
      }
      if (!isToolPart(p)) return;
      const name = toolName(p);
      if (!isWriteTool(name)) {
        steps.push({ id: p.toolCallId, tool: name, state: p.state, input: p.input, output: p.output, errorText: p.errorText });
        return;
      }
      flush();
      if (p.state === "input-streaming") {
        out.push(<StepsStrip key={p.toolCallId} steps={[{ id: p.toolCallId, tool: name, state: p.state, input: p.input }]} />);
        return;
      }
      const done = p.state === "output-available" ? (p.output as WriteToolOutput) : null;
      out.push(
        <ApprovalCard
          key={p.toolCallId}
          tool={name}
          input={p.input}
          output={done}
          isNewest={p.toolCallId === waitingId}
          waitReason={busy ? "Finishing the answer…" : null}
          onDecide={(approve) => decide(name, p, approve)}
        />,
      );
      if (done && done.approved && done.run) out.push(<RunCard key={`r-${p.toolCallId}`} run={done.run} />);
    });
    flush();
    return out;
  };

  return (
    <Box display="flex" flexDirection="column" height={height} minHeight="0px">
      <div
        ref={scrollRef}
        role="log"
        aria-label="Conversation with the Researcher"
        aria-live="off"
        onScroll={(e) => {
          const el = e.currentTarget;
          const bottom = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
          atBottomRef.current = bottom;
          if (bottom !== atBottom) setAtBottom(bottom);
        }}
        style={{ flex: "1 1 auto", overflowY: "auto", minHeight: 0 }}
      >
        <Box display="flex" flexDirection="column" gap="spacing.6" paddingY="spacing.4" paddingRight="spacing.2" maxWidth={wide ? "760px" : "100%"} marginX="auto" width="100%">
          {messages.length === 0 && (
            <Box display="flex" flexDirection="column" gap="spacing.4" paddingY="spacing.4">
              <Box display="flex" alignItems="center" gap="spacing.3">
                <SparklesIcon size="large" color="surface.icon.primary.normal" />
                <Text size="large" weight="semibold">
                  Ask the Researcher
                </Text>
              </Box>
              <Text size="medium" color="surface.text.gray.subtle">
                It searches the web in the agency&apos;s language, opens and saves pages, reads them and answers from your data. Adding accounts, approving suggestions or starting runs always waits for your approval.
              </Text>
              <Box display="flex" flexWrap="wrap" gap="spacing.3">
                {suggestions(pathname, compact).map((s) => (
                  <Button key={s} size="small" variant="secondary" onClick={() => send(s)}>
                    {s}
                  </Button>
                ))}
              </Box>
              <Text size="small" color="surface.text.gray.muted">
                Enter sends, Shift+Enter starts a new line. Press ⌘J (Ctrl+J) on any page to open the Researcher next to it.
              </Text>
            </Box>
          )}
          {messages.map((m) => {
            const meta = m.metadata as Meta;
            if (m.role === "user") {
              return (
                <Box key={m.id} alignSelf="flex-end" maxWidth="85%" paddingX="spacing.5" paddingY="spacing.3" borderRadius="large" backgroundColor="surface.background.gray.moderate">
                  <Text size="medium">
                    <span style={{ whiteSpace: "pre-wrap" }}>{textOf(m)}</span>
                  </Text>
                </Box>
              );
            }
            const finished = !(busy && m.id === lastAssistantId);
            const text = textOf(m);
            return (
              <Box key={m.id} display="flex" flexDirection="column" gap="spacing.3" minWidth="0px">
                <Box display="flex" alignItems="center" gap="spacing.2">
                  <SparklesIcon size="small" color="surface.icon.primary.normal" />
                  <Text size="small" weight="semibold">
                    Researcher
                  </Text>
                  {timeOf(meta?.createdAt) && (
                    <Text size="small" color="surface.text.gray.muted">
                      {timeOf(meta?.createdAt)}
                    </Text>
                  )}
                </Box>
                {renderAssistant(m)}
                {finished && text && (
                  <Box display="flex" gap="spacing.2">
                    <CopyButton text={text} />
                    {m.id === lastAssistantId && status === "ready" && (
                      <Button size="small" variant="tertiary" icon={RefreshIcon} onClick={() => void regenerate()}>
                        Regenerate
                      </Button>
                    )}
                  </Box>
                )}
              </Box>
            );
          })}
          {error && (
            <Alert
              color="negative"
              emphasis="subtle"
              isFullWidth
              isDismissible={false}
              title="The Researcher could not answer"
              description={error.message.replace(/^\{"error":"|"\}$/g, "") || "Try again."}
              actions={{ primary: { text: "Try again", onClick: () => void regenerate() } }}
            />
          )}
        </Box>
      </div>

      <Box display="flex" flexDirection="column" gap="spacing.3" paddingTop="spacing.3" borderTopWidth="thin" borderTopColor="surface.border.gray.muted" maxWidth={wide ? "760px" : "100%"} marginX="auto" width="100%">
        <Box display="flex" alignItems="center" justifyContent="space-between" gap="spacing.3" flexWrap="wrap" minHeight="24px">
          <Box display="flex" alignItems="center" gap="spacing.2" minWidth="0px">
            {!pathname.startsWith("/researcher") && (
              <>
                <EyeIcon size="small" color="surface.icon.gray.muted" />
                <Text size="small" color="surface.text.gray.muted">
                  {`Looking at: ${contextLabel ?? pageContext(pathname).screen}`}
                </Text>
              </>
            )}
          </Box>
          <Box display="flex" alignItems="center" gap="spacing.3">
            {statusLine && (
              <Text size="small" color="surface.text.gray.subtle">
                {statusLine}
              </Text>
            )}
            {!atBottom && messages.length > 0 && (
              <Button
                size="small"
                variant="tertiary"
                icon={ArrowDownIcon}
                onClick={() => {
                  const el = scrollRef.current;
                  if (el) el.scrollTop = el.scrollHeight;
                  atBottomRef.current = true;
                  setAtBottom(true);
                }}
              >
                Latest
              </Button>
            )}
          </Box>
        </Box>
        <div role="status" aria-live="polite">
          <VisuallyHidden>{busy ? statusLine : announce}</VisuallyHidden>
        </div>
        <Box display="flex" gap="spacing.3" alignItems="flex-end">
          <Box flex="1" minWidth="0px">
            <TextArea
              ref={inputRef}
              label="Ask the Researcher"
              placeholder="An account, a region, a page…"
              value={draft}
              numberOfLines={2}
              onChange={({ value }) => setDraft(value ?? "")}
              onKeyDown={({ event }) => {
                if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                  event.preventDefault();
                  send(draft);
                }
              }}
            />
          </Box>
          {busy ? (
            <Button variant="secondary" icon={StopCircleIcon} onClick={() => void stop()}>
              Stop
            </Button>
          ) : (
            <Button variant="primary" icon={SendIcon} isDisabled={!draft.trim()} onClick={() => send(draft)}>
              Send
            </Button>
          )}
        </Box>
        {cost > 0 && (
          <Text size="small" color="surface.text.gray.muted">
            {`This conversation so far: ${cost.toFixed(2)} USD`}
          </Text>
        )}
      </Box>
    </Box>
  );
}
