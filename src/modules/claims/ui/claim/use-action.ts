"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { requestNavCountsRefresh } from "@/shared/ui/nav-refresh";
import type { ActionResult } from "../../server/read/types";

export type Feedback = { tone: "positive" | "negative"; text: string } | null;

/**
 * Runs a server action, shows its plain-word result, refreshes the page and
 * the menu counts.
 * `onOk` runs after a success (close a modal, reset a form).
 */
export function useClaimAction() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<Feedback>(null);

  function run(action: () => Promise<ActionResult>, onOk?: () => void) {
    setFeedback(null);
    startTransition(async () => {
      try {
        const result = await action();
        if (result.ok) {
          setFeedback({ tone: "positive", text: result.message });
          onOk?.();
          requestNavCountsRefresh();
          if (result.redirectTo) router.push(result.redirectTo);
          else router.refresh();
        } else {
          setFeedback({ tone: "negative", text: result.message });
        }
      } catch {
        setFeedback({ tone: "negative", text: "Could not reach the server. Try again." });
      }
    });
  }

  return { run, isPending, feedback, clearFeedback: () => setFeedback(null) };
}
