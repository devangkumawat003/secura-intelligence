"use client";

import { catchError, type ErrorInfo } from "next/error";
import k from "@/shared/kit/kit.module.css";
import s from "./ui.module.css";

function SectionErrorFallback({ label }: { label: string }, { error, retry }: ErrorInfo) {
  const message = error instanceof Error && error.message ? error.message : "Unknown error.";
  return (
    <div className={s.error} role="alert">
      <b>{`Could not load ${label}`}</b>
      <span className={k.muted}>{message}</span>
      <div>
        <button type="button" className={k.btn} onClick={() => retry()}>
          Retry
        </button>
      </div>
    </div>
  );
}

/** Error boundary for one section: a message with Retry (re-fetches the section). */
export const SectionErrorBoundary = catchError(SectionErrorFallback);
