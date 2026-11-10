import { redirect } from "next/navigation";

// Matching names is step ② of the To do inbox; old links land there.
export default function ResolvePage() {
  redirect("/todo#match");
}
