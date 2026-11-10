"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Box, Button, CheckCircleIcon, CloseIcon, Text } from "@razorpay/blade/components";

/**
 * "Done in place": when you finish a card (To do inbox), the card itself turns
 * into a short confirmation, stays a moment, then fades and collapses so the
 * list closes up. Guidance (ui-ux-pro-max): success feedback in context,
 * auto-dismiss in 3–5 s, exit faster than enter, transform/opacity, pause on
 * hover/focus, respect reduced motion, announce politely, never depend on an
 * animation-end event (timers set the final state).
 */

export const DONE_TIMING = { visibleMs: 3500, enterMs: 180, fadeMs: 160, collapseMs: 200 } as const;

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return reduced;
}

type DoneEntry<T> = { item: T; message: string; index: number };
export type DoneRow<T> = { id: string; item: T; done: string | null };

/**
 * Keeps a finished card in its place even after the server list (refreshed by
 * the action) no longer contains it, until its confirmation has faded away.
 * `getId` must be stable (module-level function or useCallback).
 */
export function useDoneItems<T>(items: readonly T[], getId: (item: T) => string) {
  const [doneMap, setDoneMap] = useState<ReadonlyMap<string, DoneEntry<T>>>(() => new Map());

  const markDone = useCallback(
    (item: T, message: string) => {
      setDoneMap((prev) => {
        const next = new Map(prev);
        const id = getId(item);
        const index = items.findIndex((i) => getId(i) === id);
        next.set(id, { item, message, index: index < 0 ? next.size : index });
        return next;
      });
    },
    [items, getId],
  );

  const forget = useCallback((id: string) => {
    setDoneMap((prev) => {
      const next = new Map(prev);
      next.delete(id);
      return next;
    });
  }, []);

  const live = items.filter((i) => !doneMap.has(getId(i)));
  const rows: DoneRow<T>[] = live.map((item) => ({ id: getId(item), item, done: null }));
  for (const [id, entry] of [...doneMap.entries()].sort((a, b) => a[1].index - b[1].index)) {
    rows.splice(Math.min(entry.index, rows.length), 0, { id, item: entry.item, done: entry.message });
  }
  return { rows, markDone, forget, liveCount: live.length };
}

type Phase = "enter" | "shown" | "fading" | "collapsing";

/** The confirmation that takes the card's place, then leaves by itself. */
export function DoneCard({ message, onGone }: { message: string; onGone: () => void }) {
  const reduced = usePrefersReducedMotion();
  const [phase, setPhase] = useState<Phase>("enter");
  const [paused, setPaused] = useState(false);
  const goneRef = useRef(onGone);
  useEffect(() => {
    goneRef.current = onGone;
  }, [onGone]);

  // Enter: one frame at opacity 0, then fade in.
  useEffect(() => {
    const frame = requestAnimationFrame(() => setPhase("shown"));
    return () => cancelAnimationFrame(frame);
  }, []);

  // Stay visible; hovering or focusing it pauses the countdown.
  useEffect(() => {
    if (phase !== "shown" || paused) return;
    const t = setTimeout(() => setPhase(reduced ? "collapsing" : "fading"), DONE_TIMING.visibleMs);
    return () => clearTimeout(t);
  }, [phase, paused, reduced]);

  // Leave: fade, then collapse, then remove (timers, not transitionend).
  useEffect(() => {
    if (phase === "fading") {
      const t = setTimeout(() => setPhase("collapsing"), DONE_TIMING.fadeMs);
      return () => clearTimeout(t);
    }
    if (phase === "collapsing") {
      const t = setTimeout(() => goneRef.current(), reduced ? 0 : DONE_TIMING.collapseMs);
      return () => clearTimeout(t);
    }
  }, [phase, reduced]);

  const leave = () => setPhase(reduced ? "collapsing" : "fading");
  const visible = phase === "shown";
  const collapsed = phase === "collapsing";

  return (
    <div
      style={{
        display: "grid",
        gridTemplateRows: collapsed ? "0fr" : "1fr",
        opacity: visible ? 1 : 0,
        transition: reduced
          ? "none"
          : phase === "enter" || phase === "shown"
            ? `opacity ${DONE_TIMING.enterMs}ms ease-out`
            : `opacity ${DONE_TIMING.fadeMs}ms ease-in, grid-template-rows ${DONE_TIMING.collapseMs}ms ease-in`,
      }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <div style={{ overflow: "hidden", minHeight: 0 }}>
        <Box
          display="flex"
          alignItems="center"
          gap="spacing.4"
          padding="spacing.5"
          borderRadius="medium"
          borderWidth="thin"
          borderColor="surface.border.gray.muted"
          backgroundColor="feedback.background.positive.subtle"
        >
          <CheckCircleIcon size="large" color="feedback.icon.positive.intense" />
          <div role="status" aria-live="polite" aria-atomic="true" style={{ flex: 1, minWidth: 0 }}>
            <Text weight="semibold" color="feedback.text.positive.intense">
              {message}
            </Text>
          </div>
          <Button variant="tertiary" size="small" icon={CloseIcon} accessibilityLabel="Close this message" onClick={leave} />
        </Box>
      </div>
    </div>
  );
}

/** Renders a live card, or its confirmation once it is done. */
export function DoneOr<T>({
  row,
  onGone,
  children,
}: {
  row: DoneRow<T>;
  onGone: (id: string) => void;
  children: ReactNode;
}) {
  return row.done ? <DoneCard message={row.done} onGone={() => onGone(row.id)} /> : <>{children}</>;
}
