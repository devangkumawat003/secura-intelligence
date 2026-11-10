import { redirect } from "next/navigation";

// To do is the first item in the menu (owner decision, 30 Oct 2026).
export default function Home() {
  redirect("/todo");
}
