"use client";

import { createContext, useContext, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";

/**
 * The assistant side panel's place in the frame (Researcher audit, 1 Nov 2026):
 * on wide screens it docks as a right column and the page content moves over
 * instead of being covered; on narrow screens it is a drawer over the page.
 * The panel itself lives in a module; the shell only reserves its space.
 */
export const DOCK_MIN_WIDTH = 1280;
const WIDE = 1440;

function subscribe(query: string) {
  return (onChange: () => void) => {
    const mq = window.matchMedia(query);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  };
}
/** A media query as React state (false on the server). */
export function useMediaQuery(query: string): boolean {
  const sub = useMemo(() => subscribe(query), [query]);
  return useSyncExternalStore(
    sub,
    () => window.matchMedia(query).matches,
    () => false,
  );
}

type PanelState = { open: boolean; setOpen: (open: boolean | ((v: boolean) => boolean)) => void; docked: boolean; width: "400px" | "440px" };
const PanelContext = createContext<PanelState | null>(null);

export function AssistantPanelProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const docked = useMediaQuery(`(min-width: ${DOCK_MIN_WIDTH}px)`);
  const wide = useMediaQuery(`(min-width: ${WIDE}px)`);
  const value = useMemo<PanelState>(() => ({ open, setOpen, docked, width: wide ? "440px" : "400px" }), [open, docked, wide]);
  return <PanelContext.Provider value={value}>{children}</PanelContext.Provider>;
}

export function useAssistantPanel(): PanelState {
  const v = useContext(PanelContext);
  if (!v) throw new Error("useAssistantPanel needs AssistantPanelProvider (in AppShell).");
  return v;
}
