import { Suspense } from "react";
import type { Metadata } from "next";
import { SettingsPageTitle } from "@/modules/admin/server";
import { RegistersPanel } from "@/modules/collectors/server";
import { LoadingBlock } from "@/shared/ui/loading";
import { SectionErrorBoundary } from "@/shared/ui/section-error";
import { DATA_SOURCE_WORDS, SETTINGS_WORDS as S } from "@/shared/ui/words";

export const metadata: Metadata = { title: `${S.dataSources.title} · ${S.title}` };

export default function DataSourcesSettingsPage() {
  return (
    <>
      <SettingsPageTitle title={DATA_SOURCE_WORDS.title} description={DATA_SOURCE_WORDS.description} />
      <SectionErrorBoundary label="the data sources">
        <Suspense fallback={<LoadingBlock />}>
          <RegistersPanel />
        </Suspense>
      </SectionErrorBoundary>
    </>
  );
}
