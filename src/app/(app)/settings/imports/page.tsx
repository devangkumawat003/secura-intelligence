import type { Metadata } from "next";
import { SettingsPageTitle } from "@/modules/admin/server";
import { ImportsSettingsList } from "@/modules/imports/server";
import { SETTINGS_WORDS as S } from "@/shared/ui/words";

export const metadata: Metadata = { title: `${S.imports.title} · ${S.title}` };

export default function ImportsSettingsPage() {
  return (
    <>
      <SettingsPageTitle title={S.imports.title} description={S.imports.description} />
      <ImportsSettingsList />
    </>
  );
}
