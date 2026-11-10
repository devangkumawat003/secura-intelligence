"use client";

import { createContext, useContext, useEffect, useMemo, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Box } from "@razorpay/blade/components";

/** Where the selection is, in page coordinates (viewport rect + scroll). */
export type SelectionAnchor = { top: number; bottom: number; left: number; right: number };

/** Viewport rect of a DOM Range → page coordinates for the toolbar. */
export function anchorFromRect(rect: { top: number; bottom: number; left: number; right: number }): SelectionAnchor {
  return {
    top: rect.top + window.scrollY,
    bottom: rect.bottom + window.scrollY,
    left: rect.left + window.scrollX,
    right: rect.right + window.scrollX,
  };
}

const TOOLBAR_WIDTH = 400;

/** A text selection in a saved snapshot: exact offsets plus ~30-char anchors. */
export type SelectedText = { start: number; end: number; rawText: string; prefix: string; suffix: string };

/**
 * An extra action offered in a selection toolbar (e.g. "A fact"). Lets a
 * module add actions to a toolbar it does not own: the owner of the toolbar
 * reads them with `useSelectionActions()`, the provider wraps the reader.
 */
export type SelectionAction = { id: string; label: string; help?: string; onSelect: (selection: SelectedText) => void };

const SelectionActionsContext = createContext<readonly SelectionAction[]>([]);

/** Adds selection actions for every toolbar below it (nested providers add up). */
export function SelectionActionsProvider({ actions, children }: { actions: readonly SelectionAction[]; children: ReactNode }) {
  const parent = useContext(SelectionActionsContext);
  const value = useMemo(() => [...parent, ...actions], [parent, actions]);
  return <SelectionActionsContext.Provider value={value}>{children}</SelectionActionsContext.Provider>;
}

/** Selection actions supplied by providers above (empty when there are none). */
export function useSelectionActions(): readonly SelectionAction[] {
  return useContext(SelectionActionsContext);
}

/**
 * TextSelectionToolbar (docs/design.md §4.2): a small floating toolbar shown
 * under a text selection. Generic: the caller supplies the actions. Esc or a
 * click outside dismisses it; the first focusable control gets focus so the
 * toolbar is usable from the keyboard.
 */
export function TextSelectionToolbar({
  anchor,
  label,
  onDismiss,
  children,
  autoFocus = true,
}: {
  anchor: SelectionAnchor;
  /** Accessible name, e.g. "Mark selected text". */
  label: string;
  onDismiss: () => void;
  children: ReactNode;
  autoFocus?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        onDismiss();
      }
    }
    function onPointer(e: MouseEvent) {
      if (ref.current && e.target instanceof Node && !ref.current.contains(e.target)) onDismiss();
    }
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onPointer);
    };
  }, [onDismiss]);

  useEffect(() => {
    if (!autoFocus) return;
    const first = ref.current?.querySelector<HTMLElement>("button, input, [tabindex]:not([tabindex='-1'])");
    first?.focus({ preventScroll: true });
  }, [autoFocus]);

  if (typeof document === "undefined") return null;
  const maxLeft = window.scrollX + document.documentElement.clientWidth - TOOLBAR_WIDTH - 8;
  const left = Math.max(window.scrollX + 8, Math.min(anchor.left, maxLeft));

  return createPortal(
    <div
      ref={ref}
      role="toolbar"
      aria-label={label}
      style={{ position: "absolute", top: anchor.bottom + 8, left, width: TOOLBAR_WIDTH, zIndex: 1000 }}
    >
      <Box
        padding="spacing.4"
        borderRadius="medium"
        borderWidth="thin"
        borderColor="surface.border.gray.muted"
        backgroundColor="surface.background.gray.intense"
        elevation="highRaised"
        display="flex"
        flexDirection="column"
        gap="spacing.3"
      >
        {children}
      </Box>
    </div>,
    document.body,
  );
}
