import { Suspense } from "react";
import type { Metadata } from "next";
import { AutoAcceptSwitchesView, SettingsPageTitle } from "@/modules/admin/server";
import { AiFeaturesPanel } from "@/modules/extraction/server";
import { LoadingBlock } from "@/shared/ui/loading";
import { SectionErrorBoundary } from "@/shared/ui/section-error";
import { SETTINGS_WORDS as S } from "@/shared/ui/words";

export const metadata: Metadata = { title: `${S.ai.title} · ${S.title}` };

export default function AiFeaturesSettingsPage() {
  return (
    <>
      <SettingsPageTitle title={S.ai.title} description={S.ai.description} />
      <SectionErrorBoundary label="the AI settings">
        <Suspense fallback={<LoadingBlock />}>
          <AiFeaturesPanel />
        </Suspense>
      </SectionErrorBoundary>
      {/* Owner decision 23: the Auto-accept switches (board V8_SetAIFeatures). */}
      <div style={{ marginTop: "var(--s5)" }}>
        <SectionErrorBoundary label="the Auto-accept switches">
          <Suspense fallback={<LoadingBlock />}>
            <AutoAcceptSwitchesView />
          </Suspense>
        </SectionErrorBoundary>
      </div>
    </>
  );
}
