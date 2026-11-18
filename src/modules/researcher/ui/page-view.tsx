"use client";

import type { UIMessage } from "ai";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button, PageHeader, kitStyles as k } from "@/shared/kit";
import type { ThreadRow } from "../server/threads";
import { ResearcherChat } from "./chat";
import s from "./researcher.module.css";

/**
 * `/researcher`: the conversations beside the open one (wide screens), or a
 * conversation picker above it (narrow screens), so the chat always gets the
 * height and the composer stays on screen (audit R1, R2, C8).
 */
const short = (t: string, n: number) => (t.length > n ? `${t.slice(0, n - 1)}…` : t);
/** In the viewer's own time zone, like the times in the chat. */
const when = (iso: string) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(new Date(iso));

export function ResearcherPageView({ threads, threadId, initialMessages }: { threads: ThreadRow[]; threadId: string; initialMessages: UIMessage[] }) {
  const router = useRouter();
  const meta = (t: ThreadRow) => [when(t.lastMessageAt), `${t.toolCalls} step${t.toolCalls === 1 ? "" : "s"}`, t.costUsd > 0 ? `${t.costUsd.toFixed(2)} USD` : null].filter(Boolean).join(" · ");
  return (
    <div className={k.stack} style={{ gap: "var(--s4)" }}>
      <PageHeader
        title="Researcher"
        actions={
          <>
            {threads.length > 0 ? (
              <label className={`${k.field} ${s.picker}`}>
                <span className={k.small}>Conversation</span>
                <select
                  className={k.control}
                  value={threads.some((t) => t.id === threadId) ? threadId : ""}
                  onChange={(e) => {
                    const id = e.target.value;
                    if (id && id !== threadId) router.push(`/researcher?c=${id}`);
                  }}
                >
                  <option value="">Earlier conversations</option>
                  {threads.map((t) => (
                    <option key={t.id} value={t.id}>
                      {`${short(t.title, 60)} · ${meta(t)}`}
                    </option>
                  ))}
                </select>
              </label>
            ) : null}
            <Button onClick={() => router.push("/researcher")}>New conversation</Button>
          </>
        }
      />
      <div className={s.pageLayout}>
        <nav className={s.threads} aria-label="Conversations">
          <b className={k.small} style={{ padding: "0 var(--s3) var(--s2)" }}>
            Conversations
          </b>
          {threads.length === 0 ? <span className={k.small} style={{ padding: "0 var(--s3)" }}>Your conversations will be listed here.</span> : null}
          {threads.map((t) => {
            const current = t.id === threadId;
            return (
              <div key={t.id} className={s.threadRow} aria-current={current ? "true" : undefined}>
                {current ? (
                  <b>{short(t.title, 80)}</b>
                ) : (
                  <Link href={`/researcher?c=${t.id}`} aria-label={`Open the conversation: ${t.title}`}>
                    {short(t.title, 80)}
                  </Link>
                )}
                <span className={k.small}>{current ? `Open · ${meta(t)}` : meta(t)}</span>
              </div>
            );
          })}
        </nav>
        <div style={{ flex: 1, minWidth: 0 }}>
          <ResearcherChat
            key={threadId}
            threadId={threadId}
            initialMessages={initialMessages}
            className={s.pageChat}
            wide
            autoFocus
            // Keep the conversation in the address after a turn, so the list refreshes without losing it.
            onTurnEnd={() => router.replace(`/researcher?c=${threadId}`, { scroll: false })}
          />
        </div>
      </div>
    </div>
  );
}
