"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button, kitStyles as k } from "@/shared/kit";
import { translatePageAction } from "../server/actions";
import type { AiActionResult } from "../server/types";

/** "Translate to English" on a saved page that is not in English: one cached translation per page, shown beside the original. */
export function TranslateButton({ itemId, hasTranslation }: { itemId: string; hasTranslation: boolean; size?: "xsmall" | "small" | "medium" }) {
  const [isPending, start] = useTransition();
  const [result, setResult] = useState<AiActionResult | null>(null);
  const router = useRouter();
  if (hasTranslation) return null;
  return (
    <div className={k.stack} style={{ gap: "var(--s2)", minWidth: 0 }}>
      <div>
        <Button
          disabled={isPending}
          aria-busy={isPending}
          onClick={() => {
            setResult(null);
            start(async () => {
              const r = await translatePageAction({ itemId });
              setResult(r);
              if (r.ok) router.refresh();
            });
          }}
        >
          Translate to English
        </Button>
      </div>
      {isPending ? <span className={k.small}>Translating the saved text. Long pages take a minute.</span> : null}
      {result && !result.ok ? (
        <p role="alert" className={k.errorText}>
          {result.message}
        </p>
      ) : null}
    </div>
  );
}
