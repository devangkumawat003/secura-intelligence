import { Suspense } from "react";
import type { Metadata } from "next";
import { SettingsPageTitle } from "@/modules/admin/server";
import { AiLogsPanel } from "@/modules/extraction/server";
import { LoadingBlock } from "@/shared/ui/loading";
import { SectionErrorBoundary } from "@/shared/ui/section-error";
import { SETTINGS_WORDS as S } from "@/shared/ui/words";

export const metadata: Metadata = { title: `${S.logs.title} · ${S.title}` };

export default function AiLogsSettingsPage({ searchParams }: PageProps<"/settings/ai/logs">) {
  return (
    <>
      <SettingsPageTitle title={S.logs.title} description={S.logs.description} />
      <SectionErrorBoundary label="the AI logs">
        <Suspense fallback={<LoadingBlock />}>
          <AiLogsPanel searchParams={searchParams as Promise<{ page?: string; step?: string; status?: string }>} />
        </Suspense>
      </SectionErrorBoundary>
    </>
  );
}
