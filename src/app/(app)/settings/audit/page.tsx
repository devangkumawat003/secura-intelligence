import { Suspense } from "react";
import type { Metadata } from "next";
import { AuditLogPanel, SettingsPageTitle } from "@/modules/admin/server";
import { LoadingBlock } from "@/shared/ui/loading";
import { SectionErrorBoundary } from "@/shared/ui/section-error";
import { SETTINGS_WORDS as S } from "@/shared/ui/words";

export const metadata: Metadata = { title: `${S.auditLog.title} · ${S.title}` };

export default function AuditSettingsPage({ searchParams }: PageProps<"/settings/audit">) {
  return (
    <>
      <SettingsPageTitle title={S.auditLog.title} description={S.auditLog.description} />
      <SectionErrorBoundary label="the audit log">
        <Suspense fallback={<LoadingBlock />}>
          <AuditLogPanel searchParams={searchParams as Promise<{ page?: string; table?: string; source?: string }>} />
        </Suspense>
      </SectionErrorBoundary>
    </>
  );
}
