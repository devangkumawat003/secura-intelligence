"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { kitStyles as k } from "@/shared/kit";
import s from "./researcher.module.css";
import type { BackgroundRun } from "../rules/write-tools";
import { runProgressAction, type RunProgress } from "../server/ui-actions";

/**
 * A run an approval started in the background (audit U3): follows it every 5 s
 * until it ends (or 45 minutes), with steps, pages saved and suggestions made,
 * and where to look next.
 */
const STATUS = {
  waiting: { label: "Starting" },
  running: { label: "Running" },
  succeeded: { label: "Finished" },
  failed: { label: "Failed" },
  skipped: { label: "Skipped" },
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

  const st = STATUS[p?.status ?? "waiting"];
  const live = !p || p.status === "waiting" || p.status === "running";
  return (
    <div className={s.card}>
      <div className={k.row} style={{ gap: "var(--s3)", flexWrap: "wrap" }}>
        <b>{run.label}</b>
        <span className={p?.status === "failed" ? k.errorText : k.small}>{st.label}</span>
      </div>
      {live ? <div className={s.progress} role="progressbar" aria-label={`${run.label}: ${st.label}`} /> : null}
      <span className={k.small}>
        {p && p.status !== "waiting"
          ? `${p.steps} step${p.steps === 1 ? "" : "s"} · ${p.pagesSaved} page${p.pagesSaved === 1 ? "" : "s"} saved · ${p.proposals} AI suggestion${p.proposals === 1 ? "" : "s"}${p.startedOn ? ` · started ${p.startedOn}` : ""}`
          : "Waiting for the run to start…"}
      </span>
      {p?.error ? <span className={k.errorText}>{p.error.slice(0, 240)}</span> : null}
      <div className={k.row} style={{ gap: "var(--s4)", flexWrap: "wrap" }}>
        <Link href="/research?show=runs">Research runs</Link>
        <Link href={run.accountId ? `/accounts/${run.accountId}/review` : "/inbox"}>{run.accountId ? "The account's review" : "Inbox"}</Link>
      </div>
    </div>
  );
}
