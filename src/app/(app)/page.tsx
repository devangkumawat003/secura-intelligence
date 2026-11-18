import { redirect } from "next/navigation";

/** V7: the Dashboard is the home page (owner decision 18). */
export default function Home() {
  redirect("/dashboard");
}
