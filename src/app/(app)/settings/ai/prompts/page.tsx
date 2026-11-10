import { Suspense } from "react";
import type { Metadata } from "next";
import { SettingsPageTitle } from "@/modules/admin/server";
import { AiPromptsPanel } from "@/modules/extraction/server";
import { LoadingBlock } from "@/shared/ui/loading";
import { SectionErrorBoundary } from "@/shared/ui/section-error";
import { SETTINGS_WORDS as S } from "@/shared/ui/words";

export const metadata: Metadata = { title: `${S.prompts.title} · ${S.title}` };

export default function AiPromptsSettingsPage() {
  return (
    <>
      <SettingsPageTitle title={S.prompts.title} description={S.prompts.description} />
      <SectionErrorBoundary label="the prompts">
        <Suspense fallback={<LoadingBlock />}>
          <AiPromptsPanel />
        </Suspense>
      </SectionErrorBoundary>
    </>
  );
}
