"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { requestNavCountsRefresh } from "@/shared/ui/nav-refresh";
import type { PersonActionResult } from "../../server/person/types";

/**
 * Runs a person-page server action: on success calls `onOk` with the plain
 * confirmation, refreshes the menu counts and re-reads the page; on failure
 * keeps the plain error for an inline Alert.
 */
export function usePersonAction() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function run(action: () => Promise<PersonActionResult>, onOk: (message: string) => void) {
    setError(null);
    startTransition(async () => {
      try {
        const result = await action();
        if (result.ok) {
          onOk(result.message);
          requestNavCountsRefresh();
          router.refresh();
        } else {
          setError(result.message);
        }
      } catch {
        setError("Could not reach the server. Try again.");
      }
    });
  }

  return { run, isPending, error, clearError: () => setError(null) };
}
