import { Suspense } from "react";
import type { Metadata } from "next";
import { SettingsPageTitle } from "@/modules/admin/server";
import { LaddersPanel } from "@/modules/people/server";
import { LoadingBlock } from "@/shared/ui/loading";
import { SectionErrorBoundary } from "@/shared/ui/section-error";
import { SETTINGS_WORDS as S } from "@/shared/ui/words";

export const metadata: Metadata = { title: `${S.rankLists.title} · ${S.title}` };

export default function RankListsSettingsPage() {
  return (
    <>
      <SettingsPageTitle title={S.rankLists.title} description={S.rankLists.description} />
      <SectionErrorBoundary label="rank lists">
        <Suspense fallback={<LoadingBlock />}>
          <LaddersPanel />
        </Suspense>
      </SectionErrorBoundary>
    </>
  );
}
