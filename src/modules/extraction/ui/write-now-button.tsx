"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Button, useToast } from "@/shared/kit";
import type { AiTextStep } from "../rules/ai-text";
import { writeAiTextNowAction } from "../server/ai-text/actions";

/** "Write now": one AI text field from the accepted facts (V7-10). The caller decides who sees it. */
export function WriteNowButton({ step, itemKey, label = "Write now" }: { step: AiTextStep; itemKey: string; label?: string }) {
  const router = useRouter();
  const toast = useToast();
  const [pending, start] = useTransition();
  return (
    <Button
      variant="text"
      disabled={pending}
      aria-busy={pending}
      onClick={() =>
        start(async () => {
          const r = await writeAiTextNowAction({ step, key: itemKey });
          if (r.ok) {
            if (r.message) toast(r.message);
            router.refresh();
          } else toast(r.error, "error");
        })
      }
    >
      {pending ? "Writing…" : label}
    </Button>
  );
}
