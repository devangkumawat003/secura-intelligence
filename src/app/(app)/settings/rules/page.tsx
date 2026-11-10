import { Suspense } from "react";
import type { Metadata } from "next";
import { RuleVersionsPanel, SettingsPageTitle } from "@/modules/admin/server";
import { LoadingBlock } from "@/shared/ui/loading";
import { SectionErrorBoundary } from "@/shared/ui/section-error";
import { SETTINGS_WORDS as S } from "@/shared/ui/words";

export const metadata: Metadata = { title: `${S.ruleVersions.title} · ${S.title}` };

export default function RuleVersionsSettingsPage() {
  return (
    <>
      <SettingsPageTitle title={S.ruleVersions.title} description={S.ruleVersions.description} />
      <SectionErrorBoundary label="the rule versions">
        <Suspense fallback={<LoadingBlock />}>
          <RuleVersionsPanel />
        </Suspense>
      </SectionErrorBoundary>
    </>
  );
}
