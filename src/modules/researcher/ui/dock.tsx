"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type ComponentRef, type ReactNode } from "react";
import type { UIMessage } from "ai";
import { usePathname, useRouter } from "next/navigation";
import {
  ActionList,
  ActionListItem,
  ActionListItemIcon,
  ActionListSection,
  Badge,
  Box,
  Button,
  CloseIcon,
  Drawer,
  DrawerBody,
  DrawerHeader,
  Dropdown,
  DropdownIconButton,
  DropdownOverlay,
  MaximizeIcon,
  MessageSquareIcon,
  MoreHorizontalIcon,
  PlusIcon,
  SparklesIcon,
  Text,
  TextArea,
  Tooltip,
  TooltipInteractiveWrapper,
} from "@razorpay/blade/components";
import { useAssistantPanel } from "@/shared/ui/assistant-panel";
import { HEADER_BAR_HEIGHT } from "@/shared/ui/brand-logo";
import type { ThreadRow } from "../server/threads";
import { recentThreadsAction, threadMessagesAction } from "../server/ui-actions";
import { ResearcherChat } from "./chat";

/**
 * The Researcher beside every page (owner, 1 Nov 2026; side-panel audit the same day).
 * Wide screens: a docked right column (the page moves over, nothing is covered, Tab
 * reaches both). Narrow screens: a drawer with an overlay. The conversation survives
 * closing the panel and a page reload (its id in sessionStorage, its messages from the
 * server); a Recent menu continues an earlier one; the top-bar button says when the
 * Researcher is working or waiting for an approval while the panel is closed.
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
  // The panel renders only in the browser: Blade's non-lazy Drawer renders its body on the client but not on the
  // server, which broke hydration on every page (P12 e2e, 2 Nov 2026). It is closed on first paint, so nothing changes.
  const mounted = useSyncExternalStore(noSubscribe, () => true, () => false);
  const pathname = usePathname();
  const router = useRouter();
  const [thread, setThread] = useState<{ id: string; messages: UIMessage[]; mount: number } | null>(null);
  const [chatState, setChatState] = useState<ChatState>({ busy: false, waiting: false, title: null });
  const [recent, setRecent] = useState<ThreadRow[] | null>(null);
  const buttonRef = useRef<ComponentRef<typeof Button> | null>(null);
  const composerRef = useRef<ComponentRef<typeof TextArea> | null>(null);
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

  // The full page has its own chat.
  if (pathname?.startsWith("/researcher")) return null;

  const menu = (
    <Dropdown
      onOpenChange={(isOpen) => {
        if (isOpen) void recentThreadsAction().then(setRecent).catch(() => setRecent([]));
      }}
    >
      <DropdownIconButton icon={MoreHorizontalIcon} accessibilityLabel="Conversations: new, recent, full page" size="medium" />
      <DropdownOverlay>
        <ActionList>
          <ActionListItem title="New conversation" value="new" leading={<ActionListItemIcon icon={PlusIcon} />} onClick={() => startThread(newId(), [])} />
          <ActionListItem
            title="Open on the full page"
            value="full"
            leading={<ActionListItemIcon icon={MaximizeIcon} />}
            onClick={() => {
              setOpen(false);
              router.push(thread ? `/researcher?c=${thread.id}` : "/researcher");
            }}
          />
          <ActionListSection title="Recent">
            {(recent ?? []).filter((t) => t.id !== thread?.id).length === 0 ? (
              <ActionListItem title={recent === null ? "Loading…" : "No earlier conversations"} value="none" isDisabled />
            ) : (
              (recent ?? [])
                .filter((t) => t.id !== thread?.id)
                .map((t) => (
                  <ActionListItem
                    key={t.id}
                    value={t.id}
                    title={short(t.title, 48)}
                    description={when(t.lastMessageAt)}
                    leading={<ActionListItemIcon icon={MessageSquareIcon} />}
                    onClick={() => void threadMessagesAction(t.id).then((m) => startThread(t.id, m)).catch(() => undefined)}
                  />
                ))
            )}
          </ActionListSection>
        </ActionList>
      </DropdownOverlay>
    </Dropdown>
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

  return (
    <>
      <Box display="flex" alignItems="center" gap="spacing.2">
        {!open && chatState.busy && (
          <Badge size="small" color="information">
            Working…
          </Badge>
        )}
        {!open && !chatState.busy && chatState.waiting && (
          <Badge size="small" color="notice">
            Needs your approval
          </Badge>
        )}
        <Tooltip content={open ? "Close the Researcher (⌘J)" : "Open the Researcher next to this page (⌘J)"}>
          <TooltipInteractiveWrapper>
            <Button ref={buttonRef} size="small" variant={open ? "tertiary" : "secondary"} icon={SparklesIcon} onClick={open ? hide : show}>
              Researcher
            </Button>
          </TooltipInteractiveWrapper>
        </Tooltip>
      </Box>

      {!mounted ? null : docked ? (
        // A side column, not a dialog: the page stays usable beside it.
        <Box
          position="fixed"
          top={HEADER_BAR_HEIGHT}
          right="spacing.0"
          bottom="spacing.0"
          width={width}
          zIndex={10}
          display={open ? "flex" : "none"}
          flexDirection="column"
          backgroundColor="surface.background.gray.subtle"
          borderLeftWidth="thin"
          borderLeftColor="surface.border.gray.muted"
        >
          <section
            aria-label="Researcher"
            onKeyDown={(e) => {
              // Escape closes the panel, unless it was meant for an open menu or list inside it.
              const t = e.target as HTMLElement;
              if (e.key === "Escape" && !e.defaultPrevented && !t.closest('[role="menu"],[role="listbox"],[role="dialog"],[aria-expanded="true"]')) hide();
            }}
            style={{ display: "flex", flexDirection: "column", height: "100%", minHeight: 0 }}
          >
            <Box display="flex" alignItems="center" gap="spacing.3" paddingX="spacing.5" paddingY="spacing.3" borderBottomWidth="thin" borderBottomColor="surface.border.gray.muted">
              <SparklesIcon size="medium" color="surface.icon.primary.normal" />
              <Box flex="1" minWidth="0px" display="flex" flexDirection="column">
                <Text size="medium" weight="semibold">
                  Researcher
                </Text>
                <Text size="small" color="surface.text.gray.muted" truncateAfterLines={1}>
                  {conversationTitle}
                </Text>
              </Box>
              {menu}
              <Button size="medium" variant="tertiary" icon={CloseIcon} accessibilityLabel="Close the Researcher (Escape)" onClick={hide} />
            </Box>
            <Box flex="1" minHeight="0px" paddingX="spacing.5" paddingBottom="spacing.4">
              {chat}
            </Box>
          </section>
        </Box>
      ) : (
        <Drawer isOpen={open} onDismiss={hide} showOverlay isLazy={false} initialFocusRef={composerRef} accessibilityLabel="Researcher">
          <DrawerHeader title="Researcher" subtitle={conversationTitle} />
          <DrawerBody>
            <Box display="flex" flexDirection="column" height="100%" minHeight="0px" gap="spacing.2">
              <Box display="flex" justifyContent="flex-end">
                {menu}
              </Box>
              <Box flex="1" minHeight="0px">
                {chat}
              </Box>
            </Box>
          </DrawerBody>
        </Drawer>
      )}
    </>
  );
}
