import { redirect } from "next/navigation";

/** /settings opens the AI agent page (V7-7, board V7_Settings). */
export default function SettingsIndex() {
  redirect("/settings/ai");
}
