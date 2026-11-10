"use client";

import { useCallback, useSyncExternalStore } from "react";
import { DEFAULT_PREFS, parsePrefs, type ColumnPrefs } from "./columns";

/**
 * The person's column widths and hidden columns, in this browser (a convenience:
 * if storage is blocked it lives in memory for the visit). The server renders the
 * defaults; the saved choice applies on the client without a hydration mismatch.
 */
const KEY = "accounts.columns.v1";
const EVENT = "accounts-columns-changed";
let memory: string | null = null;
let cachedRaw: string | null | undefined;
let cached: ColumnPrefs = DEFAULT_PREFS;

function readRaw(): string | null {
  try {
    return window.localStorage.getItem(KEY) ?? memory;
  } catch {
    return memory;
  }
}
function snapshot(): ColumnPrefs {
  const raw = readRaw();
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    try {
      cached = raw ? parsePrefs(JSON.parse(raw)) : DEFAULT_PREFS;
    } catch {
      cached = DEFAULT_PREFS;
    }
  }
  return cached;
}
function subscribe(onChange: () => void) {
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

export function useColumnPrefs(): [ColumnPrefs, (next: ColumnPrefs | null) => void] {
  const prefs = useSyncExternalStore(subscribe, snapshot, () => DEFAULT_PREFS);
  const save = useCallback((next: ColumnPrefs | null) => {
    const raw = next ? JSON.stringify(next) : null;
    memory = raw;
    try {
      if (raw) window.localStorage.setItem(KEY, raw);
      else window.localStorage.removeItem(KEY);
    } catch {
      // kept in memory for this visit
    }
    window.dispatchEvent(new Event(EVENT));
  }, []);
  return [prefs, save];
}
