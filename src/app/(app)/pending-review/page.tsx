import { Suspense } from "react";
import type { Metadata } from "next";
import { PendingReviewPanel } from "@/modules/accounts/server";
import { Small } from "@/shared/kit";
import { SectionErrorBoundary } from "@/shared/ui/section-error";

export const metadata: Metadata = { title: "Pending review" };

/** Accounts with items added automatically that nobody has kept or undone yet (owner decision 23, board V8_PendingReview). */
export default function PendingReviewPage() {
  return (
    <SectionErrorBoundary label="the accounts pending review">
      <Suspense fallback={<div aria-busy="true" style={{ padding: "var(--s5) 0" }}><Small>Loading…</Small></div>}>
        <PendingReviewPanel />
      </Suspense>
    </SectionErrorBoundary>
  );
}
