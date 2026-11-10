import { Suspense } from "react";
import type { Metadata } from "next";
import { SettingsPageTitle, TeamPanel } from "@/modules/admin/server";
import { LoadingBlock } from "@/shared/ui/loading";
import { SETTINGS_WORDS as S } from "@/shared/ui/words";

export const metadata: Metadata = { title: `${S.members.title} · ${S.title}` };

export default function MembersSettingsPage() {
  return (
    <>
      <SettingsPageTitle title={S.members.title} description={S.members.description} />
      <Suspense fallback={<LoadingBlock />}>
        <TeamPanel />
      </Suspense>
    </>
  );
}
