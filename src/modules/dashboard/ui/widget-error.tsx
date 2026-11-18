"use client";

import { catchError, type ErrorInfo } from "next/error";
import { Button, Small } from "@/shared/kit";
import { SETTINGS_WORDS, V7_DASHBOARD_WORDS as W } from "@/shared/ui/words";
import s from "./dashboard.module.css";

function WidgetErrorFallback({ label }: { label: string; children?: React.ReactNode }, { error, retry }: ErrorInfo) {
  const message = error instanceof Error && error.message ? error.message : "";
  return (
    <div className={s.error} role="alert">
      <span className={s.errorText}>{W.couldNotLoad(label)}</span>
      {message ? (
        // Owner decision 5: database text only inside a collapsed "Technical details".
        <details>
          <summary>
            <Small>{SETTINGS_WORDS.technicalDetails}</Small>
          </summary>
          <Small>{message}</Small>
        </details>
      ) : null}
      <Button onClick={() => retry()}>{W.retry}</Button>
    </div>
  );
}

/** One widget's error boundary (kit look, no Blade): a slow or failing view never blanks the whole Dashboard. */
export const WidgetErrorBoundary = catchError(WidgetErrorFallback);
