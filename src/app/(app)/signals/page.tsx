import { redirect } from "next/navigation";

// Checking facts is step ③ of the To do inbox; old links land there.
export default function SignalsPage() {
  redirect("/todo#check");
}
