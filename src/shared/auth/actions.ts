"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/shared/supabase/server";
import { serverEnv } from "@/shared/server-env";

/** Only relative, same-site paths are allowed as post-sign-in targets. */
function safeNext(value: FormDataEntryValue | null): string {
  const next = typeof value === "string" ? value : "/";
  return next.startsWith("/") && !next.startsWith("//") ? next : "/";
}

export async function signInWithGoogle(formData: FormData) {
  const requestHeaders = await headers();
  const origin =
    requestHeaders.get("origin") ??
    `${requestHeaders.get("x-forwarded-proto") ?? "http"}://${requestHeaders.get("host")}`;
  const next = safeNext(formData.get("next"));

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${origin}/auth/callback?next=${encodeURIComponent(next)}`,
      // `hd` makes Google offer company accounts; the DB trigger enforces it.
      queryParams: { hd: serverEnv.ALLOWED_EMAIL_DOMAIN, prompt: "select_account" },
    },
  });

  if (error || !data.url) {
    redirect(`/sign-in?error=${encodeURIComponent(error?.message ?? "Could not start Google sign-in")}`);
  }
  redirect(data.url);
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/sign-in");
}
