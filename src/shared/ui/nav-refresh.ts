"use client";

/**
 * Ask the app shell to reload the menu counts now (e.g. right after a card
 * on the To do page is done), instead of waiting for the next navigation.
 */
export const NAV_COUNTS_REFRESH_EVENT = "secura:nav-counts-refresh";

export function requestNavCountsRefresh(): void {
  if (typeof window !== "undefined") window.dispatchEvent(new Event(NAV_COUNTS_REFRESH_EVENT));
}
