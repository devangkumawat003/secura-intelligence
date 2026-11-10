import { redirect } from "next/navigation";

/** Old address (P9c): Settings › Data sources moved to /settings/data-sources. */
export default function OldRegistersPage() {
  redirect("/settings/data-sources");
}
