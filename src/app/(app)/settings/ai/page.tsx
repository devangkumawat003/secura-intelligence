import { Suspense } from "react";
import type { Metadata } from "next";
import { SettingsPageTitle } from "@/modules/admin/server";
import { AiFeaturesPanel } from "@/modules/extraction/server";
import { LoadingBlock } from "@/shared/ui/loading";
import { SectionErrorBoundary } from "@/shared/ui/section-error";
import { SETTINGS_WORDS as S } from "@/shared/ui/words";

export const metadata: Metadata = { title: `${S.ai.title} · ${S.title}` };

export default function AiSettingsPage() {
  return (
    <>
      <SettingsPageTitle title={S.ai.title} description={S.ai.description} />
      <SectionErrorBoundary label="the AI settings">
        <Suspense fallback={<LoadingBlock />}>
          <AiFeaturesPanel />
        </Suspense>
      </SectionErrorBoundary>
    </>
  );
}
