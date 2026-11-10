import { redirect } from "next/navigation";

/** The PRD's Sources page lives under Research (P9b). */
export default function Page() {
  redirect("/research");
}
