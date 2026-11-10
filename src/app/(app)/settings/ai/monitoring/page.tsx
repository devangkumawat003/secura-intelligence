import { Suspense } from "react";
import type { Metadata } from "next";
import { SettingsPageTitle } from "@/modules/admin/server";
import { AiMonitoringPanel } from "@/modules/extraction/server";
import { LoadingBlock } from "@/shared/ui/loading";
import { SectionErrorBoundary } from "@/shared/ui/section-error";
import { SETTINGS_WORDS as S } from "@/shared/ui/words";

export const metadata: Metadata = { title: `${S.monitoring.title} · ${S.title}` };

export default function AiMonitoringSettingsPage() {
  return (
    <>
      <SettingsPageTitle title={S.monitoring.title} description={S.monitoring.description} />
      <SectionErrorBoundary label="AI monitoring">
        <Suspense fallback={<LoadingBlock />}>
          <AiMonitoringPanel />
        </Suspense>
      </SectionErrorBoundary>
    </>
  );
}
