"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import k from "@/shared/kit/kit.module.css";
import { ERROR_WORDS } from "@/shared/db-errors";
import s from "./ui.module.css";

/**
 * A section whose read took too long (remediation plan Phase 5): the plain sentence and Retry, which re-runs the
 * page's server reads (`router.refresh()`). Never the database text.
 */
export function TimeoutNotice({ label }: { label?: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <div className={s.error} role="alert">
      {label ? <b>{`Could not load ${label}`}</b> : null}
      <span className={k.muted}>{ERROR_WORDS.timeout}</span>
      <div>
        <button type="button" className={k.btn} disabled={pending} aria-busy={pending} onClick={() => start(() => router.refresh())}>
          Retry
        </button>
      </div>
    </div>
  );
}
