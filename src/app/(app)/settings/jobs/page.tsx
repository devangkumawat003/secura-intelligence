import { Suspense } from "react";
import type { Metadata } from "next";
import { JobsAllAiSwitch, JobsBoardView, SettingsPageTitle } from "@/modules/admin/server";
import { LoadingBlock } from "@/shared/ui/loading";
import { SectionErrorBoundary } from "@/shared/ui/section-error";
import { SETTINGS_WORDS as S } from "@/shared/ui/words";

export const metadata: Metadata = { title: `${S.jobs.title} · ${S.title}` };

export default function JobsSettingsPage() {
  return (
    <>
      <SettingsPageTitle
        title={S.jobs.title}
        description={S.jobs.description}
        actions={
          <Suspense fallback={null}>
            <JobsAllAiSwitch />
          </Suspense>
        }
      />
      <SectionErrorBoundary label="the jobs">
        <Suspense fallback={<LoadingBlock />}>
          <JobsBoardView />
        </Suspense>
      </SectionErrorBoundary>
    </>
  );
}
