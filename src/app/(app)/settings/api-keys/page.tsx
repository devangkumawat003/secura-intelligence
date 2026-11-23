import { Suspense } from "react";
import type { Metadata } from "next";
import { SettingsPageTitle } from "@/modules/admin/server";
import { ApiKeysPanel } from "@/modules/mcp/server";
import { LoadingBlock } from "@/shared/ui/loading";
import { SectionErrorBoundary } from "@/shared/ui/section-error";
import { SETTINGS_WORDS as S } from "@/shared/ui/words";

export const metadata: Metadata = { title: `${S.apiKeys.title} · ${S.title}` };

export default function ApiKeysSettingsPage() {
  return (
    <>
      <SettingsPageTitle title={S.apiKeys.title} description={S.apiKeys.description} />
      <SectionErrorBoundary label="the API keys">
        <Suspense fallback={<LoadingBlock />}>
          <ApiKeysPanel />
        </Suspense>
      </SectionErrorBoundary>
    </>
  );
}
