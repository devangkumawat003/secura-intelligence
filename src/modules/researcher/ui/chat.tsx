"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, lastAssistantMessageIsCompleteWithApprovalResponses, lastAssistantMessageIsCompleteWithToolCalls, type UIMessage } from "ai";
import { Banner, Button, Checkbox, kitStyles as k } from "@/shared/kit";
import { requestNavCountsRefresh } from "@/shared/ui/nav-refresh";
import { isApprovalTool, type RadarToolName, type SkillWriteToolName } from "../rules/approval-policy";
import { pageContext } from "../rules/page-context";
import { isWriteTool, WRITE_TOOL_TITLES, type WriteToolName, type WriteToolOutput } from "../rules/write-tools";
import { approveToolCallAction } from "../server/approve";
import { autoApproveStateAction, contextLabelAction, setAutoApproveAction } from "../server/ui-actions";
import { ApprovalCard } from "./approval-card";
import { Markdown } from "./markdown";
import { RunCard } from "./run-card";
import s from "./researcher.module.css";
import { StepsStrip, type ToolStep } from "./steps-strip";
import { ToolApprovalCard } from "./tool-approval-card";

/**
 * The Researcher chat (P10d, audit 1 Nov 2026), on the AI SDK's useChat:
 * streamed answers, one steps strip per stretch of tool calls, an approval
 * card for every change it proposes (and a run card for background runs), a
 * status line screen readers hear, a reader-friendly scroll, a labelled
 * multi-line composer, and the page the person is on shown as context.
 */
type AnyPart = UIMessage["parts"][number];
type ToolUIPart = { type: string; toolCallId: string; state: string; input?: unknown; output?: unknown; errorText?: string; approval?: { id: string; approved?: boolean; isAutomatic?: boolean } };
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
      if (p && isToolPart(p) && p.state === "approval-requested") return p.toolCallId;
    }
  }
  return null;
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <Button
      variant="text"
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
  className,
  onTurnEnd,
  autoFocus = false,
  wide = false,
  compact = false,
  onStateChange,
  composerRef,
}: {
  threadId: string;
  initialMessages: UIMessage[];
  /** CSS height of the chat (e.g. "100%"); or size it with `className`. */
  height?: string;
  className?: string;
  onTurnEnd?: () => void;
  autoFocus?: boolean;
  /** Full page: keep lines readable (760 px column). */
  wide?: boolean;
  /** Side panel: short suggestions. */
  compact?: boolean;
  /** Tells the side panel whether a turn runs or a change waits (its button shows it while closed). */
  onStateChange?: (s: { busy: boolean; waiting: boolean; title: string | null }) => void;
  /** Lets the panel put the first focus in the message box. */
  composerRef?: { current: HTMLTextAreaElement | null };
}) {
  const pathname = usePathname() ?? "/";
  const router = useRouter();
  const [draft, setDraft] = useState("");
  const [atBottom, setAtBottom] = useState(true);
  const [announce, setAnnounce] = useState("");
  const [contextLabel, setContextLabel] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const atBottomRef = useRef(true);
  const ownInputRef = useRef<HTMLTextAreaElement | null>(null);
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
  const { messages, sendMessage, status, stop, addToolOutput, addToolApprovalResponse, error, clearError, regenerate } = useChat({
    id: threadId,
    messages: initialMessages,
    transport,
    // Continue after a decided approval card (record change) or a decided radar / skill approval.
    sendAutomaticallyWhen: (o) => lastAssistantMessageIsCompleteWithToolCalls(o) || lastAssistantMessageIsCompleteWithApprovalResponses(o),
    onFinish: ({ message }) => {
      const waiting = message.parts.find((p) => isToolPart(p) && isWriteTool(toolName(p)) && p.state === "input-available");
      setAnnounce(waiting && isToolPart(waiting) ? `Waiting for your approval: ${WRITE_TOOL_TITLES[toolName(waiting) as WriteToolName]}.` : `Answer ready. ${textOf(message).slice(0, 200)}`);
      onTurnEnd?.();
    },
  });
  const busy = status === "submitted" || status === "streaming";
  const [autoRadar, setAutoRadar] = useState(false);
  const [autoNote, setAutoNote] = useState<string | null>(null);
  useEffect(() => {
    let live = true;
    void autoApproveStateAction(threadId)
      .then((on) => {
        if (live) setAutoRadar(on);
      })
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, [threadId]);
  const toggleAutoRadar = async (on: boolean) => {
    setAutoRadar(on);
    const r = await setAutoApproveAction(threadId, on);
    setAutoNote(r.message);
    if (!r.ok) setAutoRadar(!on);
  };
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
      // A radar search or skill save the person decides on (not shown as a card when auto-approved).
      if (isApprovalTool(name) && p.approval && !p.approval.isAutomatic && ["approval-requested", "approval-responded", "output-denied"].includes(p.state)) {
        flush();
        const approvalId = p.approval.id;
        out.push(
          <ToolApprovalCard
            key={p.toolCallId}
            tool={name as RadarToolName | SkillWriteToolName}
            input={p.input}
            state={p.state}
            approved={p.approval.approved ?? null}
            isNewest={p.toolCallId === waitingId}
            waitReason={busy ? "Finishing the answer…" : null}
            onDecide={(approve) => {
              void addToolApprovalResponse({ id: approvalId, approved: approve, ...(approve ? {} : { reason: "The person declined." }) });
              inputRef.current?.focus();
            }}
          />,
        );
        return;
      }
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

  const column = `${s.thread} ${wide ? s.wide : ""}`;
  return (
    <div className={`${s.chat} ${className ?? ""}`} style={height ? { height } : undefined}>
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
        className={s.log}
      >
        <div className={column}>
          {messages.length === 0 ? (
            <div className={k.stack} style={{ gap: "var(--s3)", paddingTop: "var(--s2)" }}>
              <h2 className={k.section}>Ask the Researcher</h2>
              <p className={k.muted}>
                It answers from everything we hold, in any language, and can search the radar&apos;s sources for new pages when you approve. Adding accounts, approving suggestions or starting runs always waits for your approval.
              </p>
              <div className={s.chips}>
                {suggestions(pathname, compact).map((q) => (
                  <Button key={q} onClick={() => send(q)}>
                    {q}
                  </Button>
                ))}
              </div>
              <span className={k.small}>Enter sends, Shift+Enter starts a new line. Press ⌘J (Ctrl+J) on any page to open the Researcher next to it.</span>
            </div>
          ) : null}
          {messages.map((m) => {
            const meta = m.metadata as Meta;
            if (m.role === "user") {
              return (
                <div key={m.id} className={s.userMsg}>
                  {textOf(m)}
                </div>
              );
            }
            const finished = !(busy && m.id === lastAssistantId);
            const text = textOf(m);
            return (
              <div key={m.id} className={s.assistantMsg}>
                <div className={s.who}>
                  <span className={k.ai} aria-hidden="true">
                    AI
                  </span>
                  <b>Researcher</b>
                  {timeOf(meta?.createdAt) ? <span className={k.muted}>{timeOf(meta?.createdAt)}</span> : null}
                </div>
                {renderAssistant(m)}
                {finished && text ? (
                  <div className={k.row} style={{ gap: "var(--s2)" }}>
                    <CopyButton text={text} />
                    {m.id === lastAssistantId && status === "ready" ? (
                      <Button variant="text" onClick={() => void regenerate()}>
                        Regenerate
                      </Button>
                    ) : null}
                  </div>
                ) : null}
              </div>
            );
          })}
          {error ? (
            <div role="alert">
              <Banner title="The Researcher could not answer">
                <span>{error.message.replace(/^\{"error":"|"\}$/g, "") || "Try again."} </span>
                <Button variant="text" onClick={() => void regenerate()}>
                  Try again
                </Button>
              </Banner>
            </div>
          ) : null}
        </div>
      </div>

      <div className={`${s.composer} ${wide ? s.wide : ""}`}>
        <div className={s.metaRow}>
          <span className={k.small} style={{ minWidth: 0 }}>
            {!pathname.startsWith("/researcher") ? `Looking at: ${contextLabel ?? pageContext(pathname).screen}` : null}
          </span>
          <div className={k.row} style={{ gap: "var(--s3)" }}>
            <Checkbox
              label="Auto-approve radar searches"
              checked={autoRadar}
              disabled={messages.length === 0}
              title="Radar searches in this conversation run without asking. Record changes always ask."
              onChange={(e) => void toggleAutoRadar(e.currentTarget.checked)}
            />
            {statusLine ? <span className={k.small}>{statusLine}</span> : null}
            {!atBottom && messages.length > 0 ? (
              <Button
                variant="text"
                onClick={() => {
                  const el = scrollRef.current;
                  if (el) el.scrollTop = el.scrollHeight;
                  atBottomRef.current = true;
                  setAtBottom(true);
                }}
              >
                Latest
              </Button>
            ) : null}
          </div>
        </div>
        <div role="status" aria-live="polite" className={k.visuallyHidden}>
          {busy ? statusLine : announce}
        </div>
        <div className={s.composerRow}>
          <label className={k.field} style={{ flex: 1, minWidth: 0 }}>
            <span className={k.small}>Ask the Researcher</span>
            <textarea
              ref={inputRef}
              className={k.control}
              placeholder="An account, a region, a page…"
              value={draft}
              rows={2}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                  event.preventDefault();
                  send(draft);
                }
              }}
            />
          </label>
          {busy ? (
            <Button onClick={() => void stop()}>Stop</Button>
          ) : (
            <Button variant="primary" disabled={!draft.trim()} onClick={() => send(draft)}>
              Send
            </Button>
          )}
        </div>
        {autoNote ? <span className={k.small}>{autoNote}</span> : null}
        {cost > 0 ? <span className={k.small}>{`This conversation so far: ${cost.toFixed(2)} USD`}</span> : null}
      </div>
    </div>
  );
}
