import { SettingsNav } from "@/modules/admin/server";
import { SettingsLayoutFrame } from "@/shared/ui/settings-layout";
import { PageHeader } from "@/shared/ui/page-header";
import { SETTINGS_WORDS } from "@/shared/ui/words";

/** Settings: the h1, the grouped sub-navigation on the left, one page per item on the right (ux-audit § 3.12). */
export default function SettingsLayout({ children }: LayoutProps<"/settings">) {
  return (
    <>
      <PageHeader title={SETTINGS_WORDS.title} />
      <SettingsLayoutFrame nav={<SettingsNav />}>{children}</SettingsLayoutFrame>
    </>
  );
}
