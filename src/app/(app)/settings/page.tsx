import { redirect } from "next/navigation";

/** /settings opens the first item, Profile (GitHub / Linear pattern). */
export default function SettingsIndex() {
  redirect("/settings/profile");
}
