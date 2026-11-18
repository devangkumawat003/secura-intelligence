"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Button, useToast } from "@/shared/kit";
import { V7_SIGNAL_WORDS as W } from "@/shared/ui/words";
import { markNotificationsReadAction } from "./notification-actions";

/** "Mark all as read" in the notifications bell (S-local-36). */
export function MarkAllReadButton() {
  const [pending, start] = useTransition();
  const toast = useToast();
  const router = useRouter();
  return (
    <Button
      variant="text"
      disabled={pending}
      onClick={() =>
        start(async () => {
          const r = await markNotificationsReadAction({});
          if (r.ok) router.refresh();
          else toast(r.error, "error");
        })
      }
    >
      {W.bell.markAllRead}
    </Button>
  );
}
