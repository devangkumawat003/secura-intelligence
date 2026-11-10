"use client";

import { useEffect, useState } from "react";
import { Badge, Box, ProgressBar, Text } from "@razorpay/blade/components";
import { AppLink } from "@/shared/ui/app-link";
import type { BackgroundRun } from "../rules/write-tools";
import { runProgressAction, type RunProgress } from "../server/ui-actions";

/**
 * A run an approval started in the background (audit U3): follows it every 5 s
 * until it ends (or 45 minutes), with steps, pages saved and suggestions made,
 * and where to look next.
 */
const STATUS = {
  waiting: { label: "Starting", color: "neutral" },
  running: { label: "Running", color: "information" },
  succeeded: { label: "Finished", color: "positive" },
  failed: { label: "Failed", color: "negative" },
  skipped: { label: "Skipped", color: "neutral" },
} as const;

export function RunCard({ run }: { run: BackgroundRun }) {
  const [p, setP] = useState<RunProgress | null>(null);
  useEffect(() => {
    let stop = false;
    const started = Date.now();
    const tick = async () => {
      try {
        const next = await runProgressAction(run);
        if (stop) return;
        setP(next);
        if (next.status !== "waiting" && next.status !== "running") return;
      } catch {
        // keep the last state; try again
      }
      if (!stop && Date.now() - started < 45 * 60_000) setTimeout(tick, 5000);
    };
    void tick();
    return () => {
      stop = true;
    };
  }, [run]);

  const s = STATUS[p?.status ?? "waiting"];
  const live = !p || p.status === "waiting" || p.status === "running";
  return (
    <Box display="flex" flexDirection="column" gap="spacing.2" paddingY="spacing.3" paddingX="spacing.4" borderRadius="medium" borderWidth="thin" borderColor="surface.border.gray.muted" minWidth="0px">
      <Box display="flex" alignItems="center" gap="spacing.3" flexWrap="wrap">
        <Text size="small" weight="semibold">
          {run.label}
        </Text>
        <Badge size="small" color={s.color}>
          {s.label}
        </Badge>
      </Box>
      {live && <ProgressBar isIndeterminate accessibilityLabel={`${run.label}: ${s.label}`} size="small" />}
      <Text size="small" color="surface.text.gray.subtle">
        {p && p.status !== "waiting"
          ? `${p.steps} step${p.steps === 1 ? "" : "s"} · ${p.pagesSaved} page${p.pagesSaved === 1 ? "" : "s"} saved · ${p.proposals} AI suggestion${p.proposals === 1 ? "" : "s"}${p.startedOn ? ` · started ${p.startedOn}` : ""}`
          : "Waiting for the run to start…"}
      </Text>
      {p?.error && (
        <Text size="small" color="feedback.text.negative.intense">
          {p.error.slice(0, 240)}
        </Text>
      )}
      <Box display="flex" gap="spacing.4" flexWrap="wrap">
        <AppLink href="/research?show=runs" size="small">
          Research runs
        </AppLink>
        <AppLink href={run.accountId ? `/accounts/${run.accountId}/review` : "/inbox"} size="small">
          {run.accountId ? "The account's review" : "Inbox"}
        </AppLink>
      </Box>
    </Box>
  );
}
