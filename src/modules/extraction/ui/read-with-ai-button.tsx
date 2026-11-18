"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button, kitStyles as k } from "@/shared/kit";
import { readPageWithAiAction } from "../server/actions";
import type { AiActionResult } from "../server/types";

/**
 * "Read with AI" on a saved page (P10a): the page reader proposes answers
 * for the agency review screen, then the second reader checks them. The
 * manual twin is marking names and facts on the same page (FR-AIC-1).
 */
export function ReadWithAiButton({ itemId }: { itemId: string; size?: "xsmall" | "small" | "medium" }) {
  const [isPending, start] = useTransition();
  const [result, setResult] = useState<AiActionResult | null>(null);
  const router = useRouter();
  return (
    <div className={k.stack} style={{ gap: "var(--s2)", minWidth: 0 }}>
      <div>
        <Button
          disabled={isPending}
          aria-busy={isPending}
          onClick={() => {
            setResult(null);
            start(async () => {
              const r = await readPageWithAiAction({ itemId });
              setResult(r);
              if (r.ok) router.refresh();
            });
          }}
        >
          Read with AI
        </Button>
      </div>
      {isPending ? <span className={k.small}>Reading the page and checking every answer against it. This takes up to a minute.</span> : null}
      {result ? (
        <p role={result.ok ? "status" : "alert"} className={result.ok ? k.small : k.errorText}>
          {result.message}
        </p>
      ) : null}
    </div>
  );
}
