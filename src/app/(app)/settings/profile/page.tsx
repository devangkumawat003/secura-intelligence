import { Suspense } from "react";
import type { Metadata } from "next";
import { CurrentUserPanel, SettingsPageTitle } from "@/modules/admin/server";
import { LoadingBlock } from "@/shared/ui/loading";
import { SETTINGS_WORDS as S } from "@/shared/ui/words";

export const metadata: Metadata = { title: `${S.profile.title} · ${S.title}` };

export default function ProfileSettingsPage() {
  return (
    <>
      <SettingsPageTitle title={S.profile.title} description={S.profile.description} />
      <Suspense fallback={<LoadingBlock />}>
        <CurrentUserPanel />
      </Suspense>
    </>
  );
}
