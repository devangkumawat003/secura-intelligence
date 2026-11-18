import { Suspense } from "react";
import type { Metadata } from "next";
import { SettingsPageTitle } from "@/modules/admin/server";
import { ComplianceSettingsPanel } from "@/modules/outreach/server";
import { LoadingBlock } from "@/shared/ui/loading";
import { SectionErrorBoundary } from "@/shared/ui/section-error";

export const metadata: Metadata = { title: "GDPR sign-off · Settings" };

/** Record GDPR sign-off (NFR-5, S-local-39): admins record it; everyone else sees the state. */
export default function ComplianceSettingsPage() {
  return (
    <>
      <SettingsPageTitle title="GDPR sign-off" description="GDPR legal sign-off for EU and EEA contacts." />
      <SectionErrorBoundary label="the GDPR sign-off">
        <Suspense fallback={<LoadingBlock />}>
          <ComplianceSettingsPanel />
        </Suspense>
      </SectionErrorBoundary>
    </>
  );
}
