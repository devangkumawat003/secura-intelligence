import { Suspense } from "react";
import type { Metadata } from "next";
import { SettingsPageTitle } from "@/modules/admin/server";
import { SkillsPanel } from "@/modules/researcher/server";
import { LoadingBlock } from "@/shared/ui/loading";
import { SectionErrorBoundary } from "@/shared/ui/section-error";
import { SETTINGS_WORDS as S } from "@/shared/ui/words";

export const metadata: Metadata = { title: `${S.skills.title} · ${S.title}` };

export default function AiSkillsSettingsPage() {
  return (
    <>
      <SettingsPageTitle title={S.skills.title} description={S.skills.description} />
      <SectionErrorBoundary label="the skills">
        <Suspense fallback={<LoadingBlock />}>
          <SkillsPanel />
        </Suspense>
      </SectionErrorBoundary>
    </>
  );
}
