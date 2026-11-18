"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from "react";
import type { UIMessage } from "ai";
import { createPortal } from "react-dom";
import { usePathname, useRouter } from "next/navigation";
import { Button, kitStyles as k } from "@/shared/kit";
import { useAssistantPanel } from "@/shared/ui/assistant-panel";
import type { ThreadRow } from "../server/threads";
import { recentThreadsAction, threadMessagesAction } from "../server/ui-actions";
import { ResearcherChat } from "./chat";
import s from "./researcher.module.css";

/**
 * The Researcher beside every page (owner, 1 Nov 2026; side-panel audit the same day).
 * Wide screens: a docked right column (the page moves over, nothing is covered, Tab
 * reaches both). Narrow screens: a drawer with an overlay. The conversation survives
 * closing the panel and a page reload (its id in sessionStorage, its messages from the
 * server); a Recent menu continues an earlier one; the top-bar button says when the
 * Researcher is working or waiting for an approval while the panel is closed.
 * V7 kit (V7-11a): the drawer is a plain fixed panel. While closed it is `hidden`
 * (the chat stays mounted); it never marks the page aria-hidden.
 */
const STORE_KEY = "researcher.panel.thread";
const newId = () => (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now()}`);
const readStored = () => {
  try {
    return window.sessionStorage.getItem(STORE_KEY);
  } catch {
    return null;
  }
};
const writeStored = (id: string) => {
  try {
    window.sessionStorage.setItem(STORE_KEY, id);
  } catch {
    // a convenience only
  }
};
const when = (iso: string) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(new Date(iso));
const short = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);

type ChatState = { busy: boolean; waiting: boolean; title: string | null };

const noSubscribe = () => () => {};

export function ResearcherDock() {
  const { open, setOpen, docked, width } = useAssistantPanel();
  // The panel renders only in the browser (it depends on the screen width); it is closed on first paint.
  const mounted = useSyncExternalStore(noSubscribe, () => true, () => false);
  const pathname = usePathname();
  const router = useRouter();
  const [thread, setThread] = useState<{ id: string; messages: UIMessage[]; mount: number } | null>(null);
  const [chatState, setChatState] = useState<ChatState>({ busy: false, waiting: false, title: null });
  const [recent, setRecent] = useState<ThreadRow[] | null>(null);
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const composerRef = useRef<HTMLTextAreaElement | null>(null);
  const drawerRef = useRef<HTMLElement | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const restoring = useRef(false);

  const startThread = useCallback((id: string, messages: UIMessage[]) => {
    writeStored(id);
    setChatState({ busy: false, waiting: false, title: null });
    setThread((t) => ({ id, messages, mount: (t?.mount ?? 0) + 1 }));
  }, []);

  /** The conversation the panel had (this tab), with its messages; else a new one. */
  const ensureThread = useCallback(async () => {
    if (thread || restoring.current) return;
    restoring.current = true;
    const stored = readStored();
    const messages = stored ? await threadMessagesAction(stored).catch(() => [] as UIMessage[]) : [];
    startThread(stored ?? newId(), messages);
    restoring.current = false;
  }, [thread, startThread]);

  const show = useCallback(() => {
    void ensureThread();
    setOpen(true);
  }, [ensureThread, setOpen]);
  const hide = useCallback(() => {
    setOpen(false);
    buttonRef.current?.focus();
  }, [setOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "j") {
        e.preventDefault();
        if (open) hide();
        else show();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, show, hide]);

  // Switching between docked and drawer remounts the chat: reload its messages so nothing is lost.
  const lastDocked = useRef(docked);
  useEffect(() => {
    if (lastDocked.current === docked) return;
    lastDocked.current = docked;
    if (!thread) return;
    void threadMessagesAction(thread.id)
      .then((messages) => setThread((t) => (t ? { id: t.id, messages: messages.length ? messages : t.messages, mount: t.mount + 1 } : t)))
      .catch(() => undefined);
  }, [docked, thread]);

  // Clicking outside the Conversations menu closes it.
  useEffect(() => {
    if (!menuOpen) return;
    const onDoc = (e: MouseEvent) => {
      if (!(e.target as HTMLElement).closest(`.${s.menu},[aria-haspopup="menu"]`)) setMenuOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [menuOpen]);

  // The full page has its own chat.
  if (pathname?.startsWith("/researcher")) return null;

  const openMenu = () => {
    setMenuOpen((v) => !v);
    if (!menuOpen) void recentThreadsAction().then(setRecent).catch(() => setRecent([]));
  };
  const others = (recent ?? []).filter((r) => r.id !== thread?.id);
  const menu = (
    <div style={{ position: "relative" }}>
      <Button variant="text" aria-haspopup="menu" aria-expanded={menuOpen} aria-label="Conversations: new, recent, full page" onClick={openMenu}>
        Conversations
      </Button>
      {menuOpen ? (
        <div
          role="menu"
          aria-label="Conversations"
          className={s.menu}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              e.preventDefault();
              setMenuOpen(false);
            }
          }}
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setMenuOpen(false);
              startThread(newId(), []);
            }}
          >
            New conversation
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setMenuOpen(false);
              setOpen(false);
              router.push(thread ? `/researcher?c=${thread.id}` : "/researcher");
            }}
          >
            Open on the full page
          </button>
          <div className={s.menuGroup} role="presentation">
            Recent
          </div>
          {others.length === 0 ? (
            <button type="button" role="menuitem" disabled>
              {recent === null ? "Loading…" : "No earlier conversations"}
            </button>
          ) : (
            others.map((r) => (
              <button
                key={r.id}
                type="button"
                role="menuitem"
                onClick={() => {
                  setMenuOpen(false);
                  void threadMessagesAction(r.id)
                    .then((m) => startThread(r.id, m))
                    .catch(() => undefined);
                }}
              >
                <span>{short(r.title, 48)}</span>
                <span className={k.small}>{when(r.lastMessageAt)}</span>
              </button>
            ))
          )}
        </div>
      ) : null}
    </div>
  );

  const chat: ReactNode = thread && (
    <ResearcherChat
      key={`${thread.id}-${thread.mount}`}
      threadId={thread.id}
      initialMessages={thread.messages}
      height="100%"
      compact
      autoFocus={open}
      composerRef={composerRef}
      onStateChange={setChatState}
    />
  );
  const conversationTitle = chatState.title ? short(chatState.title, 60) : "New conversation";

  // Escape closes the panel, unless it was meant for an open menu inside it.
  const onPanelKey = (e: ReactKeyboardEvent<HTMLElement>) => {
    const target = e.target as HTMLElement;
    if (e.key === "Escape" && !e.defaultPrevented && !target.closest('[role="menu"],[role="listbox"],dialog')) {
      setMenuOpen(false);
      hide();
      return;
    }
    // The narrow-screen drawer keeps Tab inside it while open.
    if (e.key === "Tab" && !docked && drawerRef.current) {
      const items = [...drawerRef.current.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),textarea,input,select,[tabindex]:not([tabindex="-1"])')];
      const first = items[0];
      const last = items[items.length - 1];
      if (!first || !last) return;
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  };

  const head = (
    <div className={s.panelHead}>
      <div className={s.panelTitle}>
        <b>Researcher</b>
        <span className={k.small}>{conversationTitle}</span>
      </div>
      {menu}
      <Button variant="text" aria-label="Close the Researcher (Escape)" onClick={hide}>
        Close
      </Button>
    </div>
  );

  return (
    <>
      <div className={s.topButton}>
        {!open && chatState.busy ? <span className={k.small}>Working…</span> : null}
        {!open && !chatState.busy && chatState.waiting ? <span className={k.small}>Needs your approval</span> : null}
        <Button
          ref={buttonRef}
          variant={open ? "text" : "secondary"}
          title={open ? "Close the Researcher (⌘J)" : "Open the Researcher next to this page (⌘J)"}
          aria-expanded={open}
          onClick={open ? hide : show}
        >
          Researcher
        </Button>
      </div>

      {/* Portalled to <body>: the top bar uses backdrop-filter, which makes it the containing block of
          position: fixed children, so the dock rendered inside it was drawn in the top bar (18 Nov 2026). */}
      {!mounted
        ? null
        : createPortal(
            docked ? (
        // A side column, not a dialog: the page stays usable beside it.
        <section aria-label="Researcher" className={s.dock} style={{ width }} hidden={!open} onKeyDown={onPanelKey}>
          {head}
          <div className={s.panelBody}>{chat}</div>
        </section>
      ) : (
        <>
          {open ? <button type="button" className={s.scrim} aria-label="Close the Researcher" tabIndex={-1} onClick={hide} /> : null}
          <section
            ref={drawerRef}
            role="dialog"
            aria-modal={open ? "true" : undefined}
            aria-label="Researcher"
            className={s.drawer}
            hidden={!open}
            onKeyDown={onPanelKey}
          >
            {head}
            <div className={s.panelBody}>{chat}</div>
          </section>
        </>
      ),
            document.body,
          )}
    </>
  );
}
