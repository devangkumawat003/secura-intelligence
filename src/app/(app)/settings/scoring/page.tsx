import type { Metadata } from "next";
import { ScoresSettingsPanel } from "@/modules/accounts/server";
import { SettingsPageTitle } from "@/modules/admin/server";
import { SETTINGS_WORDS as S } from "@/shared/ui/words";

export const metadata: Metadata = { title: `${S.scoring.title} · ${S.title}` };

export default function ScoringSettingsPage() {
  return (
    <>
      <SettingsPageTitle title={S.scoring.title} description={S.scoring.description} />
      <ScoresSettingsPanel />
    </>
  );
}
