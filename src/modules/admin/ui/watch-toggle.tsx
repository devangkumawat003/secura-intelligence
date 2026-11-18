"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Button, useToast } from "@/shared/kit";
import { V7_SIGNAL_WORDS as W } from "@/shared/ui/words";
import { setWatchAction } from "../server/notification-actions";

/** Watch / Watching on an account record (S-local-36). */
export function WatchToggle({ accountId, watching }: { accountId: string; watching: boolean }) {
  const [on, setOn] = useState(watching);
  const [pending, start] = useTransition();
  const toast = useToast();
  const router = useRouter();
  return (
    <Button
      aria-pressed={on}
      disabled={pending}
      onClick={() =>
        start(async () => {
          const r = await setWatchAction({ accountId, watch: !on });
          if (r.ok) {
            setOn(!on);
            if (r.message) toast(r.message);
            router.refresh();
          } else toast(r.error, "error");
        })
      }
    >
      {on ? W.watching : W.watch}
    </Button>
  );
}
