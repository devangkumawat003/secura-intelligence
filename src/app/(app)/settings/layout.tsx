import { SettingsFrameKit } from "@/modules/admin/server";

/** Settings (V7-7): the kit sub-navigation listing every settings page; each page renders its own header. */
export default function SettingsLayout({ children }: LayoutProps<"/settings">) {
  return <SettingsFrameKit>{children}</SettingsFrameKit>;
}
