"use client";

import type { UIMessage } from "ai";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button, kitStyles as k } from "@/shared/kit";
import type { ThreadRow } from "../server/threads";
import { ResearcherChat } from "./chat";
import s from "./researcher.module.css";

/**
 * `/researcher` as a chat app (owner, 18 Nov 2026: "nothing is like an actual chatbot"). The ChatGPT / Claude /
 * Copilot layout: one framed panel that fills the screen, a slim conversation rail on the left (New conversation on
 * top, one-line titles grouped by date, the open one highlighted) and the open conversation on the right with the
 * composer pinned to the bottom. Narrow screens get a conversation picker above the chat instead of the rail.
 */
const short = (t: string, n: number) => (t.length > n ? `${t.slice(0, n - 1)}…` : t);
/** In the viewer's own time zone, like the times in the chat. */
const when = (iso: string) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(new Date(iso));

/** Date groups as chat apps name them (ChatGPT: Today, Yesterday, Previous 7 days, Previous 30 days, then older). */
const GROUPS = ["Today", "Yesterday", "Previous 7 days", "Previous 30 days", "Older"] as const;
function groupOf(iso: string, now: Date): (typeof GROUPS)[number] {
  const day = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const days = Math.round((day(now) - day(new Date(iso))) / 86_400_000);
  if (days <= 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 7) return "Previous 7 days";
  if (days < 30) return "Previous 30 days";
  return "Older";
}

export function ResearcherPageView({ threads, threadId, initialMessages }: { threads: ThreadRow[]; threadId: string; initialMessages: UIMessage[] }) {
  const router = useRouter();
  const meta = (t: ThreadRow) => [when(t.lastMessageAt), `${t.toolCalls} step${t.toolCalls === 1 ? "" : "s"}`, t.costUsd > 0 ? `${t.costUsd.toFixed(2)} USD` : null].filter(Boolean).join(", ");
  const now = new Date();
  const grouped = GROUPS.map((g) => ({ name: g, rows: threads.filter((t) => groupOf(t.lastMessageAt, now) === g) })).filter((g) => g.rows.length > 0);
  const newConversation = () => router.push("/researcher");
  return (
    <div className={s.app} data-full-bleed="">
      <h1 className={k.visuallyHidden}>Researcher</h1>
      <nav className={s.rail} aria-label="Conversations">
        <Button onClick={newConversation} className={s.newChat}>
          New conversation
        </Button>
        <div className={s.railList}>
          {threads.length === 0 ? <span className={s.railEmpty}>Your conversations will be listed here.</span> : null}
          {grouped.map((g) => (
            <section key={g.name} className={s.railGroup} aria-label={g.name}>
              <h2 className={s.railGroupTitle}>{g.name}</h2>
              {g.rows.map((t) => (
                <Link
                  key={t.id}
                  href={`/researcher?c=${t.id}`}
                  className={s.railItem}
                  aria-current={t.id === threadId ? "page" : undefined}
                  title={`${t.title}\n${meta(t)}`}
                >
                  {short(t.title, 80)}
                </Link>
              ))}
            </section>
          ))}
        </div>
      </nav>
      <div className={s.main}>
        {threads.length > 0 ? (
          <div className={s.mobileBar}>
            <select
              className={k.control}
              aria-label="Conversation"
              value={threads.some((t) => t.id === threadId) ? threadId : ""}
              onChange={(e) => {
                const id = e.target.value;
                if (id && id !== threadId) router.push(`/researcher?c=${id}`);
              }}
            >
              <option value="">Earlier conversations</option>
              {threads.map((t) => (
                <option key={t.id} value={t.id}>
                  {short(t.title, 60)}
                </option>
              ))}
            </select>
            <Button onClick={newConversation}>New conversation</Button>
          </div>
        ) : null}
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
  );
}
