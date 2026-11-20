"use client";

import { useLinkStatus } from "next/link";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import s from "./kit.module.css";

/**
 * Navigation feedback (owner, 19 Nov 2026: "the data comes but the UI doesn't feel stuck").
 * A tab, quick view, pager or filter change keeps the same route, so Next.js shows no loading.js fallback and the old
 * page would sit unchanged until the new data streams in. Every such control reports its pending state here
 * (`useLinkStatus` for links, the transition's `isPending` for filters); while anything is pending the shell runs a
 * thin bar above the content and dims it slightly (after a short delay, so fast loads don't flicker).
 */
type Ctx = { begin: () => () => void; pending: boolean };
const NavPendingContext = createContext<Ctx | null>(null);

export function NavPendingProvider({ children }: { children: ReactNode }) {
  const [count, setCount] = useState(0);
  const begin = useCallback(() => {
    setCount((c) => c + 1);
    let ended = false;
    return () => {
      if (ended) return;
      ended = true;
      setCount((c) => Math.max(0, c - 1));
    };
  }, []);
  const value = useMemo(() => ({ begin, pending: count > 0 }), [begin, count]);
  return <NavPendingContext.Provider value={value}>{children}</NavPendingContext.Provider>;
}

/** Report a pending navigation or transition (e.g. a filter's `useTransition` flag) to the shell. */
export function useReportPending(pending: boolean) {
  const begin = useContext(NavPendingContext)?.begin;
  useEffect(() => {
    if (!pending || !begin) return;
    return begin();
  }, [pending, begin]);
}

/** Is any navigation pending? (for the bar and the content region). */
export function useNavPending(): boolean {
  return useContext(NavPendingContext)?.pending ?? false;
}

/**
 * Put inside a `<Link>`: reports that link's navigation while it is pending and marks the link (a fixed, empty
 * element, so nothing shifts; the link pulses through `:has` in CSS).
 */
export function LinkPending() {
  const { pending } = useLinkStatus();
  useReportPending(pending);
  return <span aria-hidden="true" className={s.linkPending} data-pending={pending ? "true" : undefined} />;
}

/** The thin bar above the page content while a navigation is pending. */
export function NavPendingBar() {
  const pending = useNavPending();
  return <div aria-hidden="true" className={s.navPendingBar} data-pending={pending ? "true" : undefined} />;
}

/** The page content: marked busy and slightly dimmed while a navigation is pending (the old content stays readable). */
export function NavPendingRegion({ children }: { children: ReactNode }) {
  const pending = useNavPending();
  return (
    <div className={s.navPendingRegion} aria-busy={pending || undefined} data-pending={pending ? "true" : undefined}>
      {children}
    </div>
  );
}
