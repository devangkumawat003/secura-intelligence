import { Suspense } from "react";
import type { Metadata } from "next";
import { SettingsPageTitle } from "@/modules/admin/server";
import { CrmSyncSettingsPanel } from "@/modules/crm/server";
import { LoadingBlock } from "@/shared/ui/loading";
import { SectionErrorBoundary } from "@/shared/ui/section-error";
import { SETTINGS_WORDS as S } from "@/shared/ui/words";

export const metadata: Metadata = { title: `${S.integrations.title} · ${S.title}` };

export default function IntegrationsSettingsPage() {
  return (
    <>
      <SettingsPageTitle title={S.integrations.title} description={S.integrations.description} />
      <SectionErrorBoundary label="the CRM sync">
        <Suspense fallback={<LoadingBlock />}>
          <CrmSyncSettingsPanel />
        </Suspense>
      </SectionErrorBoundary>
    </>
  );
}
